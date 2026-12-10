# Soprana AI Solutions: site

Landing page de uma marca profissional de ensino e consultoria em IA para pessoas e pequenos negócios. Projeto real, no ar: **https://sais.pages.dev**

Foi construído do zero, sem framework, e o formulário de contato grava em um banco de dados protegido. O foco do repositório é mostrar decisões de engenharia (segurança, acessibilidade, desempenho e custo zero), não só o visual.

## Em resumo

- **HTML, CSS e JavaScript puros.** Primeira carga de cerca de 17 KB transferidos, LCP em torno de 0,6 s e CLS 0 (medidos no navegador, não no PageSpeed oficial).
- **Política de segurança de conteúdo (CSP) estrita:** só script do próprio site, sem JavaScript dentro do HTML, e só o endereço da função de contato liberado para conexão.
- **Sem cookies, sem localStorage, sem ferramentas de análise.** Fontes hospedadas no próprio site. A política de privacidade descreve exatamente isso.
- **Formulário em modal** (`<dialog>` nativo: foco preso, Esc fecha, fundo inerte, foco volta ao botão). Respeita `prefers-reduced-motion`.
- **Validação em duas camadas:** leve no navegador (telefone do Brasil com DDD real, exterior aceito, avisos de erro de digitação no e-mail) e rigorosa no servidor.
- **Rastreamento de origem sem cookies:** UTMs e domínio de origem são lidos da URL no momento do envio e gravados com o contato.
- **Custo zero:** Cloudflare (Workers com arquivos estáticos), Supabase (plano gratuito) e Resend (plano gratuito).

## Arquitetura

```
Navegador ──► Cloudflare (Worker só com arquivos estáticos): HTML, CSS, JS, fontes
    │
    └─ POST ─► Supabase Edge Function "contato"
                 ├─ confere origem, tipo, tamanho e limite de envios
                 ├─ valida os dados (telefone, e-mail, campos)
                 ├─ grava em public.contatos (RLS fechada, chave de serviço só na função)
                 └─ avisa por e-mail (Resend), sem derrubar o envio se o e-mail falhar

GitHub Actions ──► função "ping" (1 vez por dia): evita a pausa do plano gratuito
```

## Segurança do formulário

- **RLS ligada e forçada** nas duas tabelas, com política que nega `anon` e `authenticated`. A chave pública do Supabase não lê nem insere nada (testado). Só a função, com a chave de serviço, escreve.
- **Limite de envios no próprio banco** (função SQL atômica `consumir_limite`): 3 por minuto e 10 por hora por pessoa, mais 80 por dia no total, para proteger a cota do e-mail. O IP vira um código HMAC com segredo e nunca é gravado.
- **Origem permitida por lista** (CORS e cabeçalho `Origin`), JSON obrigatório, corpo de até 8 KB, campo-isca anti-robô.
- **Restrições também no banco** (`CHECK`): tamanhos, formato do telefone (E.164), assunto entre as opções válidas, e "pelo menos um canal de resposta".
- **Segredos** (chave do Resend, e-mail de destino, segredo do hash) ficam no painel do Supabase, nunca no repositório. O histórico foi verificado.
- Dados mantidos por 1 mês para quem não virou cliente (`dados_expiram_em`), conforme a política de privacidade.

## Decisões e trade-offs

| Decisão | Alternativa descartada | Por que | Custo assumido |
|---|---|---|---|
| HTML puro com CSP estrita | Framework no navegador | Página muito menor e só script do próprio site é aceito | Sem JavaScript no HTML; origem externa exige ajustar a CSP |
| Navegador chama a Edge Function direto | Passar por um Worker intermediário | Menos uma peça para manter; a defesa fica em um lugar só | A CSP libera o domínio do Supabase |
| Tabela com RLS fechada e escrita só pela função | Política que deixa o navegador inserir | A chave pública fica exposta no navegador; sem política, ela não alcança nada | Toda gravação passa pela função |
| Limite de envios contado no banco | Serviço externo (Redis) ou só no navegador | Sem custo nem serviço extra, e o IP não é guardado | Uma ida ao banco por envio; o teto global de 80 por dia pode ser gasto por quem tem muitos IPs (o WhatsApp segue como alternativa) |
| Telefone validado por biblioteca, com checagem própria de DDD | Só expressão regular | Regras de numeração mudam por país; a versão leve da biblioteca não conferia o DDD, então a checagem do Brasil foi acrescentada | Duas camadas de validação para manter |
| E-mail: formato, domínio existente e sugestão de erro de digitação | Confirmação por link | Pega erros comuns sem atrasar o contato | Não prova que a caixa existe |
| Plano gratuito do Supabase com "ping" diário | Plano pago desde o início | Sem custo nesta fase | O projeto pausa por inatividade; o ping gera atividade, sem garantia formal |
| Cabeçalhos de cache por tipo de arquivo | Cache longo para tudo | CSS e JS sempre revalidados (mudança aparece na hora); fontes e imagens por 7 dias | Uma requisição de revalidação a mais por visita |

## Como rodar no computador

Sirva a pasta `public/` com qualquer servidor estático:

```powershell
cd public
python -I -m http.server 8000
```

O formulário só envia de verdade a partir dos endereços publicados: a Edge Function aceita apenas a origem do site, então localmente você testa a interface e a validação, não o envio.

## Estrutura

```
public/                tudo o que vai ao ar
  index.html           página principal
  privacidade.html     política de privacidade
  404.html             página de erro
  css/                 estilos e fontes locais
  js/app.js            animações, seções interativas, modal e envio do formulário
  js/origem.js         origem do contato (UTMs) para o WhatsApp e o formulário
  _headers             CSP, cabeçalhos de segurança e cache
supabase/
  migrations/          tabelas, RLS, limite de envios e limpeza diária (SQL versionado)
  functions/contato/   Edge Function do formulário (Deno)
  functions/ping/      consulta mínima para manter o plano gratuito ativo
.github/workflows/     rotina diária do ping
wrangler.jsonc         configuração do Worker (só serve arquivos)
```

## Licença

Todos os direitos reservados. O código e o conteúdo estão públicos para consulta, não para reutilização. Veja o arquivo [LICENSE](LICENSE).
