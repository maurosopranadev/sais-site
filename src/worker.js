// Ponto de entrada do Worker. Só /api/contato passa por aqui (ver run_worker_first
// em wrangler.jsonc); todo o resto é servido direto da pasta public/.
import { tratarContato } from './contato.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/contato') {
      if (request.method !== 'POST') {
        return new Response(null, { status: 405, headers: { Allow: 'POST' } });
      }
      return tratarContato(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};
