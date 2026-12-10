// Edge Function pública do formulário de contato do site da SAIS.
//
// Fluxo: CORS/origem -> método -> tipo e tamanho -> limite de envios -> JSON ->
//        isca anti-robô -> validação -> grava na tabela -> aviso por e-mail.
//
// Segurança:
//  - verify_jwt = false (não há usuário logado); a defesa é origem + limite + validação.
//  - A tabela tem RLS fechada; só esta função grava, com a chave secreta (ignora RLS).
//  - O IP nunca é gravado: vira um HMAC com segredo e só serve para contar envios.
//
// Segredos (painel do Supabase, Edge Functions > Secrets): RESEND_API_KEY, DESTINO_EMAIL, IP_HASH_SECRET.
// SUPABASE_URL e SUPABASE_SECRET_KEYS já vêm da plataforma.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { parsePhoneNumberFromString } from 'npm:libphonenumber-js@1/min'

const ORIGENS_PERMITIDAS = ['https://sais.pages.dev', 'https://sais.soprana-dev.workers.dev']

const TIPOS = [
  'Não sei por onde começar',
  'Escolher ou aprender a usar ferramentas de IA',
  'Atendimento automático (chatbot)',
  'Assistente com os meus documentos (RAG)',
  'Agente de IA',
  'Automação de tarefas',
  'Outro assunto',
]

const DDD_BR = new Set(
  '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'
    .split(' '),
)

const TAMANHO_MAXIMO = 8 * 1024

// Por pessoa (IP em HMAC): 3 por minuto e 10 por hora. Global: 80 por dia (o plano grátis do Resend dá 100).
const LIMITES_POR_PESSOA = [
  { prefixo: 'm', janela: 60, max: 3 },
  { prefixo: 'h', janela: 3600, max: 10 },
]
const LIMITE_GLOBAL = { chave: 'd:global', janela: 86400, max: 80 }

const EMAIL = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[^\s@<>"',;:()\[\]\\]{2,}$/

const SECRET_KEYS = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}')
const admin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  SECRET_KEYS['default'] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

function cors(origem: string | null): Record<string, string> {
  const h: Record<string, string> = { Vary: 'Origin' }
  if (origem && ORIGENS_PERMITIDAS.includes(origem)) {
    h['Access-Control-Allow-Origin'] = origem
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    h['Access-Control-Allow-Headers'] = 'Content-Type'
    h['Access-Control-Max-Age'] = '86400'
  }
  return h
}

function resp(status: number, corpo: unknown, origem: string | null, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...cors(origem),
      ...extra,
    },
  })
}

const umaLinha = (v: unknown) =>
  String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim()

const textoLivre = (v: unknown) =>
  String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim()

const escapar = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

async function hashIp(ip: string, segredo: string): Promise<string> {
  const chave = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  )
  const assinatura = await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(ip))
  return Array.from(new Uint8Array(assinatura)).slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function consumir(chave: string, janela: number, max: number): Promise<boolean> {
  const { data, error } = await admin.rpc('consumir_limite', { p_chave: chave, p_janela_seg: janela, p_max: max })
  if (error) throw new Error('limite: ' + error.code)
  return data === true
}

// Só recusa quando o domínio do e-mail comprovadamente não existe. Qualquer falha de DNS deixa passar.
async function dominioExiste(dominio: string): Promise<boolean> {
  try {
    const mx = await Deno.resolveDns(dominio, 'MX')
    if (mx.length > 0) return true
  } catch (e) {
    if (!(e instanceof Deno.errors.NotFound)) return true
  }
  try {
    const a = await Deno.resolveDns(dominio, 'A')
    return a.length > 0
  } catch (e) {
    return !(e instanceof Deno.errors.NotFound)
  }
}

type Falha = { campo: string }
type Contato = {
  nome: string
  email: string | null
  telefone_e164: string | null
  pais_telefone: string | null
  prefere_sem_telefone: boolean
  tipo: string
  mensagem: string
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  utm_id: string | null
  referrer_host: string | null
}

