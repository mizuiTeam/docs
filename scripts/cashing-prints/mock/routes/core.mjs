// A sessão, o Início e o que toda tela do painel pede ao abrir (contadores do menu).
import { userMe } from '../session.mjs';
import { dateDaysAgo } from '../data.mjs';

const pair = (current, previous) => ({ current, previous });

const TOOLS = [
  ['conversion', 'coupons', 'uses', 'number', 412, 356, 38450.9, 31220.4, 214, 181],
  ['conversion', 'shipping', 'orders', 'number', 168, 140, 21980.5, 17890.2, 168, 140],
  ['conversion', 'gifts', 'orders', 'number', 74, 52, 12640.3, 8810.0, 74, 52],
  ['conversion', 'offers', 'orders', 'number', 61, 49, 9870.6, 7650.1, 61, 49],
  ['after_sales', 'automations', 'orders', 'number', 236, 198, 41230.8, 34110.5, 236, 198],
  ['after_sales', 'cashback', 'orders', 'number', 97, 81, 15420.0, 12980.7, 97, 81],
  ['after_sales', 'campaigns', 'orders', 'number', 128, 102, 22310.4, 18450.9, 128, 102],
];

export const routes = [
  ['GET', /^\/user\/me$/, ({ locale }) => userMe(locale)],
  ['POST', /^\/auth\/refresh$/, () => ({ authenticated: true, expires_at: Date.now() + 7 * 24 * 3600_000 })],
  ['GET', /^\/notifications\/total$/, () => ({ total: 2, last_unread: null })],
  ['GET', /^\/direct_messages\/whatsapp\/unread_total$/, () => ({ total: 4 })],
  ['GET', /^\/panel-surveys\/current$/, () => null],
  ['GET', /^\/home$/, () => ({
    plan: { messages: { used: 3120, limit: 10000, resets_at: dateDaysAgo(-18) } },
    feedback: { recent: true },
  })],
  ['GET', /^\/home\/results$/, () => ({
    pending: false,
    mode: 'paid',
    from: dateDaysAgo(29),
    to: dateDaysAgo(0),
    days: 30,
    trial: null,
    tools: TOOLS.map(([front, feature]) => ({ front, feature })),
    revenue: pair(161683.5, 131112.8),
    orders: pair(978, 803),
    store_revenue: pair(412870.4, 368540.2),
    revenue_share: pair(39.2, 35.6),
    store: {
      revenue: pair(412870.4, 368540.2),
      orders: pair(2486, 2251),
      ticket: pair(166.08, 163.72),
      ticket_cashing: { with: 189.4, without: 151.2 },
    },
  })],
  ['GET', /^\/home\/results\/([a-z_]+)\/([a-z_]+)$/, ({ match }) => {
    const tool = TOOLS.find(([front, feature]) => front === match[1] && feature === match[2]);
    if (!tool) return { front: match[1], feature: match[2], pending: false, headline: { key: 'orders', format: 'number', ...pair(0, 0) }, revenue: null, orders: null };
    const [front, feature, key, format, h1, h0, r1, r0, o1, o0] = tool;
    return { front, feature, pending: false, headline: { key, format, ...pair(h1, h0) }, revenue: pair(r1, r0), orders: pair(o1, o0) };
  }],
];
