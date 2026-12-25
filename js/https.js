/* Quem chega por http:// vai para https://, porque o formulário leva nome e
   telefone. O certo é o servidor fazer isso ("Always Use HTTPS" no Cloudflare);
   este arquivo é a segunda trava. */
if (location.protocol === "http:" && /(^|\.)apenasites\.com\.br$/.test(location.hostname)) {
  location.replace("https:" + location.href.slice(5));
}