async function validar(d: Record<string, unknown>): Promise<Falha | Contato> {
  const nome = umaLinha(d.nome)
  if (nome.length < 2 || nome.length > 100) return { campo: 'nome' }

  const tipo = umaLinha(d.tipo)
  if (!TIPOS.includes(tipo)) return { campo: 'tipo' }

  const mensagem = textoLivre(d.mensagem)
  if (mensagem.length < 3 || mensagem.length > 2000) return { campo: 'mensagem' }

  const prefereSem = d.sem_telefone === true

  // E-mail (opcional, mas se vier precisa ser válido).
  let email: string | null = null
  const emailBruto = umaLinha(d.email).toLowerCase()
  if (emailBruto) {
    const [local, dominio] = emailBruto.split('@')
    if (
      emailBruto.length > 254 || !EMAIL.test(emailBruto) || (local ?? '').length > 64 ||
      emailBruto.includes('..') || !dominio || dominio.startsWith('.') || dominio.startsWith('-')
    ) return { campo: 'email' }
    if (!(await dominioExiste(dominio))) return { campo: 'email' }
    email = emailBruto
  }

  // Telefone (opcional; ignorado se a pessoa marcou "prefiro não informar").
  let telefone: string | null = null
  let pais: string | null = null
  const telefoneBruto = prefereSem ? '' : umaLinha(d.telefone)
  if (telefoneBruto) {
    const p = parsePhoneNumberFromString(telefoneBruto.startsWith('+') ? telefoneBruto : '+' + telefoneBruto)
    if (!p || !p.isValid()) return { campo: 'telefone' }
    // A versão "min" da biblioteca não confere o DDD: no Brasil, checa DDD real, 9 dígitos de celular ou 8 de fixo.
    if (p.countryCallingCode === '55') {
      const n = p.nationalNumber
      const ok = DDD_BR.has(n.slice(0, 2)) &&
        ((n.length === 11 && n[2] === '9') || (n.length === 10 && /^[2-5]/.test(n[2])))
      if (!ok) return { campo: 'telefone' }
    }
    telefone = p.number // E.164
    pais = p.country ?? null
  }

  if (prefereSem && !email) return { campo: 'email' }
  if (!email && !telefone) return { campo: 'contato' }

  const utm = (k: string) => {
    const v = umaLinha(d[k]).slice(0, 100)
    return v || null
  }
  const host = umaLinha(d.referrer_host).toLowerCase().slice(0, 100)

  return {
    nome, email, telefone_e164: telefone, pais_telefone: pais, prefere_sem_telefone: prefereSem, tipo, mensagem,
    utm_source: utm('utm_source'), utm_medium: utm('utm_medium'), utm_campaign: utm('utm_campaign'),
    utm_content: utm('utm_content'), utm_term: utm('utm_term'), utm_id: utm('utm_id'),
    referrer_host: /^[a-z0-9.-]+$/.test(host) ? host : null,
  }
}

async function avisarPorEmail(c: Contato): Promise<void> {
  const chave = Deno.env.get('RESEND_API_KEY')
  const destino = Deno.env.get('DESTINO_EMAIL')
  if (!chave || !destino) {
    console.warn('aviso por e-mail ignorado: RESEND_API_KEY ou DESTINO_EMAIL ausente')
    return
  }
  const origem = [c.utm_source, c.utm_medium, c.utm_campaign, c.utm_content, c.utm_term, c.utm_id].some(Boolean)
    ? ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']
      .map((k) => [k, (c as Record<string, unknown>)[k]]).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(', ')
    : 'site'
  const linhas: [string, string][] = [
    ['Nome', c.nome],
    ['E-mail', c.email ?? 'não informado'],
    ['Telefone', c.telefone_e164 ?? (c.prefere_sem_telefone ? 'prefere não informar (responder por e-mail)' : 'não informado')],
    ['Assunto', c.tipo],
    ['Origem', origem + (c.referrer_host ? ` (veio de ${c.referrer_host})` : '')],
  ]
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;color:#111">' +
    linhas.map(([r, v]) => `<p style="margin:0 0 6px"><strong>${r}:</strong> ${escapar(v)}</p>`).join('') +
    '<p style="margin:16px 0 4px"><strong>Mensagem:</strong></p>' +
    `<p style="margin:0;white-space:pre-wrap">${escapar(c.mensagem)}</p></div>`
  const texto = linhas.map(([r, v]) => `${r}: ${v}`).join('\n') + `\n\nMensagem:\n${c.mensagem}`
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Site SAIS <onboarding@resend.dev>',
      to: [destino],
      ...(c.email ? { reply_to: c.email } : {}),
      subject: `Novo contato pelo site: ${c.nome}`.slice(0, 150),
      html,
      text: texto,
    }),
    signal: AbortSignal.timeout(5000),
  })
  if (!r.ok) console.error('resend falhou: ' + r.status)
}

