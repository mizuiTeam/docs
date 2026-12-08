// Rotas simuladas da área: pos-venda-automacoes (Automações, Giftback e Cashback).
import { paginate } from '../router.mjs';
import * as registry from './index.mjs';
import { CUSTOMERS, DEMO, PRODUCTS, isoDaysAgo } from '../data.mjs';

/* ---------- Rotas de outras áreas, com uma versão mínima enquanto elas não existem ---------- */

/**
 * Endpoint de outra área (canais, segmentações, Instagram): responde a rota da área dona quando
 * ela existir; senão, a versão mínima daqui. Os prints desta área funcionam sozinhos sem tomar o
 * lugar de quem é dono do endpoint.
 */
const shared = (verb, pattern, fallback) => [verb, pattern, (ctx) => deferTo(ctx, fallback)];

/** A rota da área dona do endpoint; sem ela, o `fallback` (ou a resposta vazia do roteador) */
function deferTo(ctx, fallback = () => ({ data: [] })) {
  const own = new Set(routes.map(([, , handler]) => handler));
  const owner = registry.routes.find(([verb, pattern, handler]) => !own.has(handler) && (verb === ctx.method || verb === '*') && pattern.test(ctx.path));
  if (owner) return owner[2]({ ...ctx, match: ctx.path.match(owner[1]) });
  return fallback(ctx);
}

const READY = { state: 'ready', can_send: true, can_reply: true, issues: [] };

const WHATSAPP = [{
  id: 31,
  phone: '5511990001234',
  name: DEMO.storeName,
  display_name: DEMO.storeName,
  nickname: 'Atendimento',
  platform: 'whatsapp',
  health: READY,
  templates: [],
}];

const EMAIL_SENDERS = [{ id: 41, name: 'contato@lojaflorescer.com.br', display_name: DEMO.storeName, platform: 'email', templates: [] }];

const INSTAGRAM = {
  platform: 'instagram',
  available: true,
  connected: false,
  needs_reconnect: false,
  missing_permissions: [],
  account: null,
  accounts: [],
  hashtags: [],
  last_30_days: { mentions: 0, from_brand_account: 0 },
  checks: { messages: { granted: false, last_story_at: null }, hashtags: { used: 0, limit: 30 }, inbox: { granted: false } },
};

/** O catálogo do editor de automações (`?type=automations`): com o que pode ser gatilho e a frase de quando dispara */
function automationCriteria(ctx) {
  if (ctx.query.get('type') !== 'automations') return null;
  return { criteria: CRITERIA[ctx.locale === 'es' ? 'es' : 'pt'] };
}

const sharedRoutes = [
  ['GET', /^\/segmentations\/criteria$/, (ctx) => automationCriteria(ctx) ?? deferTo(ctx)],
  shared('GET', /^\/channels\/actives$/, ({ query }) => {
    const channel = query.get('channel');
    if (channel === 'whatsapp') return { channels: WHATSAPP };
    if (channel === 'email') return { channels: EMAIL_SENDERS };
    return { channels: [] };
  }),
  shared('GET', /^\/integrations\/instagram$/, () => INSTAGRAM),
];

/* ---------- Automações ---------- */

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);

/** Lista paginada no envelope da API, com a lista sob `key` (o formato de /automations e afins) */
function pageOf(key, items, query) {
  const { data, meta } = paginate(items, query);
  return { data: { [key]: data }, meta };
}

/** As automações da loja fictícia: [id, modelo do fluxo salvo, título pt, título es, descrição pt, descrição es, situação, entraram 30d, no fluxo, horas desde a última execução] */
const AUTOMATIONS = [
  [1201, 'abandoned-cart', 'Carrinho abandonado', 'Carrito abandonado', 'Lembrete na hora com o link do carrinho e, no dia seguinte, cupom com contagem regressiva.', 'Recordatorio al instante con el enlace del carrito y, al día siguiente, cupón con cuenta regresiva.', 'active', 412, 38, 0.2],
  [1202, null, 'Pix ou boleto pendente', 'Pago pendiente', 'Lembra quem gerou o Pix ou o boleto e ainda não pagou, com o link do pedido.', 'Recuerda a quien generó el pago y todavía no pagó, con el enlace del pedido.', 'active', 286, 12, 0.5],
  [1203, null, 'Pedido enviado', 'Pedido enviado', 'Avisa que o pedido saiu, com o botão de rastreio.', 'Avisa que el pedido salió, con el botón de seguimiento.', 'active', 731, 0, 1.4],
  [1204, 'giftback', 'Giftback', 'Giftback', 'Devolve 10% da compra num cupom de 30 dias e lembra antes de vencer.', 'Devuelve el 10% de la compra en un cupón de 30 días y recuerda antes de vencer.', 'active', 524, 301, 0.8],
  [1205, 'cashback-earned', 'Cashback ganho', 'Cashback ganado', 'Avisa quanto de cashback a compra rendeu e até quando vale.', 'Avisa cuánto cashback generó la compra y hasta cuándo vale.', 'active', 498, 9, 0.9],
  [1206, null, 'Aniversário', 'Cumpleaños', 'Presente de 15% no dia do aniversário e lembrete antes de vencer.', 'Regalo del 15% el día del cumpleaños y recordatorio antes de vencer.', 'active', 87, 64, 6],
  [1207, null, 'Avaliação depois da entrega', 'Reseña después de la entrega', 'Pede a avaliação 2 dias depois da entrega e abre espaço para problemas.', 'Pide la reseña 2 días después de la entrega y abre espacio para problemas.', 'pending', 0, 0, null],
  [1208, null, 'Reativação de clientes', 'Reactivación de clientes', 'Cupom de 15% com contagem para quem não compra há 60 dias, e o aviso do último dia.', 'Cupón del 15% con cuenta regresiva para quien no compra hace 60 días, y el aviso del último día.', 'inactive', 0, 0, 340],
];

function listItem(row, locale) {
  const [id, , titlePt, titleEs, descrPt, descrEs, state, entered, running, hours] = row;
  return {
    id,
    title: tr(locale, titlePt, titleEs),
    description: tr(locale, descrPt, descrEs),
    status: state === 'active',
    deliveries_count: entered * 2,
    last_executed_at: hours === null ? null : isoDaysAgo(0, hours),
    running,
    entered_30d: entered,
    manual_approval: false,
    activate_on_approval: state === 'pending',
    state,
    state_reasons: [],
  };
}

const SETTINGS = {
  send_window: { enabled: true, days: [1, 2, 3, 4, 5, 6, 7], start: '08:00', end: '21:00' },
  reentry: { mode: 'default' },
  exit_on_purchase: true,
  approval_expires_hours: 48,
  approval_on_expire: 'skip',
  utm: true,
};

function detail(id, locale) {
  const row = AUTOMATIONS.find(([key]) => key === id) ?? AUTOMATIONS[0];
  const flow = FLOWS[row[1] ?? 'abandoned-cart'][locale === 'es' ? 'es' : 'pt'];
  const nodes = flow.nodes.map((node) => {
    if (node.data.type !== 'template') return node;
    const { body, ...values } = node.data.values;
    return { ...node, data: { ...node.data, values } };
  });
  return {
    ...listItem(row, locale),
    id_user: DEMO.ownerId,
    nodes,
    edges: flow.edges,
    settings: SETTINGS,
    created_at: isoDaysAgo(96),
    updated_at: isoDaysAgo(12),
    deleted_at: null,
    template_approvals: { pending: [], blocked: [] },
  };
}

/** Os modelos de mensagem dos fluxos salvos (o id que cada etapa guarda), para quem abre a etapa */
function flowTemplates(locale) {
  const list = [];
  for (const flows of Object.values(FLOWS)) {
    for (const node of flows[locale === 'es' ? 'es' : 'pt'].nodes) {
      if (node.data.type !== 'template') continue;
      const { id_template: id, template_name: name, body } = node.data.values;
      list.push({ id, name, body });
    }
  }
  return list;
}

