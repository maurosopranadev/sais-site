/*
 * Origem do contato (WhatsApp e formulário).
 * Lê os parâmetros UTM da URL da página e devolve um texto curto com a origem.
 * O WhatsApp (wa.me) ignora parâmetros de URL, então a origem vai dentro do texto
 * da mensagem pronta. Sem UTM na URL, a origem é "site". Nada é enviado a terceiros.
 */
(function () {
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];

  function origem() {
    try {
      var p = new URLSearchParams(location.search);
      var parts = [];
      KEYS.forEach(function (k) {
        var v = p.get(k);
        if (v) parts.push(k + '=' + v.slice(0, 40));
      });
      return parts.length ? parts.join(', ') : 'site';
    } catch (e) {
      return 'site';
    }
  }
  window.saisOrigem = origem;

  /* UTMs e domínio de origem para o formulário (sem cookies nem storage: lidos da URL no momento do envio). */
  window.saisUtms = function () {
    var out = {};
    try {
      var p = new URLSearchParams(location.search);
      KEYS.forEach(function (k) {
        var v = p.get(k);
        if (v) out[k] = v.slice(0, 100);
      });
      if (document.referrer) {
        var h = new URL(document.referrer).hostname;
        if (h && h !== location.hostname) out.referrer_host = h.slice(0, 100);
      }
    } catch (e) {}
    return out;
  };

  function marcar(ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('a[data-wa]') : null;
    if (!el) return;
    try {
      var u = new URL(el.getAttribute('href'));
      var t = u.searchParams.get('text') || '';
      if (t.indexOf('(origem:') === -1) {
        u.searchParams.set('text', t + ' (origem: ' + origem() + ')');
        el.setAttribute('href', u.toString().replace(/\+/g, '%20'));
      }
    } catch (e) {}
  }

  document.addEventListener('click', marcar, true);
  document.addEventListener('auxclick', marcar, true);
})();
