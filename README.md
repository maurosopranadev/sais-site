# Site da Soprana AI Solutions

Landing page, política de privacidade e página 404 da Soprana AI Solutions. Repositório privado, em preparação para o deploy.

## Estrutura

```
Main.dc.html         página principal (será renomeada para index.html no deploy)
privacidade.html     política de privacidade
404.html             página de erro
_runtime/            React e suporte que montam a página principal
css/fonts.css        fontes hospedadas no próprio site
fonts/               Outfit e DM Sans (latin, woff2) e a nota de licença
js/origem.js         origem do contato (UTMs) para a mensagem do WhatsApp
assets/              logo em WebP
favicon.ico, favicon-32.png, apple-touch-icon.png
```

## Ver no computador

Abra um servidor local dentro desta pasta e acesse `Main.dc.html` pelo navegador (abrir o arquivo direto pode não funcionar):

```powershell
python -I -m http.server 8000
```

## Formulário

`functions/api/contato.js` recebe o formulário, valida no servidor e entrega por e-mail pelo Resend. Variáveis secretas (configuradas no painel da Cloudflare, nunca no repositório): `RESEND_API_KEY` e `DESTINO_EMAIL` (o mesmo e-mail da conta Resend, porque sem domínio próprio o Resend só envia para ele).

## Antes de publicar

- Criar a conta no Resend, gerar a chave e configurar as duas variáveis na Cloudflare.
- Renomear `Main.dc.html` para `index.html` e ajustar os links de volta ao início.
- Criar `robots.txt` e `sitemap.xml` com o endereço final.
- Configurar headers de segurança e cache na hospedagem.
