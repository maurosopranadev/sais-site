# Site da Soprana AI Solutions

Landing page, política de privacidade e página 404 da Soprana AI Solutions. Repositório privado, publicado na Cloudflare como Worker com arquivos estáticos.

## Estrutura

```
wrangler.jsonc       configuração do Worker (nome e pasta pública; só serve arquivos, sem código de servidor)
supabase/            banco e Edge Function do formulário (migrações SQL, função `contato`, config)
public/              tudo o que vai ao ar
  index.html         página principal (HTML puro, sem framework)
  privacidade.html   política de privacidade
  404.html           página de erro
  css/site.css       estilos da página principal
  css/fonts.css      fontes hospedadas no próprio site
  fonts/             Archivo e IBM Plex Mono (latin, woff2) e a nota de licença
  js/app.js          animações, seções interativas, modal do formulário e envio
  js/origem.js       origem do contato (UTMs): mensagem do WhatsApp e formulário
  assets/            logo e foto em WebP
  _headers           headers de segurança (CSP etc.) e cache, lidos pela Cloudflare
  robots.txt
  favicon.ico, favicon-32.png, apple-touch-icon.png
```

O `_headers` define uma política de segurança (CSP) que só aceita script do próprio site. Por isso o JavaScript fica em `js/app.js`, nunca inline no HTML. Se um dia entrar fonte, imagem ou script de outro domínio, a CSP precisa ser ajustada.

Só o conteúdo de `public/` é publicado. O código do servidor (função e banco) fica em `supabase/` e é publicado no Supabase, não na Cloudflare.

## Ver no computador

Abra um servidor local dentro de `public/` e acesse pelo navegador (abrir o arquivo direto pode não funcionar). O formulário só envia de verdade nos endereços publicados (a Edge Function aceita apenas a origem do site).

```powershell
cd public
python -I -m http.server 8000
```

## Formulário

O formulário abre em um modal. O navegador chama direto a Edge Function `contato` do Supabase (`supabase/functions/contato`), que valida, grava na tabela `contatos` (com UTMs e domínio de origem) e avisa por e-mail pelo Resend. Segredos da função (painel do Supabase, nunca no repositório): `RESEND_API_KEY`, `DESTINO_EMAIL` (o mesmo e-mail da conta Resend, porque sem domínio próprio o Resend só envia para ele) e `IP_HASH_SECRET`.

- **RLS:** as tabelas `contatos` e `limites_envio` têm RLS ligada e forçada, sem permissão para `anon` e `authenticated`. Só a função (chave secreta) lê e escreve. A chave pública não consegue ler nem inserir (testado).
- **Limite de envios:** contado no próprio banco (função `consumir_limite`, atômica): 3 por minuto e 10 por hora por pessoa, mais 80 por dia no total, para proteger o plano gratuito do Resend. O IP vira um código (HMAC com segredo); o IP em si não é gravado.
- **Validação:** o servidor decide. Telefone pela biblioteca `libphonenumber-js` (Brasil como padrão, exterior aceito, gravado em formato E.164); e-mail com formato e checagem de domínio. É preciso informar telefone ou e-mail; marcando "prefiro não informar telefone", o e-mail é obrigatório.
- **Outros:** campo-isca anti-robô, checagem de origem (CORS e `Origin`), limite de tamanho e retenção de 1 mês (`dados_expiram_em`).
- Plano gratuito do Supabase: o projeto pausa com pouca atividade no banco em 7 dias e, pausado, o formulário para. Para evitar, a função `ping` faz uma consulta mínima e uma rotina do GitHub (`.github/workflows/manter-supabase-ativo.yml`) a chama todo dia. Se o Supabase avisar por e-mail que vai pausar, abra o painel uma vez para reativar.

## Endereços

O site roda no Worker `sais` (`sais.soprana-dev.workers.dev`). O endereço oficial e divulgado é `https://sais.pages.dev`, um projeto do Cloudflare Pages que só repassa tudo ao Worker (criado porque o curso pede `.pages.dev`). Canonical, sitemap e imagem de prévia usam o `pages.dev`. A Edge Function aceita envios dos dois endereços (lista `ORIGENS_PERMITIDAS`). Se o Worker for renomeado ou apagado, o `pages.dev` para junto.

## Cache

`css/*` e `js/*` são sempre revalidados (`no-cache` no `_headers`), para uma mudança de visual aparecer na hora. Fontes e imagens ficam em cache por 7 dias.

## Antes de divulgar

- Apagar no painel da Cloudflare (Worker `sais`, Variables and Secrets) `RESEND_API_KEY` e `DESTINO_EMAIL`, que não são mais usados lá.
- Quando houver domínio próprio: trocar `https://sais.pages.dev` pelo endereço final em `public/sitemap.xml`, `public/robots.txt` e nas tags `canonical`, `og:url` e `og:image` de `index.html` e `privacidade.html`.
- Quando houver domínio próprio: criar também a regra de limite de envios no WAF da Cloudflare (ela não vale para o endereço `workers.dev`).

## Licença

Todos os direitos reservados. O código e o conteúdo estão públicos para consulta, não para reutilização. Veja o arquivo [LICENSE](LICENSE).
