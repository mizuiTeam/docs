// Responde, no próprio navegador, as chamadas da loja à API da Mizui (api.cashing.com.br). Cada
// feature tem o seu arquivo com as rotas que o widget chama na loja; um print pode trocar uma rota
// (`shot.api`) para mostrar outro estado. Nada chega à API real.
import { routes as cashbacks } from './cashbacks.mjs';
import { routes as coupon } from './coupon.mjs';
import { routes as discounts } from './discounts.mjs';
import { routes as evaluations } from './evaluations.mjs';
import { routes as gifts } from './gifts.mjs';
import { routes as leadCaptures } from './lead_captures.mjs';
import { routes as measurementGuide } from './measurement_guide.mjs';
import { routes as offers } from './offers.mjs';
import { routes as personalShopper } from './personal_shopper.mjs';
import { routes as shipping } from './shipping.mjs';
import { routes as virtualTryOn } from './virtual_try_on.mjs';
import { routes as warnme } from './warnme.mjs';

const ROUTES = {
  ...cashbacks,
  ...coupon,
  ...discounts,
  ...evaluations,
  ...gifts,
  ...leadCaptures,
  ...measurementGuide,
  ...offers,
  ...personalShopper,
  ...shipping,
  ...virtualTryOn,
  ...warnme,
};

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

/**
 * O roteador de um print. A chave de uma rota é `MÉTODO /caminho`, e o caminho pode ter `:param`
 * (`POST /evaluations/products/:id`). O handler recebe `{ locale, body, query, params, shot, calls }` e
 * devolve o JSON, ou `{ status, json }` para um erro.
 */
export function createApi({ locale, shot }) {
  const table = Object.entries({ ...ROUTES, ...(shot.api ?? {}) }).map(([key, handle]) => {
    const [method, pattern] = key.split(' ');
    const names = [];
    const regex = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, name) => (names.push(name), '([^/]+)'))}/?$`);
    return { method, regex, names, handle };
  });
  const calls = [];
  const missing = new Set();
  const signals = [];

  async function handle(route) {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const url = new URL(request.url());
    const method = request.method();
    let body = {};
    try {
      body = request.postDataJSON() ?? {};
    } catch {
      body = {};
    }

    // Telemetria dos widgets: guardada para o print avisar de erro, sem ir a lugar nenhum
    if (url.pathname === '/storefront/v1/signals') {
      for (const event of body.events ?? []) signals.push(`${body.feature}: ${event.type} ${event.message}`);
      return route.fulfill({ status: 204, headers: CORS });
    }

    const entry = table.find((item) => item.method === method && item.regex.test(url.pathname));
    if (!entry) {
      missing.add(`${method} ${url.pathname}`);
      return route.fulfill({ status: 404, headers: CORS, contentType: 'application/json', json: { error: { code: 'NOT_MOCKED', message: 'not mocked' } } });
    }
    const values = entry.regex.exec(url.pathname).slice(1);
    const params = Object.fromEntries(entry.names.map((name, index) => [name, decodeURIComponent(values[index])]));
    const query = Object.fromEntries(url.searchParams);
    calls.push({ method, path: url.pathname, body });
    const result = await entry.handle({ locale, body, query, params, shot, calls });
    const isError = result && typeof result === 'object' && 'status' in result && 'json' in result;
    return route.fulfill({
      status: isError ? result.status : 200,
      headers: CORS,
      contentType: 'application/json',
      body: JSON.stringify(isError ? result.json : result),
    });
  }

  return { handle, calls, missing, signals };
}
