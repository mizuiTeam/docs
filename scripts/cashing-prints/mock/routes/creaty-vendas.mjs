// Rotas simuladas só das telas da aba Vendas do Creaty. Ficam antes das rotas gerais do
// Creaty (mock/routes/creaty.mjs), então também servem para ajustar uma resposta de lá.
//
// Aqui: as Métricas do programa (GET /creaty/insights/{aba}), uma resposta por aba, no formato de
// cashingfront/layers/creators/app/types/admin.ts (Insights*). Dinheiro em centavos.
import { PRODUCTS, dateDaysAgo, seeded } from '../data.mjs';
import { creatyMocks } from './creaty.mjs';

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);

const product = (item) => ({ id: String(item.id), name: item.name, image: item.image, price_cents: Math.round(item.price * 100) });

const summary = (row) => ({
  id: row.id, name: row.name, username: row.username, avatar: row.avatar, tier: row.tier,
  origin: row.origin, status: row.status, app_access: row.app_access,
});

// Os mesmos totais do Início do Creaty: os números batem entre as telas
const TOTALS = { revenue_cents: 4783250, orders: 243, commission_cents: 478325, selling: 9, clicks: 6120 };
const PREVIOUS = { revenue_cents: 3912040, orders: 201, commission_cents: 391204, selling: 7, clicks: 5230 };

function overview() {
  const random = seeded(5);
  return {
    period: '30d',
    totals: TOTALS,
    previous: PREVIOUS,
    series: Array.from({ length: 30 }, (_, index) => {
      const revenue = Math.round(110000 + random() * 120000 + index * 2500);
      return { date: dateDaysAgo(29 - index), revenue_cents: revenue, orders: Math.round(revenue / 19700), commission_cents: Math.round(revenue / 10) };
    }),
    roi: TOTALS.revenue_cents / TOTALS.commission_cents,
    funnel: [['visits', 1840], ['signups', 96], ['approved', 71], ['linked', 54], ['selling', 31]].map(([stage, value]) => ({ stage, value })),
  };
}

function channels() {
  const share = (rows, total, key) => rows.map(([name, part]) => Math.round(total[key] * part));
  const rows = [['story', 0.38], ['bio', 0.24], ['post', 0.14], ['whatsapp', 0.12], ['tiktok', 0.08], ['dm', 0.04]];
  const clicks = share(rows, TOTALS, 'clicks');
  // Os pedidos com canal são os que vieram pelo link (cerca de 35% do total)
  const linkTotals = { orders: 85, revenue_cents: 1674140, commission_cents: 167414 };
  const orders = share(rows, linkTotals, 'orders');
  const revenue = share(rows, linkTotals, 'revenue_cents');
  const commission = share(rows, linkTotals, 'commission_cents');
  return {
    by_channel: rows.map(([channel], index) => ({
      channel, clicks: clicks[index], orders: orders[index], revenue_cents: revenue[index], commission_cents: commission[index],
    })),
    by_source: [
      { source: 'coupon', orders: TOTALS.orders - linkTotals.orders, revenue_cents: TOTALS.revenue_cents - linkTotals.revenue_cents, commission_cents: TOTALS.commission_cents - linkTotals.commission_cents },
      { source: 'link', ...linkTotals },
    ],
  };
}

function products(query) {
  const orders = [58, 44, 37, 31, 26, 19, 14, 9, 6, 4];
  const rows = PRODUCTS.slice(0, orders.length).map((item, index) => {
    const revenue = Math.round(item.price * 100 * orders[index]);
    return {
      position: index + 1,
      product: product(item),
      orders: orders[index],
      revenue_cents: revenue,
      commission_cents: Math.round(revenue * 0.1),
      promoters: Math.max(1, 9 - index),
    };
  });
  const per = Number(query?.get?.('per_page') || 15);
  const current = Number(query?.get?.('page') || 1);
  return {
    items: rows.slice((current - 1) * per, current * per),
    pagination: { page: current, per_page: per, total: rows.length, last_page: Math.max(1, Math.ceil(rows.length / per)) },
    sold: rows.length,
  };
}

function audience() {
  return {
    segments: [
      { gender: 'female', orders: 189, revenue_cents: 3768150 },
      { gender: 'male', orders: 31, revenue_cents: 563900 },
      { gender: 'unknown', orders: 23, revenue_cents: 451200 },
    ],
    top_product: { female: product(PRODUCTS[0]), male: product(PRODUCTS[3]) },
    states: [['SP', 92], ['RJ', 41], ['MG', 33], ['PR', 24], ['RS', 18], ['BA', 14], ['PE', 11], ['GO', 10]]
      .map(([state, orders]) => ({ state, orders, revenue_cents: Math.round(orders * 19684) })),
  };
}

function acquisition() {
  return {
    origins: [
      ['instagram', 34, 26, 14, 1689040],
      ['invite', 12, 12, 8, 1342090],
      ['store_site', 21, 15, 6, 721530],
      ['referral', 9, 7, 4, 548000],
      ['tiktok', 11, 6, 3, 439070],
      ['creaty', 9, 5, 2, 261050],
    ].map(([origin, signups, approved, selling, revenue]) => ({ origin, signups, approved, selling, revenue_cents: revenue })),
    monthly: [[5, 9, 6], [4, 12, 9], [3, 14, 10], [2, 19, 15], [1, 23, 18], [0, 18, 13]].map(([monthsAgo, signups, approved]) => {
      const date = new Date(dateDaysAgo(0));
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() - monthsAgo);
      return { month: date.toISOString().slice(0, 7), signups, approved };
    }),
  };
}

function tiers(locale) {
  const rows = creatyMocks.affiliates(locale).filter((row) => row.status === 'active');
  const names = [tr(locale, 'Bronze', 'Bronce'), tr(locale, 'Prata', 'Plata'), tr(locale, 'Ouro', 'Oro')];
  return {
    tiers: [
      { level: 1, name: names[0], affiliates: 5, revenue_cents: 643160, commission_cents: 51453 },
      { level: 2, name: names[1], affiliates: 3, revenue_cents: 1708600, commission_cents: 170860 },
      { level: 3, name: names[2], affiliates: 2, revenue_cents: 2431130, commission_cents: 291736 },
    ],
    near_next: [
      { affiliate: summary(rows[4]), needed: 26, next: { level: 3, name: names[2] } },
      { affiliate: summary(rows[5]), needed: 5, next: { level: 2, name: names[1] } },
      { affiliate: summary(rows[6]), needed: 9, next: { level: 2, name: names[1] } },
    ],
  };
}

export const routes = [
  ['GET', /^\/creaty\/insights\/overview$/, () => overview()],
  ['GET', /^\/creaty\/insights\/channels$/, () => channels()],
  ['GET', /^\/creaty\/insights\/products$/, ({ query }) => products(query)],
  ['GET', /^\/creaty\/insights\/audience$/, () => audience()],
  ['GET', /^\/creaty\/insights\/acquisition$/, () => acquisition()],
  ['GET', /^\/creaty\/insights\/tiers$/, ({ locale }) => tiers(locale)],
];
