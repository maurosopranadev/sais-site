# Site da Soprana AI Solutions

Landing page, política de privacidade e página 404 da Soprana AI Solutions. Repositório privado, publicado na Cloudflare como Worker com arquivos estáticos.

## Estrutura

```
wrangler.jsonc       configuração do Worker (nome, pasta pública, rota /api/*)
src/worker.js        ponto de entrada: /api/contato vai para o formulário, o resto para public/
src/contato.js       valida o formulário e envia o e-mail pelo Resend
public/              tudo o que vai ao ar
  index.html         página principal
  privacidade.html   política de privacidade
  404.html           página de erro
  _runtime/          React e suporte que montam a página principal
  css/fonts.css      fontes hospedadas no próprio site
  fonts/             Outfit e DM Sans (latin, woff2) e a nota de licença
  js/origem.js       origem do contato (UTMs) para a mensagem do WhatsApp
  assets/            logo em WebP
  favicon.ico, favicon-32.png, apple-touch-icon.png
```

Só o conteúdo de `public/` é publicado. Código do servidor e documentação ficam fora.

## Ver no computador

Abra um servidor local dentro de `public/` e acesse pelo navegador (abrir o arquivo direto pode não funcionar). O formulário só envia de verdade na Cloudflare.

```powershell
cd public
python -I -m http.server 8000
```

## Formulário

`src/contato.js` recebe o formulário, valida no servidor e entrega por e-mail pelo Resend. Variáveis secretas (configuradas no painel da Cloudflare, nunca no repositório): `RESEND_API_KEY` e `DESTINO_EMAIL` (o mesmo e-mail da conta Resend, porque sem domínio próprio o Resend só envia para ele).

## Antes de divulgar

- Configurar as duas variáveis secretas no Worker e fazer um envio real de teste.
- Criar `robots.txt` e `sitemap.xml` em `public/` com o endereço final.
- Configurar headers de segurança (`public/_headers`) e a regra de limite de envios em `/api/contato`.
