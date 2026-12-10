-- Contatos do formulário do site e limite de envios.
-- Segurança: RLS ligada e forçada, SEM nenhuma policy para anon/authenticated.
-- Só a Edge Function (chave de serviço, que ignora RLS) lê e escreve.

create table public.contatos (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),

  nome text not null check (char_length(nome) between 2 and 100),
  email text check (
    email is null
    or (char_length(email) <= 254 and email ~* '^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$')
  ),
  telefone_e164 text check (telefone_e164 is null or telefone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  pais_telefone text check (pais_telefone is null or pais_telefone ~ '^[A-Z]{2}$'),
  prefere_sem_telefone boolean not null default false,
  tipo text not null check (tipo in (
    'Não sei por onde começar',
    'Escolher ou aprender a usar ferramentas de IA',
    'Atendimento automático (chatbot)',
    'Assistente com os meus documentos (RAG)',
    'Agente de IA',
    'Automação de tarefas',
    'Outro assunto'
  )),
  mensagem text not null check (char_length(mensagem) between 3 and 2000),

  -- Origem do contato (UTMs) e domínio de onde a pessoa veio.
  utm_source text check (char_length(utm_source) <= 100),
  utm_medium text check (char_length(utm_medium) <= 100),
  utm_campaign text check (char_length(utm_campaign) <= 100),
  utm_content text check (char_length(utm_content) <= 100),
  utm_term text check (char_length(utm_term) <= 100),
  utm_id text check (char_length(utm_id) <= 100),
  referrer_host text check (char_length(referrer_host) <= 100),

  status text not null default 'novo' check (status in ('novo', 'em_conversa', 'virou_cliente', 'descartado')),
  -- Regra de retenção: quem não virou cliente fica 1 mês. O CRM avisa; quem apaga é o Mauro.
  dados_expiram_em timestamptz not null default (now() + interval '1 month'),

  -- Precisa de pelo menos um canal de resposta; sem telefone, o e-mail é obrigatório.
  constraint canal_de_contato check (email is not null or telefone_e164 is not null),
  constraint sem_telefone_exige_email check (not prefere_sem_telefone or email is not null),
  constraint recusa_exclui_telefone check (not (prefere_sem_telefone and telefone_e164 is not null))
);

create index contatos_criado_em_idx on public.contatos (criado_em desc);
create index contatos_expiram_idx on public.contatos (dados_expiram_em);

alter table public.contatos enable row level security;
alter table public.contatos force row level security;
revoke all on table public.contatos from public, anon, authenticated;

-- Limite de envios: contador por chave (IP em HMAC) e janela de tempo.
create table public.limites_envio (
  chave text not null,
  janela timestamptz not null,
  contagem integer not null default 0,
  primary key (chave, janela)
);

alter table public.limites_envio enable row level security;
alter table public.limites_envio force row level security;
revoke all on table public.limites_envio from public, anon, authenticated;

-- Conta um envio e diz se ainda está dentro do limite. Atômica (um único upsert).
create or replace function public.consumir_limite(p_chave text, p_janela_seg integer, p_max integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_janela timestamptz;
  v_contagem integer;
begin
  if p_janela_seg is null or p_janela_seg <= 0 or p_max is null or p_max <= 0 then
    raise exception 'parâmetros inválidos';
  end if;
  v_janela := to_timestamp(floor(extract(epoch from now()) / p_janela_seg) * p_janela_seg);
  insert into public.limites_envio as l (chave, janela, contagem)
  values (p_chave, v_janela, 1)
  on conflict (chave, janela) do update set contagem = l.contagem + 1
  returning l.contagem into v_contagem;
  return v_contagem <= p_max;
end;
$$;

revoke all on function public.consumir_limite(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consumir_limite(text, integer, integer) to service_role;
