-- Limpeza diária das janelas antigas do limite de envios (03:17 UTC).
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule(
  'limpar-limites-envio',
  '17 3 * * *',
  $$delete from public.limites_envio where janela < now() - interval '2 days'$$
);
