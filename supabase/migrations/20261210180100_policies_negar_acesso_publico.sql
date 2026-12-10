-- Deixa explícito que anon e authenticated não têm acesso algum às duas tabelas.
-- (Sem policy, o resultado seria o mesmo; isto documenta a intenção e silencia o aviso do linter.)
-- A Edge Function usa a chave de serviço, que ignora RLS.

create policy "sem acesso publico" on public.contatos
  as restrictive for all to anon, authenticated using (false) with check (false);

create policy "sem acesso publico" on public.limites_envio
  as restrictive for all to anon, authenticated using (false) with check (false);
