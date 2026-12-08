// Responde, no próprio navegador, as chamadas que o painel faz em /apiBase (o proxy da API).
// Cada área registra suas rotas em ./routes/*.mjs; o que não tiver rota responde vazio e fica
// anotado em `missing`, para saber o que falta simular.
import { routes as allRoutes } from './routes/index.mjs';

const PAGINATION = (total, perPage = 15, page = 1) => ({
  total,
  per_page: perPage,
  current_page: page,
  last_page: Math.max(1, Math.ceil(total / perPage)),
  from: total ? (page - 1) * perPage + 1 : 0,
  to: Math.min(total, page * perPage),
  has_more: page * perPage < total,
});

/** Lista paginada no envelope da API, a partir dos parâmetros da própria chamada */
export function paginate(items, query) {
  const perPage = Number(query.get('per_page') || query.get('limit') || 15);
  const page = Number(query.get('page') || 1);
  const slice = items.slice((page - 1) * perPage, page * perPage);
  return { data: slice, meta: { timestamp: new Date().toISOString(), pagination: PAGINATION(items.length, perPage, page) } };
}

export function createRouter({ locale }) {
  const missing = new Map();

  async function handle(route) {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/apiBase/, '') || '/';
    const method = request.method();
    let body;
    try {
      body = request.postDataJSON();
    } catch {
      body = undefined;
    }

    for (const [verb, pattern, handler] of allRoutes) {
      if (verb !== method && verb !== '*') continue;
      const match = path.match(pattern);
      if (!match) continue;
      const result = await handler({ match, query: url.searchParams, body, locale, path, method });
      return respond(route, result);
    }

    missing.set(`${method} ${path}`, (missing.get(`${method} ${path}`) ?? 0) + 1);
    if (method === 'GET') return respond(route, { data: [], meta: { timestamp: new Date().toISOString(), pagination: PAGINATION(0) } });
    // Escritas não chegam a lugar nenhum: o print só precisa da tela
    return respond(route, { data: body ?? {} });
  }

  return { handle, missing };
}

function respond(route, result) {
  const status = result?.__status ?? 200;
  const payload = result && '__status' in result ? result.body : result;
  const envelope = payload && typeof payload === 'object' && ('data' in payload || 'error' in payload)
    ? payload
    : { data: payload };
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify({ meta: { timestamp: new Date().toISOString() }, ...envelope }),
  });
}
