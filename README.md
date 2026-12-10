# Site da Soprana AI Solutions

Landing page, política de privacidade e página 404 da Soprana AI Solutions. Repositório privado, publicado na Cloudflare como Worker com arquivos estáticos.

## Estrutura

```
wrangler.jsonc       configuração do Worker (nome, pasta pública, rota /api/*)
src/worker.js        ponto de entrada: /api/contato vai para o formulário, o resto para public/
src/contato.js       valida o formulário e envia o e-mail pelo Resend
public/              tudo o que vai ao ar
  index.html         página principal (HTML puro, sem framework)
  privacidade.html   política de privacidade
  404.html           página de erro
  css/site.css       estilos da página principal
  css/fonts.css      fontes hospedadas no próprio site
  fonts/             Archivo e IBM Plex Mono (latin, woff2) e a nota de licença
  js/app.js          animações, seções interativas e envio do formulário
  js/origem.js       origem do contato (UTMs) para a mensagem do WhatsApp
  assets/            logo e foto em WebP
  _headers           headers de segurança (CSP etc.) e cache, lidos pela Cloudflare
  robots.txt
  favicon.ico, favicon-32.png, apple-touch-icon.png
```

O `_headers` define uma política de segurança (CSP) que só aceita script do próprio site. Por isso o JavaScript fica em `js/app.js`, nunca inline no HTML. Se um dia entrar fonte, imagem ou script de outro domínio, a CSP precisa ser ajustada.

Só o conteúdo de `public/` é publicado. Código do servidor e documentação ficam fora.

## Ver no computador

Abra um servidor local dentro de `public/` e acesse pelo navegador (abrir o arquivo direto pode não funcionar). O formulário só envia de verdade na Cloudflare.

```powershell
cd public
python -I -m http.server 8000
```

## Formulário

`src/contato.js` recebe o formulário, valida no servidor e entrega por e-mail pelo Resend. Variáveis secretas (configuradas no painel da Cloudflare, nunca no repositório): `RESEND_API_KEY` e `DESTINO_EMAIL` (o mesmo e-mail da conta Resend, porque sem domínio próprio o Resend só envia para ele).

Proteções do envio: campo-isca anti-robô, checagem de que o pedido vem do próprio site, limite de tamanho e limite de 3 envios por minuto por pessoa (`ratelimits` no `wrangler.jsonc`, recurso do próprio Worker). Se o limitador falhar, o formulário continua enviando.

## Endereços

O site roda no Worker `sais` (`sais.soprana-dev.workers.dev`). O endereço oficial e divulgado é `https://sais.pages.dev`, um projeto do Cloudflare Pages que só repassa tudo ao Worker (criado porque o curso pede `.pages.dev`). Canonical, sitemap e imagem de prévia usam o `pages.dev`. O Worker aceita envios do formulário vindos dos dois endereços (`HOSTS_EXTRAS` em `src/contato.js`). Se o Worker for renomeado ou apagado, o `pages.dev` para junto.

## Cache

`css/*` e `js/*` são sempre revalidados (`no-cache` no `_headers`), para uma mudança de visual aparecer na hora. Fontes e imagens ficam em cache por 7 dias.

## Antes de divulgar

- Apagar no Resend a chave de teste antiga (`Onboarding`).
- Quando houver domínio próprio: trocar `https://sais.pages.dev` pelo endereço final em `public/sitemap.xml`, `public/robots.txt` e nas tags `canonical`, `og:url` e `og:image` de `index.html` e `privacidade.html`.
- Quando houver domínio próprio: criar também a regra de limite de envios no WAF da Cloudflare (ela não vale para o endereço `workers.dev`).
