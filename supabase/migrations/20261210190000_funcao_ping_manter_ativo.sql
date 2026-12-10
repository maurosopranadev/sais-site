-- Consulta mínima usada pela função "ping" para gerar atividade no banco.
-- O plano grátis do Supabase pausa projetos com pouca atividade em 7 dias.
-- Só a chave de serviço (a Edge Function) pode chamar.

create or replace function public.ping()
returns timestamptz
language sql
security invoker
set search_path = ''
as $$ select now() $$;

revoke all on function public.ping() from public, anon, authenticated;
grant execute on function public.ping() to service_role;
