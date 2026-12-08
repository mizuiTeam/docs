// Servidor local da Loja Florescer: as páginas do tema, o carrinho no formato da Nuvemshop e os
// bundles das features (build local, em .prints/storefront-dist). Escuta só em 127.0.0.1.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { CUSTOMERS } from '../../cashing-prints/mock/data.mjs';
import { productById } from './catalog.mjs';
import { addLine, cartCookie, cartResponse, lsCart, readCart } from './cart.mjs';
import { cartFormInner, cartPage, categoryPage, homePage, productPage } from './pages.mjs';

const THEME = path.join(import.meta.dirname, 'theme');
const FONTS = path.resolve(import.meta.dirname, '../../../node_modules/@fontsource/inter/files');

const TYPES = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };

const cookieOf = (req, name) =>
  (req.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(new URLSearchParams(data)));
  });
}

function sendFile(res, file) {
  if (!fs.existsSync(file)) return send(res, 404, 'text/plain', 'not found');
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}

function send(res, status, type, body, headers = {}) {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', ...headers });
  res.end(body);
}

const sendJson = (res, data, headers) => send(res, 200, 'application/json; charset=utf-8', JSON.stringify(data), headers);

/** Lê o `variation[0]`, a quantidade e as `properties[...]` do formulário de compra */
function addFromForm(lines, form, lang) {
  const product = productById(form.get('add_to_cart'), 'pt');
  if (!product) return { error: 'invalid_product_id' };
  const option = form.get('variation[0]');
  const localized = productById(product.id, lang);
  const index = option ? localized.variants.findIndex((variant) => variant.option0 === option) : product.variants.findIndex((variant) => variant.available);
  const variant = product.variants[Math.max(0, index)];
  if (!variant.available) return { error: 'out_of_stock' };
  const properties = {};
  for (const [key, value] of form) {
    const match = /^properties\[(.+)\]$/.exec(key);
    if (match) properties[match[1]] = value;
  }
  addLine(lines, { product: product.id, variant: variant.id, quantity: Math.max(1, Number(form.get('quantity')) || 1), properties });
  return {};
}

/** Sobe o servidor numa porta livre. `dist` é a pasta com `<feature>/nuvemshop.js` */
export function startStore({ dist }) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const lang = cookieOf(req, 'flr_lang') === 'es' ? 'es' : 'pt';
    const lines = readCart(req.headers.cookie);
    const customerId = Number(cookieOf(req, 'flr_customer'));
    const customer = CUSTOMERS.find((item) => item.id === customerId);
    const context = { lang, lines, customer: customer && { id: customer.id, name: customer.first_name } };
    const html = (page) => (page ? send(res, 200, 'text/html; charset=utf-8', page) : send(res, 404, 'text/plain', 'not found'));
    const segments = url.pathname.split('/').filter(Boolean);

    if (url.pathname.startsWith('/_theme/')) return sendFile(res, path.join(THEME, path.basename(url.pathname)));
    if (url.pathname.startsWith('/_fonts/')) return sendFile(res, path.join(FONTS, path.basename(url.pathname)));
    if (url.pathname.startsWith('/_bundles/')) return sendFile(res, path.join(dist, path.basename(url.pathname, '.js'), 'nuvemshop.js'));

    if (url.pathname === '/_fragments/cart') {
      const view = url.searchParams.get('view') === 'page' ? 'page' : 'drawer';
      return sendJson(res, {
        html: cartFormInner(lines, lang, view),
        cart: lsCart(lines, lang),
        count: lines.reduce((sum, line) => sum + line.quantity, 0),
      });
    }

    if (url.pathname === '/comprar/' && req.method === 'POST') {
      const result = addFromForm(lines, await readBody(req), lang);
      if (result.error) return sendJson(res, { success: false, error_code: result.error });
      return sendJson(res, cartResponse(lines, lang), { 'set-cookie': cartCookie(lines) });
    }

    if (url.pathname === '/cart/update/' && req.method === 'POST') {
      const form = await readBody(req);
      for (const [key, value] of form) {
        const match = /^quantity\[(\d+)\]$/.exec(key);
        if (!match) continue;
        const line = lines.find((item) => String(item.line) === match[1]);
        if (!line) return sendJson(res, { success: false, error_code: 'invalid_product_id' });
        line.quantity = Math.max(0, Number(value) || 0);
      }
      const kept = lines.filter((line) => line.quantity > 0);
      return sendJson(res, cartResponse(kept, lang), { 'set-cookie': cartCookie(kept) });
    }

    if (url.pathname === '/') return html(homePage(context));
    if (url.pathname === '/comprar/') return html(cartPage(context));
    if (['novidades', 'novedades'].includes(segments[0]) && segments.length === 1) return html(categoryPage(context));
    if (['produtos', 'productos'].includes(segments[0]) && segments[1]) return html(productPage({ ...context, slug: segments[1] }));
    return send(res, 404, 'text/plain', 'not found');
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ url: `http://127.0.0.1:${port}`, close: () => new Promise((done) => server.close(done)) });
    });
  });
}
