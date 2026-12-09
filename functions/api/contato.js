// Recebe o formulário do site e entrega por e-mail (Resend) na caixa do Mauro.
// Roda na Cloudflare (Pages Functions). Variáveis secretas, configuradas no painel:
//   RESEND_API_KEY  chave da conta Resend
//   DESTINO_EMAIL   e-mail que recebe os contatos (o mesmo e-mail da conta Resend)

const TIPOS = [
  'Não sei por onde começar',
  'Escolher ou aprender a usar ferramentas de IA',
  'Atendimento automático (chatbot)',
  'Assistente com os meus documentos (RAG)',
  'Agente de IA',
  'Automação de tarefas',
  'Outro assunto'
];

const LIMITES = { nome: 100, email: 254, telefone: 25, tipo: 80, mensagem: 2000, origem: 200 };
const TAMANHO_MAXIMO = 8 * 1024;

const json = (status, corpo) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });

// Tira caracteres de controle e espaços repetidos de campos de uma linha.
const umaLinha = (v) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();

// Mantém quebras de linha na mensagem, mas tira outros caracteres de controle.
const textoLivre = (v) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();

const escapar = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const TELEFONE = /^[0-9+()\-.\s]{8,25}$/;

export async function onRequestPost({ request, env }) {
  // Só aceita envios vindos do próprio site.
  const origem = request.headers.get('Origin');
  if (origem && new URL(origem).host !== new URL(request.url).host) {
    return json(403, { ok: false });
  }
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) {
    return json(415, { ok: false });
  }

  let texto;
  try {
    texto = await request.text();
  } catch {
    return json(400, { ok: false });
  }
  if (texto.length > TAMANHO_MAXIMO) return json(413, { ok: false });

  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    return json(400, { ok: false });
  }
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return json(400, { ok: false });

  const nome = umaLinha(dados.nome);
  const email = umaLinha(dados.email);
  const telefone = umaLinha(dados.telefone);
  const tipo = umaLinha(dados.tipo);
  const mensagem = textoLivre(dados.mensagem);
  const origemContato = umaLinha(dados.origem) || 'site';

  if (!nome || nome.length > LIMITES.nome) return json(422, { ok: false, campo: 'nome' });
  if (!EMAIL.test(email) || email.length > LIMITES.email) return json(422, { ok: false, campo: 'email' });
  if (telefone && !TELEFONE.test(telefone)) return json(422, { ok: false, campo: 'telefone' });
  if (!TIPOS.includes(tipo)) return json(422, { ok: false, campo: 'tipo' });
  if (!mensagem || mensagem.length > LIMITES.mensagem) return json(422, { ok: false, campo: 'mensagem' });
  if (origemContato.length > LIMITES.origem) return json(422, { ok: false, campo: 'origem' });

  if (!env.RESEND_API_KEY || !env.DESTINO_EMAIL) return json(500, { ok: false });

  const linhas = [
    ['Nome', nome],
    ['E-mail', email],
    ['Telefone', telefone || 'não informado'],
    ['Assunto', tipo],
    ['Origem', origemContato]
  ];
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;color:#011130">' +
    linhas.map(([r, v]) => `<p style="margin:0 0 6px"><strong>${r}:</strong> ${escapar(v)}</p>`).join('') +
    `<p style="margin:16px 0 4px"><strong>Mensagem:</strong></p>` +
    `<p style="margin:0;white-space:pre-wrap">${escapar(mensagem)}</p></div>`;
  const textoPuro =
    linhas.map(([r, v]) => `${r}: ${v}`).join('\n') + `\n\nMensagem:\n${mensagem}`;

  let resposta;
  try {
    resposta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Site SAIS <onboarding@resend.dev>',
        to: [env.DESTINO_EMAIL],
        reply_to: email,
        subject: `Novo contato pelo site: ${nome}`.slice(0, 150),
        html,
        text: textoPuro
      })
    });
  } catch {
    return json(502, { ok: false });
  }
  if (!resposta.ok) return json(502, { ok: false });
  return json(200, { ok: true });
}

// Qualquer outro método recebe 405.
export const onRequest = () =>
  new Response(null, { status: 405, headers: { Allow: 'POST' } });
