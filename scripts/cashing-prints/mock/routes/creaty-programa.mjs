// Rotas simuladas só das telas da aba Programa do Creaty. Ficam antes das rotas gerais do
// Creaty (mock/routes/creaty.mjs), então também servem para ajustar uma resposta de lá.
import { PRODUCTS } from '../data.mjs';
import { routes as creatyRoutes } from './creaty.mjs';

/** A resposta da rota geral do Creaty para o mesmo caminho (para reaproveitar a loja fictícia) */
function base(verb, path, ctx) {
  for (const [routeVerb, pattern, handler] of creatyRoutes) {
    if (routeVerb !== verb) continue;
    const match = path.match(pattern);
    if (match) return handler({ ...ctx, match, path, query: ctx.query ?? new URLSearchParams() });
  }
  return null;
}

const product = (item) => ({ id: String(item.id), name: item.name, image: item.image, price_cents: Math.round(item.price * 100) });

export const routes = [
  // Duas exceções por produto: uma em porcentagem, outra em valor fixo por unidade
  ['GET', /^\/creaty\/program$/, (ctx) => {
    const program = base('GET', '/creaty/program', ctx);
    return {
      ...program,
      product_rules: [...program.product_rules, { product: product(PRODUCTS[1]), commission: { percent: null, fixed_cents: 1500 } }],
    };
  }],
  // Os cupons da loja que podem (ou não) passar para uma creator
  ['GET', /^\/creaty\/affiliates\/([\w-]+)\/coupons\/available$/, ({ locale }) => ({
    items: [
      { id: 801, code: 'BEMVINDA10', discount: '10% OFF', available: true, reason: null },
      { id: 802, code: 'FRETEFLOR', discount: locale === 'es' ? 'Envío gratis' : 'Frete grátis', available: true, reason: null },
      { id: 803, code: 'SOFIAFLOR', discount: '10% OFF', available: false, reason: 'other_creator' },
      { id: 804, code: 'VOLTA15', discount: '15% OFF', available: false, reason: 'single_customer' },
      { id: 805, code: 'NATAL2025', discount: '20% OFF', available: false, reason: 'inactive' },
    ],
    has_more: false,
  })],
];