/* Os números da automação aberta no período: entraram, mensagens e vendas */
const STATS = {
  1201: { entered: [412, 365], completed: [298, 251], cancelled: [41, 37], failed: [6, 8], messages_sent: [689, 602], delivered: [671, 580], read: [538, 441], orders: [96, 78], revenue: [21480.6, 17120.3], coupons: [214, 61, 9870.4], utm: [71, 16240.2] },
  1204: { entered: [524, 488], completed: [212, 205], cancelled: [9, 11], failed: [4, 6], messages_sent: [702, 655], delivered: [688, 640], read: [571, 512], orders: [133, 117], revenue: [24890.7, 21340.5], coupons: [524, 133, 24890.7], utm: [58, 10870.3] },
};

/** O que cada etapa fez, pelo id do nó do fluxo salvo */
const STEP_STATS = {
  1201: {
    2: { entered: 412 },
    3: { entered: 412, completed: 405, failed: 3, skipped: 4, sent: 405, delivered: 398, read: 341 },
    4: { entered: 405, waiting: 38, completed: 367 },
    5: { entered: 367, completed: 367, yes: 214, no: 153 },
    6: { entered: 214, completed: 214 },
    7: { entered: 214, completed: 211, failed: 3, sent: 211, delivered: 207, read: 176 },
  },
  1204: {
    2: { entered: 524 },
    3: { entered: 524, completed: 524 },
    4: { entered: 524, waiting: 41, completed: 483 },
    5: { entered: 483, completed: 479, failed: 4, sent: 479, delivered: 471, read: 402 },
    6: { entered: 479, waiting: 260, completed: 219 },
    7: { entered: 219, completed: 219, yes: 147, no: 72 },
    8: { entered: 147, completed: 147, sent: 147, delivered: 143, read: 118 },
  },
};

function overview(id, query) {
  const stats = STATS[id] ?? STATS[1201];
  const pair = ([current, previous]) => ({ current, previous });
  const days = 30;
  const to = query.get('to') || isoDaysAgo(0).slice(0, 10);
  const end = new Date(`${to}T12:00:00-03:00`);
  const dayKey = (offset) => new Date(end.getTime() - offset * 86400000).toISOString().slice(0, 10);
  const random = seededFor(id);
  const series = Array.from({ length: days }, (_, index) => {
    const entered = Math.round((stats.entered[0] / days) * (0.6 + random() * 0.8));
    const orders = Math.round((stats.orders[0] / days) * (0.4 + random() * 1.2));
    return { day: dayKey(days - 1 - index), entered, orders, revenue: Math.round(orders * (180 + random() * 80) * 100) / 100 };
  });
  const flowSteps = STEP_STATS[id] ?? STEP_STATS[1201];
  const steps = Object.entries(flowSteps).map(([node, values]) => ({
    id_element: node,
    type: '',
    entered: 0, waiting: 0, awaiting: 0, completed: 0, failed: 0, cancelled: 0, skipped: 0, yes: 0, no: 0, sent: 0, delivered: 0, read: 0,
    ...values,
  }));
  const [generated, used, couponRevenue] = stats.coupons;
  return {
    period: { from: dayKey(days - 1), to, previous_from: dayKey(2 * days - 1), previous_to: dayKey(days) },
    status: true,
    running: AUTOMATIONS.find(([key]) => key === id)?.[8] ?? 0,
    totals: Object.fromEntries(['entered', 'completed', 'cancelled', 'failed', 'messages_sent', 'delivered', 'read', 'orders', 'revenue'].map((key) => [key, pair(stats[key])])),
    series,
    steps,
    sales: {
      orders: pair(stats.orders),
      revenue: pair(stats.revenue),
      ticket: pair([stats.revenue[0] / stats.orders[0], stats.revenue[1] / stats.orders[1]]),
      by_source: { utm: { orders: stats.utm[0], revenue: stats.utm[1] }, coupon: { orders: used, revenue: couponRevenue } },
    },
    channels: { whatsapp: { sent: stats.messages_sent[0], delivered: stats.delivered[0], read: stats.read[0], failed: stats.failed[0], clicked: Math.round(stats.read[0] * 0.21) } },
    coupons: { generated, used, revenue: couponRevenue },
  };
}