Deno.serve(async (req: Request) => {
  const origem = req.headers.get('Origin')
  const permitida = !!origem && ORIGENS_PERMITIDAS.includes(origem)

  if (req.method === 'OPTIONS') {
    return permitida
      ? new Response(null, { status: 204, headers: cors(origem) })
      : new Response(null, { status: 403 })
  }
  if (!permitida) return resp(403, { ok: false }, null)
  if (req.method !== 'POST') return resp(405, { ok: false }, origem, { Allow: 'POST, OPTIONS' })
  if (!(req.headers.get('Content-Type') || '').includes('application/json')) return resp(415, { ok: false }, origem)
  if (Number(req.headers.get('Content-Length')) > TAMANHO_MAXIMO) return resp(413, { ok: false }, origem)

  // Limite de envios (antes de ler o corpo e de qualquer trabalho caro).
  const segredoIp = Deno.env.get('IP_HASH_SECRET')
  if (!segredoIp) {
    console.error('IP_HASH_SECRET ausente')
    return resp(500, { ok: false }, origem)
  }
  try {
    const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'desconhecido'
    const h = await hashIp(ip, segredoIp)
    for (const l of LIMITES_POR_PESSOA) {
      if (!(await consumir(`${l.prefixo}:${h}`, l.janela, l.max))) {
        const resta = l.janela - (Math.floor(Date.now() / 1000) % l.janela)
        return resp(429, { ok: false, limite: true }, origem, { 'Retry-After': String(resta) })
      }
    }
    if (!(await consumir(LIMITE_GLOBAL.chave, LIMITE_GLOBAL.janela, LIMITE_GLOBAL.max))) {
      return resp(429, { ok: false, limite: true }, origem, { 'Retry-After': '3600' })
    }
  } catch (e) {
    console.error('falha no limitador', e instanceof Error ? e.message : '')
    return resp(503, { ok: false }, origem)
  }

  let texto: string
  try {
    texto = await req.text()
  } catch {
    return resp(400, { ok: false }, origem)
  }
  if (texto.length > TAMANHO_MAXIMO) return resp(413, { ok: false }, origem)

  let dados: Record<string, unknown>
  try {
    const bruto = JSON.parse(texto)
    if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return resp(400, { ok: false }, origem)
    dados = bruto
  } catch {
    return resp(400, { ok: false }, origem)
  }

  // Isca anti-robô: responde "sucesso" sem gravar nada.
  if (typeof dados.website === 'string' && dados.website.trim()) return resp(200, { ok: true }, origem)

  const v = await validar(dados)
  if ('campo' in v) return resp(422, { ok: false, campo: v.campo }, origem)

  const { error } = await admin.from('contatos').insert(v)
  if (error) {
    console.error('insert falhou: ' + error.code)
    return resp(500, { ok: false }, origem)
  }

  // Aviso por e-mail em segundo plano; se falhar, o contato já está salvo.
  const aviso = avisarPorEmail(v).catch((e) => console.error('aviso falhou', e instanceof Error ? e.message : ''))
  // deno-lint-ignore no-explicit-any
  const rt = (globalThis as any).EdgeRuntime
  if (rt?.waitUntil) rt.waitUntil(aviso)
  else await aviso

  return resp(201, { ok: true }, origem)
})
