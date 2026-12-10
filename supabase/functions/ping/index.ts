// Mantém o projeto do plano grátis ativo: faz uma consulta mínima no banco.
// Chamada uma vez por dia pela rotina agendada do GitHub (.github/workflows/manter-supabase-ativo.yml).
// Não recebe dados, não devolve dados e não grava nada.

import { createClient } from 'npm:@supabase/supabase-js@2'

const SECRET_KEYS = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}')
const admin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  SECRET_KEYS['default'] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

Deno.serve(async (req: Request) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 })
  const { error } = await admin.rpc('ping')
  const ok = !error
  if (error) console.error('ping falhou: ' + error.code)
  return new Response(JSON.stringify({ ok }), {
    status: ok ? 200 : 500,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
})