function seededFor(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

/* ---------- Quem passou pela automação (Histórico) ---------- */

/** Onde cada pessoa está: [situação, nó atual, status da etapa, horas atrás que entrou, pedido] */
const RUN_PLAN = [
  ['running', '4', 'waiting', 3],
  ['completed', null, null, 30, 1],
  ['running', '4', 'waiting', 7],
  ['cancelled', null, null, 26, 1, 'converted'],
  ['completed', null, null, 41],
  ['running', '4', 'waiting', 12],
  ['completed', null, null, 50, 1],
  ['failed', '3', 'failed', 55],
  ['cancelled', null, null, 60, 1, 'converted'],
  ['completed', null, null, 70],
  ['completed', null, null, 74, 1],
  ['running', '4', 'waiting', 18],
];

function runs(locale) {
  return CUSTOMERS.slice(0, 36).map((customer, index) => {
    const [status, node, stepStatus, hours, order, reason] = RUN_PLAN[index % RUN_PLAN.length];
    const started = hours + Math.floor(index / RUN_PLAN.length) * 9;
    return {
      id: 88001 + index,
      status,
      started_at: isoDaysAgo(0, started),
      finished_at: status === 'running' ? null : isoDaysAgo(0, started - 25),
      finished_reason: reason ?? null,
      error: status === 'failed' ? tr(locale, 'Número de WhatsApp inválido.', 'Número de WhatsApp inválido.') : null,
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
      current_step: node ? { id_element: node, type: node === '4' ? 'delay' : 'template', status: stepStatus, available_at: node === '4' ? isoDaysAgo(0, started - 24) : null } : null,
      order: null,
    };
  });
}

function runDetail(id, runId, locale) {
  const list = runs(locale);
  const run = list.find((item) => item.id === runId) ?? list[1];
  const start = (hours) => isoDaysAgo(0, 30 - hours);
  const code = 'VOLTA7K2P';
  return {
    ...run,
    status: 'completed',
    finished_at: start(25),
    finished_reason: null,
    cancelled_at: null,
    failed_at: null,
    error: null,
    trigger: { event_key: 'order_abandoned', order: { id: 610245, number: 10245, total: 329.8 } },
    steps: [
      { id_element: '3', type: 'template', status: 'completed', branch: null, entered_at: start(0), processed_at: start(0), available_at: null, error: null,
        detail: { channel: 'whatsapp', template_name: tr(locale, 'Carrinho abandonado - lembrete', 'Carrito abandonado - recordatorio'), recipient: run.customer.phone, delivery_status: 'read', sent_at: start(0), delivered_at: start(0), read_at: start(0.5), error: null } },
      { id_element: '4', type: 'delay', status: 'completed', branch: null, entered_at: start(0), processed_at: start(24), available_at: start(24), error: null, detail: { waited_until: start(24) } },
      { id_element: '5', type: 'condition', status: 'completed', branch: 'yes', entered_at: start(24), processed_at: start(24), available_at: null, error: null, detail: { result: true, left: 'abandoned', right: 'abandoned', operator: 'is' } },
      { id_element: '6', type: 'coupon', status: 'completed', branch: null, entered_at: start(24), processed_at: start(24), available_at: null, error: null, detail: { code, type: 'percentage', value: 10 } },
      { id_element: '7', type: 'template', status: 'completed', branch: null, entered_at: start(24), processed_at: start(24), available_at: null, error: null,
        detail: { channel: 'whatsapp', template_name: tr(locale, 'Carrinho abandonado - cupom', 'Carrito abandonado - cupón'), recipient: run.customer.phone, delivery_status: 'read', sent_at: start(24), delivered_at: start(24), read_at: start(24.2), error: null } },
    ],
    orders: [{ id: 610245, number: 10245, total: 296.82, paid_at: start(25) }],
    carts: [],
  };
}

function orders(locale) {
  return runs(locale).filter((_, index) => RUN_PLAN[index % RUN_PLAN.length][4]).map((run, index) => ({
    id: String(610245 + index * 7),
    number: String(10245 + index * 7),
    status: 'paid',
    checkout_url: null,
    total: Math.round((189.9 + (index % 5) * 61.3) * 100) / 100,
    at: isoDaysAgo(0, 20 + index * 11),
    draft: false,
    cart_id: null,
    customer: { id: run.customer.id, name: run.customer.name, username: null },
    id_run: run.id,
    items: [],
  }));
}

const automationRoutes = [
  ['GET', /^\/automations$/, ({ query, locale }) => {
    const state = query.get('state');
    const search = (query.get('search') || query.get('q') || '').toLowerCase();
    const items = AUTOMATIONS.map((row) => listItem(row, locale))
      .filter((item) => !state || (state === 'awaiting_approval' ? item.activate_on_approval : item.state === state))
      .filter((item) => !search || item.title.toLowerCase().includes(search));
    return pageOf('automations', items, query);
  }],
  ['GET', /^\/automations\/approvals\/count$/, () => ({ pending: 0, by_automation: {} })],
  ['GET', /^\/automations\/approvals$/, () => ({ approvals: [] })],
  ['GET', /^\/automations\/coverage$/, ({ query }) => ({ channel: query.get('channel'), total: 8412, reachable: query.get('channel') === 'email' ? 8105 : 7346, missing: query.get('channel') === 'email' ? 307 : 1066 })],
  ['GET', /^\/automations\/instagram\/checkout$/, () => ({ status: 'ready', platform: 'nuvemshop', authorize_url: null })],
  ['GET', /^\/automations\/(\d+)$/, ({ match, locale }) => ({ automation: detail(Number(match[1]), locale) })],
  ['GET', /^\/automations\/(\d+)\/overview$/, ({ match, query }) => overview(Number(match[1]), query)],
  ['GET', /^\/automations\/(\d+)\/runs$/, ({ query, locale }) => {
    const status = query.get('status');
    return pageOf('runs', runs(locale).filter((run) => !status || run.status === status), query);
  }],
  ['GET', /^\/automations\/(\d+)\/runs\/(\d+)$/, ({ match, locale }) => ({ data: runDetail(Number(match[1]), Number(match[2]), locale) })],
  ['GET', /^\/automations\/(\d+)\/orders$/, ({ query, locale }) => pageOf('orders', orders(locale), query)],
  ['GET', /^\/automations\/(\d+)\/diagnose$/, ({ match, query, locale }) => ({
    automation_id: Number(match[1]),
    customer_id: Number(query.get('id_customer')),
    entered: false,
    reasons: [{ code: 'before_automation', message: tr(locale, 'O pedido foi feito antes de a automação ser ligada. Só entra quem faz o gatilho com a automação ligada.', 'El pedido se hizo antes de activar la automatización. Solo entra quien realiza el disparador con la automatización activa.'), blocking: true }],
    runs: [],
  })],
  ['POST', /^\/automations\/flow$/, ({ body }) => ({ automation: { ...body, id: body?.id ?? 1209, created_at: isoDaysAgo(0), updated_at: isoDaysAgo(0) } })],
  ['PATCH', /^\/automations\/(\d+)\/toggle$/, ({ body }) => ({ status: Boolean(body?.status), activate_on_approval: false })],
];
/* ---------- Cashback ---------- */

/** O programa da loja: 5% de volta (cada ponto vale R$ 0,05), liberado em 15 dias e válido por 90 */
const CASHBACK_MODULE = (locale) => ({
  id: 77,
  enabled: true,
  status: true,
  theme: null,
  coin_name: 'Coins',
  coin_value: 0.05,
  text_color: '#FFFFFF',
  primary_color: '#7C3AED',
  secondary_color: '#F3E8FF',
  minimum_points_enabled: true,
  minimum_points_to_redeem: 200,
  minimum_days_to_redeem: 15,
  minimum_cart_price: 100,
  coupon_limit_type: 'fixed',
  minimum_cart_percent: null,
  maximum_coupon_value: 50,
  maximum_coupon_percent: null,
  instagram_follow_enabled: true,
  instagram_follow_points: 50,
  instagram_follow_url: 'lojaflorescer',
  instagram_community_enabled: false,
  instagram_community_points: null,
  instagram_community_url: null,
  whatsapp_group_enabled: true,
  whatsapp_group_points: 80,
  whatsapp_group_url: 'https://chat.whatsapp.com/LojaFlorescerVIP',
  profile_completion_enabled: true,
  profile_completion_points: 40,
  purchase_review_enabled: true,
  purchase_review_points: 60,
  store_share_enabled: false,
  store_share_points: null,
  points_validate: 'last90days',
  expire_at: null,
  widget_position: 'right',
  widget_image: null,
  hide_floating_icon: false,
  hide_cart: false,
  hide_product_list_label: false,
  hide_product_page_label: false,
  hide_checkout: false,
  store: { primary_color: '#7C3AED', secondary_color: '#F3E8FF', text_color: '#FFFFFF' },
});

/** As regras que dão pontos: o check-in diário e as missões */
const CASHBACK_RULES = (locale) => [
  { id: 501, rule: 'daily_check_in', name: tr(locale, 'Check-in diário', 'Check-in diario'), points: 5, status: true, mission_rule: true, consecutive_days: 7, additional_reward: 50, points_validate: 'last30days' },
  { id: 502, rule: 'mission', name: tr(locale, 'Compre R$ 300 até o fim do ano', 'Compra R$ 300 hasta fin de año'), points: 600, status: true, total_purchase_value: 300, mission_duration: isoDaysAgo(-41).slice(0, 10), customer_activate: true, apply_to_store: 'all', points_validate: 'last90days' },
  { id: 503, rule: 'mission', name: tr(locale, 'Leve 2 vestidos', 'Lleva 2 vestidos'), points: 400, status: true, total_purchase_value: 350, mission_duration: isoDaysAgo(-72).slice(0, 10), customer_activate: false, apply_to_store: 'categories', points_validate: 'last90days' },
  { id: 504, rule: 'mission', name: tr(locale, 'Coleção de verão', 'Colección de verano'), points: 300, status: false, total_purchase_value: 250, mission_duration: isoDaysAgo(-100).slice(0, 10), customer_activate: true, apply_to_store: 'products', points_validate: 'last30days' },
].map((item) => ({ id_user: DEMO.ownerId, consecutive_days: null, additional_reward: null, total_purchase_value: null, mission_duration: null, expire_at: null, customer_activate: false, apply_to_store: 'all', ...item }));

function cashbackDetail(id, locale) {
  const item = CASHBACK_RULES(locale).find((rule) => rule.id === id) ?? CASHBACK_RULES(locale)[1];
  return {
    ...item,
    id_store: DEMO.ownerId,
    mission_rule: Boolean(item.mission_rule),
    customer_activate: Boolean(item.customer_activate),
    created_at: isoDaysAgo(60),
    updated_at: isoDaysAgo(8),
    deleted_at: null,
    products: item.apply_to_store === 'products' ? PRODUCTS.slice(0, 3).map(({ id: productId, name }) => ({ id: productId, name })) : [],
    categories: item.apply_to_store === 'categories' ? [{ id: 31, name: tr(locale, 'Vestidos', 'Vestidos') }] : [],
  };
}

const CASHBACK_TERMS = (locale) => tr(locale,
  '<p>A cada R$ 1,00 em produtos, você ganha 1 Coin. Cada Coin vale R$ 0,05 de desconto.</p><p>As Coins ficam disponíveis 15 dias depois da confirmação do pagamento e valem por 90 dias.</p><p>Para usar, junte pelo menos 200 Coins e gere o cupom no botão de cashback da loja. O cupom vale em compras a partir de R$ 100,00 e tem desconto máximo de R$ 50,00.</p>',
  '<p>Por cada R$ 1,00 en productos, ganas 1 Coin. Cada Coin vale R$ 0,05 de descuento.</p><p>Las Coins quedan disponibles 15 días después de la confirmación del pago y valen por 90 días.</p><p>Para usarlas, junta al menos 200 Coins y genera el cupón en el botón de cashback de la tienda. El cupón vale en compras desde R$ 100,00 y tiene un descuento máximo de R$ 50,00.</p>');

/** Os 30 dias por dia, subindo e descendo como numa loja de verdade */
function dailyPoints(seed, base, spread) {
  const random = seededFor(seed);
  return Array.from({ length: 30 }, (_, index) => [isoDaysAgo(29 - index).slice(0, 10), Math.round(Math.max(0, base + (random() - 0.4) * spread) * 100) / 100]);
}

function cashbackReport() {
  const kpi = (key, format, current, previous) => ({ key, format, current, previous });
  const ranking = (key, columns, rows, drill) => ({ key, columns: Object.entries(columns).map(([column, format]) => ({ key: column, format })), rows, ...(drill ? { drill } : {}) });
  return {
    feature: 'cashback',
    kpis: [
      kpi('revenue', 'money', 15420.0, 12980.7),
      kpi('orders', 'count', 97, 81),
      kpi('cashback_issued', 'money', 2870.45, 2410.3),
      kpi('cashback_redeemed', 'money', 1180.6, 902.15),
      kpi('redemption_rate', 'percent', 41.1, 37.4),
    ],
    series: [
      { key: 'revenue', format: 'money', points: dailyPoints(41, 510, 380) },
      { key: 'cashback_redeemed', format: 'money', points: dailyPoints(42, 39, 40) },
    ],
    lift: [
      { key: 'ticket', format: 'money', with: 158.97, without: 141.2 },
      { key: 'repeat_rate', format: 'percent', with: 46.8, without: 24.1 },
    ],
    funnel: [{ key: 'earned', value: 612 }, { key: 'came_back', value: 184 }, { key: 'redeemed', value: 97 }],
    breakdown: { key: 'balance_status', format: 'money', chart: 'donut', items: [{ label: 'redeemed', value: 1180.6 }, { label: 'available', value: 4215.3 }, { label: 'expired', value: 312.4 }] },
    rankings: [
      ranking('expiring_balance', { expires_in: 'text', customers: 'count', balance: 'money' }, [
        { expires_in: 'expires_7', drill_key: 'expires_7', customers: 23, balance: 318.4 },
        { expires_in: 'expires_15', drill_key: 'expires_15', customers: 41, balance: 602.75 },
        { expires_in: 'expires_30', drill_key: 'expires_30', customers: 88, balance: 1240.1 },
      ], 'expiring_balance'),
      ranking('top_missions', { mission: 'text', customers: 'count', cashback_issued: 'money' }, [
        { mission: 'mission', customers: 38, cashback_issued: 1140 },
        { mission: 'follow_instagram', customers: 74, cashback_issued: 185 },
        { mission: 'daily_check_in', customers: 129, cashback_issued: 162.5 },
        { mission: 'join_whatsapp_group', customers: 31, cashback_issued: 124 },
      ]),
    ],
  };
}

const cashbackRoutes = [
  ['GET', /^\/cashbacks$/, ({ locale }) => ({ cashbacks: CASHBACK_RULES(locale), module: CASHBACK_MODULE(locale), status: 'active' })],
  ['GET', /^\/cashbacks\/rules$/, ({ locale }) => ({ rules: CASHBACK_TERMS(locale) })],
  ['GET', /^\/cashbacks\/(\d+)$/, ({ match, locale }) => ({ cashback: cashbackDetail(Number(match[1]), locale) })],
  ['POST', /^\/cashbacks\/save$/, ({ body, locale }) => ({ cashback: { ...cashbackDetail(502, locale), ...body } })],
  ['GET', /^\/stats\/after_sales\/cashback$/, () => cashbackReport()],
];

export const routes = [...sharedRoutes, ...automationRoutes, ...cashbackRoutes];

/* ---------- Catálogo de critérios (gerado dos arquivos de idioma do back) ---------- */
const CRITERIA = {"pt":{"purchase":{"order_status":{"label":"Status do pedido","description":"Filtra pelo status do último pedido do cliente.","operators":[{"value":"is","label":"É","inputs":[{"name":"order_status","type":"select","options":[{"value":"paid","label":"Pago"},{"value":"processing","label":"Aguardando Pagamento"},{"value":"in_preparation","label":"Em preparação"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregue"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rejeitado"},{"value":"abandoned","label":"Carrinho abandonado"}]}]},{"value":"in","label":"Está em","inputs":[{"name":"order_status","type":"multiselect","options":[{"value":"paid","label":"Pago"},{"value":"processing","label":"Aguardando Pagamento"},{"value":"in_preparation","label":"Em preparação"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregue"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rejeitado"},{"value":"abandoned","label":"Carrinho abandonado"}]}]},{"value":"is_not","label":"Não é","inputs":[{"name":"order_status","type":"select","options":[{"value":"paid","label":"Pago"},{"value":"processing","label":"Aguardando Pagamento"},{"value":"in_preparation","label":"Em preparação"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregue"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rejeitado"},{"value":"abandoned","label":"Carrinho abandonado"}]}]},{"value":"not_in","label":"Não está em","inputs":[{"name":"order_status","type":"multiselect","options":[{"value":"paid","label":"Pago"},{"value":"processing","label":"Aguardando Pagamento"},{"value":"in_preparation","label":"Em preparação"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregue"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rejeitado"},{"value":"abandoned","label":"Carrinho abandonado"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um pedido muda para o status escolhido (pago, em preparação, enviado, entregue, cancelado, abandonado)."},"total_value":{"label":"Valor total em compras (R$)","description":"Filtra pelo total gasto pelo cliente no período/LTV.","operators":[{"value":"greater_than","label":"Maior que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"greater_equal","label":"Maior ou igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_equal","label":"Menor ou igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"between","label":"Entre","inputs":[{"name":"start_value","type":"number","label":"De","money":true},{"name":"end_value","type":"number","label":"Até","money":true}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number","money":true}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um pedido é criado ou pago, pelo valor total desse pedido (não o histórico do cliente)."},"last_order_value":{"label":"Valor da última compra (R$)","description":"Filtra pelo valor pago na última compra do cliente.","operators":[{"value":"greater_than","label":"Maior que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"greater_equal","label":"Maior ou igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_equal","label":"Menor ou igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"between","label":"Entre","inputs":[{"name":"start_value","type":"number","label":"De","money":true},{"name":"end_value","type":"number","label":"Até","money":true}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number","money":true}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um pedido é criado ou pago, pelo valor desse pedido."},"items_qtd":{"label":"Quantidade de itens comprados","description":"Filtra pelo número de itens somados no(s) pedido(s).","operators":[{"value":"greater_than","label":"Maior que","inputs":[{"name":"value","type":"number"}]},{"value":"greater_equal","label":"Maior ou igual a","inputs":[{"name":"value","type":"number"}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number"}]},{"value":"less_equal","label":"Menor ou igual a","inputs":[{"name":"value","type":"number"}]},{"value":"between","label":"Entre","inputs":[{"name":"start_value","type":"number","label":"De"},{"name":"end_value","type":"number","label":"Até"}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number"}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um pedido é criado ou pago, pela quantidade de itens desse pedido."},"payment_method":{"label":"Forma de pagamento","description":"Filtra pela forma de pagamento usada na compra.","operators":[{"value":"is","label":"É","inputs":[{"name":"payment_method","type":"select","options":[{"value":"credit_card","label":"Cartão de crédito"},{"value":"debit_card","label":"Cartão de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Dinheiro"},{"value":"wire_transfer","label":"Transferência bancária"},{"value":"other","label":"Outra forma de pagamento"}]}]},{"value":"in","label":"Está em","inputs":[{"name":"payment_method","type":"multiselect","options":[{"value":"credit_card","label":"Cartão de crédito"},{"value":"debit_card","label":"Cartão de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Dinheiro"},{"value":"wire_transfer","label":"Transferência bancária"},{"value":"other","label":"Outra forma de pagamento"}]}]},{"value":"is_not","label":"Não é","inputs":[{"name":"payment_method","type":"select","options":[{"value":"credit_card","label":"Cartão de crédito"},{"value":"debit_card","label":"Cartão de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Dinheiro"},{"value":"wire_transfer","label":"Transferência bancária"},{"value":"other","label":"Outra forma de pagamento"}]}]},{"value":"not_in","label":"Não está em","inputs":[{"name":"payment_method","type":"multiselect","options":[{"value":"credit_card","label":"Cartão de crédito"},{"value":"debit_card","label":"Cartão de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Dinheiro"},{"value":"wire_transfer","label":"Transferência bancária"},{"value":"other","label":"Outra forma de pagamento"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um pedido é criado ou pago com a forma de pagamento escolhida."},"days_since_last_purchase":{"label":"Tempo desde a última compra","description":"Filtra clientes pelo tempo decorrido desde a última compra.","operators":[{"value":"greater_than","label":"Maior que","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Dias"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Anos"}]}]},{"value":"greater_equal","label":"Maior ou igual a","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Dias"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Anos"}]}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Dias"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Anos"}]}]},{"value":"less_equal","label":"Menor ou igual a","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Dias"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Anos"}]}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Dias"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Anos"}]}]}],"trigger":false,"condition":true}},"customers":{"birthday_month":{"label":"Mês de aniversário","description":"Filtra clientes pelo mês de aniversário.","operators":[{"value":"is","label":"É","inputs":[{"name":"month","type":"select","options":[{"value":"january","label":"Janeiro"},{"value":"february","label":"Fevereiro"},{"value":"march","label":"Março"},{"value":"april","label":"Abril"},{"value":"may","label":"Maio"},{"value":"june","label":"Junho"},{"value":"july","label":"Julho"},{"value":"august","label":"Agosto"},{"value":"september","label":"Setembro"},{"value":"october","label":"Outubro"},{"value":"november","label":"Novembro"},{"value":"december","label":"Dezembro"}]}]},{"value":"in","label":"Está em","inputs":[{"name":"month","type":"multiselect","options":[{"value":"january","label":"Janeiro"},{"value":"february","label":"Fevereiro"},{"value":"march","label":"Março"},{"value":"april","label":"Abril"},{"value":"may","label":"Maio"},{"value":"june","label":"Junho"},{"value":"july","label":"Julho"},{"value":"august","label":"Agosto"},{"value":"september","label":"Setembro"},{"value":"october","label":"Outubro"},{"value":"november","label":"Novembro"},{"value":"december","label":"Dezembro"}]}]},{"value":"is_not","label":"Não é","inputs":[{"name":"month","type":"select","options":[{"value":"january","label":"Janeiro"},{"value":"february","label":"Fevereiro"},{"value":"march","label":"Março"},{"value":"april","label":"Abril"},{"value":"may","label":"Maio"},{"value":"june","label":"Junho"},{"value":"july","label":"Julho"},{"value":"august","label":"Agosto"},{"value":"september","label":"Setembro"},{"value":"october","label":"Outubro"},{"value":"november","label":"Novembro"},{"value":"december","label":"Dezembro"}]}]},{"value":"not_in","label":"Não está em","inputs":[{"name":"month","type":"multiselect","options":[{"value":"january","label":"Janeiro"},{"value":"february","label":"Fevereiro"},{"value":"march","label":"Março"},{"value":"april","label":"Abril"},{"value":"may","label":"Maio"},{"value":"june","label":"Junho"},{"value":"july","label":"Julho"},{"value":"august","label":"Agosto"},{"value":"september","label":"Setembro"},{"value":"october","label":"Outubro"},{"value":"november","label":"Novembro"},{"value":"december","label":"Dezembro"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara no mês do aniversário: no dia, ou assim que o aniversário for conhecido (ex.: informado no rastreio do pedido)."},"new_customer":{"label":"Cliente novo","description":"Filtra pelos clientes novos na loja.","operators":[{"value":"is","label":"É","inputs":[{"name":"new_customer","type":"boolean"}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando alguém se cadastra, vira lead ou faz o primeiro pagamento. Uma vez por cliente."},"customer_created":{"label":"Cliente criado","description":"Dispara quando um cliente novo é cadastrado (painel, API, captura de lead, conversa).","operators":[{"value":"is","label":"É","inputs":[]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um cliente novo é cadastrado (painel, API, captura de leads, conversa)."}},"products":{"back_in_stock":{"label":"Produto voltou ao estoque (avise-me)","description":"Quem pediu para ser avisado quando um produto voltasse ao estoque.","operators":[{"value":"is","label":"Qualquer produto","inputs":[]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um produto que o cliente pediu no avise-me volta ao estoque, junto com o aviso por e-mail do recurso. Use {{product.name}}, {{product.url}} e {{product.price}} na mensagem."}},"coupons":{"coupon_used":{"label":"Usou cupom","description":"Filtra clientes que utilizaram cupons.","operators":[{"value":"is","label":"É","inputs":[{"name":"coupon_used","type":"boolean"}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando um pedido é criado ou pago, se usou (ou não) cupom."}},"leads":{"origin":{"label":"Origem do lead","description":"Filtra pela origem de captura do lead.","operators":[{"value":"is","label":"É","inputs":[{"name":"lead_source","type":"select","options":[{"value":"evaluations","label":"Avaliações"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avise-me"},{"value":"virtual_try_on","label":"Provador virtual com IA"},{"value":"personal_shopper","label":"Personal shopper do site"},{"value":"segmentation_forms","label":"Formulário de inscrição"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Loja"},{"value":"import","label":"Importação"},{"value":"manual","label":"Cadastro manual"}]}]},{"value":"in","label":"Está em","inputs":[{"name":"lead_source","type":"multiselect","options":[{"value":"evaluations","label":"Avaliações"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avise-me"},{"value":"virtual_try_on","label":"Provador virtual com IA"},{"value":"personal_shopper","label":"Personal shopper do site"},{"value":"segmentation_forms","label":"Formulário de inscrição"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Loja"},{"value":"import","label":"Importação"},{"value":"manual","label":"Cadastro manual"}]}]},{"value":"is_not","label":"Não é","inputs":[{"name":"lead_source","type":"select","options":[{"value":"evaluations","label":"Avaliações"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avise-me"},{"value":"virtual_try_on","label":"Provador virtual com IA"},{"value":"personal_shopper","label":"Personal shopper do site"},{"value":"segmentation_forms","label":"Formulário de inscrição"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Loja"},{"value":"import","label":"Importação"},{"value":"manual","label":"Cadastro manual"}]}]},{"value":"not_in","label":"Não está em","inputs":[{"name":"lead_source","type":"multiselect","options":[{"value":"evaluations","label":"Avaliações"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avise-me"},{"value":"virtual_try_on","label":"Provador virtual com IA"},{"value":"personal_shopper","label":"Personal shopper do site"},{"value":"segmentation_forms","label":"Formulário de inscrição"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Loja"},{"value":"import","label":"Importação"},{"value":"manual","label":"Cadastro manual"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Dispara quando alguém vira lead pela origem escolhida: captura de leads, avaliação, avise-me ou cashback."}}},"es":{"purchase":{"order_status":{"label":"Estado del pedido","description":"Filtra por el estado del último pedido del cliente.","operators":[{"value":"is","label":"Es","inputs":[{"name":"order_status","type":"select","options":[{"value":"paid","label":"Pagado"},{"value":"processing","label":"Esperando pago"},{"value":"in_preparation","label":"En preparación"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregado"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rechazado"},{"value":"abandoned","label":"Carrito abandonado"}]}]},{"value":"in","label":"Está en","inputs":[{"name":"order_status","type":"multiselect","options":[{"value":"paid","label":"Pagado"},{"value":"processing","label":"Esperando pago"},{"value":"in_preparation","label":"En preparación"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregado"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rechazado"},{"value":"abandoned","label":"Carrito abandonado"}]}]},{"value":"is_not","label":"No es","inputs":[{"name":"order_status","type":"select","options":[{"value":"paid","label":"Pagado"},{"value":"processing","label":"Esperando pago"},{"value":"in_preparation","label":"En preparación"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregado"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rechazado"},{"value":"abandoned","label":"Carrito abandonado"}]}]},{"value":"not_in","label":"No está en","inputs":[{"name":"order_status","type":"multiselect","options":[{"value":"paid","label":"Pagado"},{"value":"processing","label":"Esperando pago"},{"value":"in_preparation","label":"En preparación"},{"value":"packed","label":"Embalado"},{"value":"shipped","label":"Enviado"},{"value":"delivered","label":"Entregado"},{"value":"picked_up","label":"Retirado"},{"value":"canceled","label":"Cancelado"},{"value":"rejected","label":"Rechazado"},{"value":"abandoned","label":"Carrito abandonado"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un pedido pasa al estado elegido (pagado, en preparación, enviado, entregado, cancelado, abandonado)."},"total_value":{"label":"Valor total en compras ($)","description":"Filtra por el total gastado por el cliente en el período/LTV.","operators":[{"value":"greater_than","label":"Mayor que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"greater_equal","label":"Mayor o igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_equal","label":"Menor o igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"between","label":"Entre","inputs":[{"name":"start_value","type":"number","label":"Desde","money":true},{"name":"end_value","type":"number","label":"Hasta","money":true}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number","money":true}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un pedido se crea o se paga, por el total de ese pedido (no el historial del cliente)."},"last_order_value":{"label":"Valor de la última compra ($)","description":"Filtra por el monto pagado en la última compra del cliente.","operators":[{"value":"greater_than","label":"Mayor que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"greater_equal","label":"Mayor o igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number","money":true}]},{"value":"less_equal","label":"Menor o igual a","inputs":[{"name":"value","type":"number","money":true}]},{"value":"between","label":"Entre","inputs":[{"name":"start_value","type":"number","label":"Desde","money":true},{"name":"end_value","type":"number","label":"Hasta","money":true}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number","money":true}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un pedido se crea o se paga, por el valor de ese pedido."},"items_qtd":{"label":"Cantidad de artículos comprados","description":"Filtra por el número de artículos sumados en el/los pedido(s).","operators":[{"value":"greater_than","label":"Mayor que","inputs":[{"name":"value","type":"number"}]},{"value":"greater_equal","label":"Mayor o igual a","inputs":[{"name":"value","type":"number"}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number"}]},{"value":"less_equal","label":"Menor o igual a","inputs":[{"name":"value","type":"number"}]},{"value":"between","label":"Entre","inputs":[{"name":"start_value","type":"number","label":"Desde"},{"name":"end_value","type":"number","label":"Hasta"}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number"}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un pedido se crea o se paga, por la cantidad de artículos de ese pedido."},"payment_method":{"label":"Forma de pago","description":"Filtra por la forma de pago usada en la compra.","operators":[{"value":"is","label":"Es","inputs":[{"name":"payment_method","type":"select","options":[{"value":"credit_card","label":"Tarjeta de crédito"},{"value":"debit_card","label":"Tarjeta de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Efectivo"},{"value":"wire_transfer","label":"Transferencia bancaria"},{"value":"other","label":"Otra forma de pago"}]}]},{"value":"in","label":"Está en","inputs":[{"name":"payment_method","type":"multiselect","options":[{"value":"credit_card","label":"Tarjeta de crédito"},{"value":"debit_card","label":"Tarjeta de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Efectivo"},{"value":"wire_transfer","label":"Transferencia bancaria"},{"value":"other","label":"Otra forma de pago"}]}]},{"value":"is_not","label":"No es","inputs":[{"name":"payment_method","type":"select","options":[{"value":"credit_card","label":"Tarjeta de crédito"},{"value":"debit_card","label":"Tarjeta de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Efectivo"},{"value":"wire_transfer","label":"Transferencia bancaria"},{"value":"other","label":"Otra forma de pago"}]}]},{"value":"not_in","label":"No está en","inputs":[{"name":"payment_method","type":"multiselect","options":[{"value":"credit_card","label":"Tarjeta de crédito"},{"value":"debit_card","label":"Tarjeta de débito"},{"value":"boleto","label":"Boleto"},{"value":"pix","label":"Pix"},{"value":"cash","label":"Efectivo"},{"value":"wire_transfer","label":"Transferencia bancaria"},{"value":"other","label":"Otra forma de pago"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un pedido se crea o se paga con la forma de pago elegida."},"days_since_last_purchase":{"label":"Tiempo desde la última compra","description":"Filtra clientes por el tiempo transcurrido desde su última compra.","operators":[{"value":"greater_than","label":"Mayor que","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Días"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Años"}]}]},{"value":"greater_equal","label":"Mayor o igual a","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Días"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Años"}]}]},{"value":"less_than","label":"Menor que","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Días"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Años"}]}]},{"value":"less_equal","label":"Menor o igual a","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Días"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Años"}]}]},{"value":"equal","label":"Igual a","inputs":[{"name":"value","type":"number"},{"name":"unit","type":"select","options":[{"value":"day","label":"Días"},{"value":"week","label":"Semanas"},{"value":"month","label":"Meses"},{"value":"year","label":"Años"}]}]}],"trigger":false,"condition":true}},"customers":{"birthday_month":{"label":"Mes de cumpleaños","description":"Filtra clientes por su mes de cumpleaños.","operators":[{"value":"is","label":"Es","inputs":[{"name":"month","type":"select","options":[{"value":"january","label":"Enero"},{"value":"february","label":"Febrero"},{"value":"march","label":"Marzo"},{"value":"april","label":"Abril"},{"value":"may","label":"Mayo"},{"value":"june","label":"Junio"},{"value":"july","label":"Julio"},{"value":"august","label":"Agosto"},{"value":"september","label":"Septiembre"},{"value":"october","label":"Octubre"},{"value":"november","label":"Noviembre"},{"value":"december","label":"Diciembre"}]}]},{"value":"in","label":"Está en","inputs":[{"name":"month","type":"multiselect","options":[{"value":"january","label":"Enero"},{"value":"february","label":"Febrero"},{"value":"march","label":"Marzo"},{"value":"april","label":"Abril"},{"value":"may","label":"Mayo"},{"value":"june","label":"Junio"},{"value":"july","label":"Julio"},{"value":"august","label":"Agosto"},{"value":"september","label":"Septiembre"},{"value":"october","label":"Octubre"},{"value":"november","label":"Noviembre"},{"value":"december","label":"Diciembre"}]}]},{"value":"is_not","label":"No es","inputs":[{"name":"month","type":"select","options":[{"value":"january","label":"Enero"},{"value":"february","label":"Febrero"},{"value":"march","label":"Marzo"},{"value":"april","label":"Abril"},{"value":"may","label":"Mayo"},{"value":"june","label":"Junio"},{"value":"july","label":"Julio"},{"value":"august","label":"Agosto"},{"value":"september","label":"Septiembre"},{"value":"october","label":"Octubre"},{"value":"november","label":"Noviembre"},{"value":"december","label":"Diciembre"}]}]},{"value":"not_in","label":"No está en","inputs":[{"name":"month","type":"multiselect","options":[{"value":"january","label":"Enero"},{"value":"february","label":"Febrero"},{"value":"march","label":"Marzo"},{"value":"april","label":"Abril"},{"value":"may","label":"Mayo"},{"value":"june","label":"Junio"},{"value":"july","label":"Julio"},{"value":"august","label":"Agosto"},{"value":"september","label":"Septiembre"},{"value":"october","label":"Octubre"},{"value":"november","label":"Noviembre"},{"value":"december","label":"Diciembre"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa en el mes del cumpleaños: el día, o en cuanto se conoce el cumpleaños (p. ej., informado en el seguimiento del pedido)."},"new_customer":{"label":"Cliente nuevo","description":"Filtra por los clientes nuevos de la tienda.","operators":[{"value":"is","label":"Es","inputs":[{"name":"new_customer","type":"boolean"}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando alguien se registra, se vuelve lead o hace el primer pago. Una vez por cliente."},"customer_created":{"label":"Cliente creado","description":"Se dispara cuando se registra un cliente nuevo (panel, API, captura de lead, conversación).","operators":[{"value":"is","label":"Es","inputs":[]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando se crea un cliente nuevo (panel, API, captura de leads, conversación)."}},"products":{"back_in_stock":{"label":"Producto de vuelta en stock (avísame)","description":"Quien pidió ser avisado cuando un producto volviera a estar en stock.","operators":[{"value":"is","label":"Cualquier producto","inputs":[]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un producto que el cliente pidió en avísame vuelve a estar en stock, junto con el aviso por e-mail del recurso. Usa {{product.name}}, {{product.url}} y {{product.price}} en el mensaje."}},"coupons":{"coupon_used":{"label":"Usó cupón","description":"Filtra clientes que utilizaron cupones.","operators":[{"value":"is","label":"Es","inputs":[{"name":"coupon_used","type":"boolean"}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando un pedido se crea o se paga, si usó (o no) cupón."}},"leads":{"origin":{"label":"Origen del lead","description":"Filtra por el origen de captura del lead.","operators":[{"value":"is","label":"Es","inputs":[{"name":"lead_source","type":"select","options":[{"value":"evaluations","label":"Evaluaciones"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avísame"},{"value":"virtual_try_on","label":"Probador virtual con IA"},{"value":"personal_shopper","label":"Personal shopper del sitio"},{"value":"segmentation_forms","label":"Formulario de suscripción"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Tienda"},{"value":"import","label":"Importación"},{"value":"manual","label":"Registro manual"}]}]},{"value":"in","label":"Está en","inputs":[{"name":"lead_source","type":"multiselect","options":[{"value":"evaluations","label":"Evaluaciones"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avísame"},{"value":"virtual_try_on","label":"Probador virtual con IA"},{"value":"personal_shopper","label":"Personal shopper del sitio"},{"value":"segmentation_forms","label":"Formulario de suscripción"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Tienda"},{"value":"import","label":"Importación"},{"value":"manual","label":"Registro manual"}]}]},{"value":"is_not","label":"No es","inputs":[{"name":"lead_source","type":"select","options":[{"value":"evaluations","label":"Evaluaciones"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avísame"},{"value":"virtual_try_on","label":"Probador virtual con IA"},{"value":"personal_shopper","label":"Personal shopper del sitio"},{"value":"segmentation_forms","label":"Formulario de suscripción"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Tienda"},{"value":"import","label":"Importación"},{"value":"manual","label":"Registro manual"}]}]},{"value":"not_in","label":"No está en","inputs":[{"name":"lead_source","type":"multiselect","options":[{"value":"evaluations","label":"Evaluaciones"},{"value":"lead_captures","label":"Captura de leads"},{"value":"cashbacks","label":"Cashbacks"},{"value":"warnme","label":"Avísame"},{"value":"virtual_try_on","label":"Probador virtual con IA"},{"value":"personal_shopper","label":"Personal shopper del sitio"},{"value":"segmentation_forms","label":"Formulario de suscripción"},{"value":"whatsapp","label":"WhatsApp"},{"value":"instagram","label":"Instagram"},{"value":"creaty","label":"Creaty"},{"value":"platform","label":"Tienda"},{"value":"import","label":"Importación"},{"value":"manual","label":"Registro manual"}]}]}],"trigger":true,"condition":true,"trigger_hint":"Se activa cuando alguien se vuelve lead por el origen elegido: captura de leads, reseña, aviso de stock o cashback."}}}};

/* ---------- Fluxos salvos (o que o editor monta a partir dos modelos prontos, em cada idioma) ---------- */
const FLOWS = {"abandoned-cart":{"pt":{"title":"Carrinho abandonado","description":"Lembrete na hora com o link do carrinho e, no dia seguinte, cupom com contagem regressiva.","settings":{"send_window":{"enabled":false,"days":[1,2,3,4,5,6,7],"start":"09:00","end":"21:00"},"reentry":{"mode":"default"},"exit_on_purchase":false,"approval_expires_hours":48,"approval_on_expire":"skip","utm":true},"nodes":[{"id":"2","type":"component","data":{"type":"trigger","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"abandoned"}},"position":{"x":80,"y":80}},{"id":"3","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Carrinho abandonado - lembrete","id_template":9113,"id_channel":301,"body":"Oi, {{customer_first_name}}! Vi que você deixou alguns itens no carrinho e eles ainda estão separados para você. 🛒\n\nÉ só tocar no botão abaixo para finalizar a compra em poucos cliques. Se ficou alguma dúvida sobre tamanho, frete ou pagamento, responda esta mensagem que a gente te ajuda."},"variables":[]},"position":{"x":80,"y":240}},{"id":"4","type":"component","data":{"type":"delay","key":"day","value":1},"position":{"x":80,"y":400}},{"id":"5","type":"component","data":{"type":"condition","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"abandoned"}},"position":{"x":80,"y":560}},{"id":"6","type":"component","data":{"type":"coupon","values":{"coupon_mode":"new","code_mode":"random","coupon_code":null,"discount_type":"percentage","discount_value":10,"expires_days":2,"expires_at":null}},"position":{"x":80,"y":720}},{"id":"7","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Carrinho abandonado - cupom","id_template":9117,"id_channel":301,"body":"Oi, {{customer_first_name}}! Liberei um cupom de {{value_coupon}} só para você finalizar a compra do seu carrinho. ⏳\n\nEle vale por pouco tempo: copie o código e use no pagamento."},"variables":[{"variable":"value_coupon","value":"6","type":"node"},{"variable":"code_coupon","value":"6","type":"node"},{"variable":"send_offer_expiration","value":"PT24H"}]},"position":{"x":80,"y":880}},{"id":"8","type":"component","data":{"type":"finish","values":{}},"position":{"x":80,"y":1040}},{"id":"9","type":"component","data":{"type":"finish","values":{}},"position":{"x":380,"y":720}}],"edges":[{"id":"2-3","source":"2","target":"3"},{"id":"3-4","source":"3","target":"4"},{"id":"4-5","source":"4","target":"5"},{"id":"5-6","source":"5","target":"6","label":"SIM","data":{"value":true}},{"id":"6-7","source":"6","target":"7"},{"id":"7-8","source":"7","target":"8"},{"id":"5-9","source":"5","target":"9","label":"NÃO","data":{"value":false}}]},"es":{"title":"Carrito abandonado","description":"Recordatorio al instante con el enlace del carrito y, al día siguiente, cupón con cuenta regresiva.","settings":{"send_window":{"enabled":false,"days":[1,2,3,4,5,6,7],"start":"09:00","end":"21:00"},"reentry":{"mode":"default"},"exit_on_purchase":false,"approval_expires_hours":48,"approval_on_expire":"skip","utm":true},"nodes":[{"id":"2","type":"component","data":{"type":"trigger","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"abandoned"}},"position":{"x":80,"y":80}},{"id":"3","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Carrito abandonado - recordatorio","id_template":9113,"id_channel":301,"body":"¡Hola, {{customer_first_name}}! Vi que dejaste algunos productos en el carrito y todavía están reservados para ti. 🛒\n\nSolo toca el botón de abajo para terminar la compra en pocos clics. Si te quedó alguna duda sobre talla, envío o pago, responde este mensaje y te ayudamos."},"variables":[]},"position":{"x":80,"y":240}},{"id":"4","type":"component","data":{"type":"delay","key":"day","value":1},"position":{"x":80,"y":400}},{"id":"5","type":"component","data":{"type":"condition","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"abandoned"}},"position":{"x":80,"y":560}},{"id":"6","type":"component","data":{"type":"coupon","values":{"coupon_mode":"new","code_mode":"random","coupon_code":null,"discount_type":"percentage","discount_value":10,"expires_days":2,"expires_at":null}},"position":{"x":80,"y":720}},{"id":"7","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Carrito abandonado - cupón","id_template":9117,"id_channel":301,"body":"¡Hola, {{customer_first_name}}! Liberé un cupón de {{value_coupon}} solo para que termines la compra de tu carrito. ⏳\n\nVale por poco tiempo: copia el código y úsalo en el pago."},"variables":[{"variable":"value_coupon","value":"6","type":"node"},{"variable":"code_coupon","value":"6","type":"node"},{"variable":"send_offer_expiration","value":"PT24H"}]},"position":{"x":80,"y":880}},{"id":"8","type":"component","data":{"type":"finish","values":{}},"position":{"x":80,"y":1040}},{"id":"9","type":"component","data":{"type":"finish","values":{}},"position":{"x":380,"y":720}}],"edges":[{"id":"2-3","source":"2","target":"3"},{"id":"3-4","source":"3","target":"4"},{"id":"4-5","source":"4","target":"5"},{"id":"5-6","source":"5","target":"6","label":"SIM","data":{"value":true}},{"id":"6-7","source":"6","target":"7"},{"id":"7-8","source":"7","target":"8"},{"id":"5-9","source":"5","target":"9","label":"NÃO","data":{"value":false}}]}},"giftback":{"pt":{"title":"Giftback","description":"Devolve 10% da compra num cupom de 30 dias e lembra antes de vencer.","settings":{"send_window":{"enabled":false,"days":[1,2,3,4,5,6,7],"start":"09:00","end":"21:00"},"reentry":{"mode":"default"},"exit_on_purchase":false,"approval_expires_hours":48,"approval_on_expire":"skip","utm":true},"nodes":[{"id":"2","type":"component","data":{"type":"trigger","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"paid"}},"position":{"x":80,"y":80}},{"id":"3","type":"component","data":{"type":"coupon","values":{"coupon_mode":"new","code_mode":"random","coupon_code":null,"discount_type":"giftback","discount_value":10,"expires_days":30,"expires_at":null}},"position":{"x":80,"y":240}},{"id":"4","type":"component","data":{"type":"delay","key":"day","value":1},"position":{"x":80,"y":400}},{"id":"5","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Giftback","id_template":9125,"id_channel":301,"body":"Oi, {{customer_first_name}}! Como agradecimento pela sua compra, você ganhou {{value_coupon}} de giftback para usar na próxima. 🎁\n\nCopie o código pelo botão abaixo e use no pagamento. Ele vale por 30 dias."},"variables":[{"variable":"value_coupon","value":"3","type":"node"},{"variable":"code_coupon","value":"3","type":"node"}]},"position":{"x":80,"y":560}},{"id":"6","type":"component","data":{"type":"delay","key":"day","value":26},"position":{"x":80,"y":720}},{"id":"7","type":"component","data":{"type":"condition","module":"purchase","module_type":"days_since_last_purchase","operator":"greater_equal","values":{"value":27,"unit":"day"}},"position":{"x":80,"y":880}},{"id":"8","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Giftback - vencendo","id_template":9128,"id_channel":301,"body":"Oi, {{customer_first_name}}! O seu giftback de {{value_coupon}} está quase vencendo. ⏰\n\nAproveite antes que ele expire: copie o código e use no pagamento."},"variables":[{"variable":"value_coupon","value":"3","type":"node"},{"variable":"code_coupon","value":"3","type":"node"},{"variable":"send_offer_expiration","value":"PT72H"}]},"position":{"x":80,"y":1040}},{"id":"9","type":"component","data":{"type":"finish","values":{}},"position":{"x":80,"y":1200}},{"id":"10","type":"component","data":{"type":"finish","values":{}},"position":{"x":380,"y":1040}}],"edges":[{"id":"2-3","source":"2","target":"3"},{"id":"3-4","source":"3","target":"4"},{"id":"4-5","source":"4","target":"5"},{"id":"5-6","source":"5","target":"6"},{"id":"6-7","source":"6","target":"7"},{"id":"7-8","source":"7","target":"8","label":"SIM","data":{"value":true}},{"id":"8-9","source":"8","target":"9"},{"id":"7-10","source":"7","target":"10","label":"NÃO","data":{"value":false}}]},"es":{"title":"Giftback","description":"Devuelve el 10% de la compra en un cupón de 30 días y recuerda antes de vencer.","settings":{"send_window":{"enabled":false,"days":[1,2,3,4,5,6,7],"start":"09:00","end":"21:00"},"reentry":{"mode":"default"},"exit_on_purchase":false,"approval_expires_hours":48,"approval_on_expire":"skip","utm":true},"nodes":[{"id":"2","type":"component","data":{"type":"trigger","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"paid"}},"position":{"x":80,"y":80}},{"id":"3","type":"component","data":{"type":"coupon","values":{"coupon_mode":"new","code_mode":"random","coupon_code":null,"discount_type":"giftback","discount_value":10,"expires_days":30,"expires_at":null}},"position":{"x":80,"y":240}},{"id":"4","type":"component","data":{"type":"delay","key":"day","value":1},"position":{"x":80,"y":400}},{"id":"5","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Giftback","id_template":9125,"id_channel":301,"body":"¡Hola, {{customer_first_name}}! Como agradecimiento por tu compra, ganaste {{value_coupon}} de giftback para usar en la próxima. 🎁\n\nCopia el código con el botón de abajo y úsalo en el pago. Vale por 30 días."},"variables":[{"variable":"value_coupon","value":"3","type":"node"},{"variable":"code_coupon","value":"3","type":"node"}]},"position":{"x":80,"y":560}},{"id":"6","type":"component","data":{"type":"delay","key":"day","value":26},"position":{"x":80,"y":720}},{"id":"7","type":"component","data":{"type":"condition","module":"purchase","module_type":"days_since_last_purchase","operator":"greater_equal","values":{"value":27,"unit":"day"}},"position":{"x":80,"y":880}},{"id":"8","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Giftback - por vencer","id_template":9128,"id_channel":301,"body":"¡Hola, {{customer_first_name}}! Tu giftback de {{value_coupon}} está por vencer. ⏰\n\nAprovéchalo antes de que expire: copia el código y úsalo en el pago."},"variables":[{"variable":"value_coupon","value":"3","type":"node"},{"variable":"code_coupon","value":"3","type":"node"},{"variable":"send_offer_expiration","value":"PT72H"}]},"position":{"x":80,"y":1040}},{"id":"9","type":"component","data":{"type":"finish","values":{}},"position":{"x":80,"y":1200}},{"id":"10","type":"component","data":{"type":"finish","values":{}},"position":{"x":380,"y":1040}}],"edges":[{"id":"2-3","source":"2","target":"3"},{"id":"3-4","source":"3","target":"4"},{"id":"4-5","source":"4","target":"5"},{"id":"5-6","source":"5","target":"6"},{"id":"6-7","source":"6","target":"7"},{"id":"7-8","source":"7","target":"8","label":"SIM","data":{"value":true}},{"id":"8-9","source":"8","target":"9"},{"id":"7-10","source":"7","target":"10","label":"NÃO","data":{"value":false}}]}},"cashback-earned":{"pt":{"title":"Cashback ganho","description":"Avisa quanto de cashback a compra rendeu e até quando vale.","settings":{"send_window":{"enabled":false,"days":[1,2,3,4,5,6,7],"start":"09:00","end":"21:00"},"reentry":{"mode":"default"},"exit_on_purchase":false,"approval_expires_hours":48,"approval_on_expire":"skip","utm":true},"nodes":[{"id":"2","type":"component","data":{"type":"trigger","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"paid"}},"position":{"x":80,"y":80}},{"id":"3","type":"component","data":{"type":"delay","key":"hour","value":1},"position":{"x":80,"y":240}},{"id":"4","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Cashback ganho","id_template":9134,"id_channel":301,"body":"Oi, {{customer_first_name}}! A sua compra rendeu {{order_cashback_value}} de cashback para usar na próxima, válido até {{cashback_expiration}}. 💰\n\nO seu saldo agora é de {{cashback_balance_value}}. É só usar no pagamento da próxima compra."},"variables":[]},"position":{"x":80,"y":400}},{"id":"5","type":"component","data":{"type":"finish","values":{}},"position":{"x":80,"y":560}}],"edges":[{"id":"2-3","source":"2","target":"3"},{"id":"3-4","source":"3","target":"4"},{"id":"4-5","source":"4","target":"5"}]},"es":{"title":"Cashback ganado","description":"Avisa cuánto cashback generó la compra y hasta cuándo vale.","settings":{"send_window":{"enabled":false,"days":[1,2,3,4,5,6,7],"start":"09:00","end":"21:00"},"reentry":{"mode":"default"},"exit_on_purchase":false,"approval_expires_hours":48,"approval_on_expire":"skip","utm":true},"nodes":[{"id":"2","type":"component","data":{"type":"trigger","module":"purchase","module_type":"order_status","operator":"is","values":{"order_status":"paid"}},"position":{"x":80,"y":80}},{"id":"3","type":"component","data":{"type":"delay","key":"hour","value":1},"position":{"x":80,"y":240}},{"id":"4","type":"component","data":{"type":"template","values":{"template":"whatsapp","template_mode":"existing","template_name":"Cashback ganado","id_template":9134,"id_channel":301,"body":"¡Hola, {{customer_first_name}}! Tu compra generó {{order_cashback_value}} de cashback para usar en la próxima, válido hasta el {{cashback_expiration}}. 💰\n\nTu saldo ahora es de {{cashback_balance_value}}. Solo úsalo en el pago de tu próxima compra."},"variables":[]},"position":{"x":80,"y":400}},{"id":"5","type":"component","data":{"type":"finish","values":{}},"position":{"x":80,"y":560}}],"edges":[{"id":"2-3","source":"2","target":"3"},{"id":"3-4","source":"3","target":"4"},{"id":"4-5","source":"4","target":"5"}]}}};
