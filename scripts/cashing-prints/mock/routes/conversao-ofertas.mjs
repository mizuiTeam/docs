// Rotas simuladas da área: conversao-ofertas (Cupons, Frete +, Brindes, Compre junto, Descontos).
// Também é dona dos endpoints que outras áreas usam: a busca de produtos e categorias da loja e a
// busca de cupons (POST /coupons/search).
import { paginate } from '../router.mjs';
import { PRODUCTS, isoDaysAgo, dateDaysAgo, seeded } from '../data.mjs';

// As cores da vitrine da Loja Florescer (rosa e lilás claro)
const STORE = {
  primary_color: '#B5487A',
  secondary_color: '#F8E1EC',
  text_color: '#FFFFFF',
  url: 'https://lojaflorescer.com.br',
  platform: 'nuvemshop',
};

const product = (index) => PRODUCTS[index];
const item = (index) => ({ id: product(index).id, name: product(index).name });
const itemWithImage = (index) => ({ ...item(index), image: product(index).image });

// Categorias da loja: o nome vem como caminho, do mais geral ao mais específico
const CATEGORIES = [
  [801, ['Roupas', 'Vestidos']],
  [802, ['Roupas', 'Blusas e camisas']],
  [803, ['Roupas', 'Calças e shorts']],
  [804, ['Roupas', 'Saias']],
  [805, ['Roupas', 'Tricô e moletom']],
  [806, ['Calçados']],
  [807, ['Bolsas e acessórios']],
  [808, ['Promoções']],
  [809, ['Lançamentos']],
];
const category = (id) => {
  const [, path] = CATEGORIES.find(([key]) => key === id);
  return { id, name: path.at(-1) };
};

/** Lista paginada a partir do corpo de uma busca (POST): `q`, `page` e `limit` vêm no corpo */
function searchPage(items, body, match) {
  const q = String(body?.q ?? '').trim().toLowerCase();
  const filtered = q ? items.filter((entry) => match(entry).toLowerCase().includes(q)) : items;
  const query = new URLSearchParams({ page: String(body?.page ?? 1), limit: String(body?.limit ?? 15) });
  return paginate(filtered, query);
}

/** Lista paginada no envelope da tela: `{ data: { <chave>: [...], module }, meta }` */
function listWith(key, items, query, module) {
  const page = paginate(items, query);
  return { data: { [key]: page.data, module }, meta: page.meta };
}

const notFound = () => ({ __status: 404, body: { error: { message: 'Não encontrado' } } });

/* ---------- Cupons ---------- */

const COUPONS = [
  {
    id: 3101, code: 'BEMVINDO10', trigger: 'simple', type: 'percentage', value: 10, status: true, model: 'first_consumer_purchase',
    observation: '10% OFF na primeira compra', uses: 186, total_revenue: 28450.9, start_at: null, end_at: null, created: 210,
    min_price: null, min_items: null, popup: true,
  },
  {
    id: 3102, code: 'FRETEGRATIS', trigger: 'simple', type: 'shipping', value: 0, status: true, model: 'default',
    observation: 'Frete grátis nas compras acima de R$ 199', uses: 94, total_revenue: 21980.5, start_at: null, end_at: null, created: 180,
    min_price: 199, min_items: null, popup: true,
  },
  {
    id: 3103, code: 'BLACK20', trigger: 'simple', type: 'percentage', value: 20, status: true, model: 'single_purchase',
    observation: 'Black Friday: 20% OFF em toda a loja', uses: 132, total_revenue: 31220.4, start_at: '2026-11-23', end_at: '2026-11-30', created: 12,
    min_price: 150, min_items: null, popup: true,
  },
  {
    id: 3104, code: 'MIMOFLORESCER', trigger: 'simple', type: 'gifts', value: 0, status: true, model: 'single_purchase',
    observation: 'Ganhe um mimo nas compras acima de R$ 250', uses: 18, total_revenue: 5480.7, start_at: null, end_at: null, created: 45,
    min_price: 250, min_items: null, popup: true, gifts: [8, 11],
  },
  {
    id: 3105, code: 'VOLTEI15', trigger: 'recurring', type: 'absolute', value: 15, status: true, model: 'default',
    observation: 'R$ 15 OFF para quem já comprou na loja', uses: 41, total_revenue: 7650.1, start_at: null, end_at: null, created: 95,
    min_price: 120, min_items: null, popup: false,
  },
  {
    id: 3106, code: 'NIVER25', trigger: 'birthday_month', type: 'percentage', value: 25, status: true, model: 'single_purchase',
    observation: '25% OFF no mês do seu aniversário', uses: 23, total_revenue: 4310.2, start_at: null, end_at: null, created: 160,
    min_price: null, min_items: null, popup: false,
  },
  {
    id: 3107, code: 'MAES2027', trigger: 'simple', type: 'percentage', value: 15, status: true, model: 'default',
    observation: 'Dia das Mães: 15% OFF em vestidos', uses: 0, total_revenue: 0, start_at: '2027-05-01', end_at: '2027-05-10', created: 3,
    min_price: null, min_items: null, popup: true, categories: [801],
  },
  {
    id: 3108, code: 'MADRUGA12', trigger: 'dawn', type: 'percentage', value: 12, status: false, model: 'default',
    observation: '12% OFF da 0h às 6h', uses: 9, total_revenue: 1320.4, start_at: null, end_at: null, created: 70,
    min_price: null, min_items: 2, popup: true,
  },
];

const couponLimit = (coupon) => ({
  default: 'Sem limite', first_consumer_purchase: 'Primeira compra', single_purchase: 'Uma vez', limited: 'Limitado',
}[coupon.model]);

const couponRow = (coupon) => ({
  id: coupon.id,
  id_coupon: 880000 + coupon.id,
  code: coupon.code,
  trigger: coupon.trigger,
  type: coupon.type,
  value: coupon.value,
  status: coupon.status,
  limit: couponLimit(coupon),
  model: coupon.model,
  is_private: coupon.popup ? 0 : 1,
  start_at: coupon.start_at,
  end_at: coupon.end_at,
  created_at: isoDaysAgo(coupon.created),
  observation: coupon.observation,
  uses: coupon.uses,
  total_revenue: coupon.total_revenue,
  ...(coupon.gifts ? { count_gifts: coupon.gifts.length } : {}),
});

const threshold = (minPrice, minItems) => {
  if (minPrice && minItems) return 'min_price_items';
  if (minPrice) return 'min_price';
  if (minItems) return 'min_items';
  return 'always';
};

const couponDetail = (coupon) => ({
  id: coupon.id,
  id_coupon: 880000 + coupon.id,
  code: coupon.code,
  trigger: coupon.trigger,
  type: coupon.type,
  value: coupon.value,
  status: coupon.status,
  include_shipping: false,
  combines_with_other_discounts: true,
  rule_threshold: threshold(coupon.min_price, coupon.min_items),
  min_price: coupon.min_price,
  min_items: coupon.min_items,
  model: coupon.model,
  max_uses_per_client: null,
  start_at: coupon.start_at,
  end_at: coupon.end_at,
  apply_to_store: coupon.categories ? 'categories' : 'all',
  products: [],
  categories: (coupon.categories ?? []).map(category),
  gifts: (coupon.gifts ?? []).map(itemWithImage),
  weekly: coupon.trigger === 'weekly' ? ['friday', 'saturday'] : null,
  display_rule: coupon.popup ? ['coupons_popup'] : [],
  observation: coupon.observation,
  created_by_type: 'manual',
  created_at: isoDaysAgo(coupon.created),
});

const COUPONS_MODULE = {
  coupon_list: true,
  coupon_list_button_text: 'Cupons',
  coupon_list_color: STORE.primary_color,
  coupon_list_time: 20,
  coupon_cart: true,
  coupon_list_checkout: true,
  hidden_coupon_history: false,
  coupon_list_position: 'right',
  status: true,
  primary_color: STORE.primary_color,
  secondary_color: STORE.secondary_color,
  text_color: STORE.text_color,
  store: STORE,
};

/* ---------- Frete + ---------- */

const SHIPPING = [
  { id: 4101, name: 'Frete grátis acima de R$ 199', type: 'free', fixed_value: null, min: 199, region: 'all', regions: [], status: true, created: 200 },
  { id: 4102, name: 'Frete R$ 9,90 no Sudeste', type: 'fixed', fixed_value: 9.9, min: 99, region: 'only_region', regions: ['SP', 'RJ', 'MG', 'ES'], status: true, created: 120 },
  { id: 4103, name: 'Frete R$ 5 em Campinas', type: 'fixed', fixed_value: 5, min: null, region: 'only_ceps', regions: [['13000000', '13139999']], status: true, created: 60 },
  { id: 4104, name: 'Frete grátis no Sul acima de R$ 149', type: 'free', fixed_value: null, min: 149, region: 'only_region', regions: ['PR', 'SC', 'RS'], status: false, created: 90 },
  { id: 4105, name: 'Black Friday: frete grátis', type: 'free', fixed_value: null, min: null, region: 'all', regions: [], status: true, created: 14, start_at: '2026-11-23', end_at: '2026-11-30' },
];

const shippingRow = (rule) => ({
  id: rule.id,
  name: rule.name,
  status: rule.status,
  value: rule.min ? rule.min.toFixed(2) : '0.00',
  created_at: isoDaysAgo(rule.created),
  fixed_value: rule.fixed_value,
  region_type: rule.region,
  type: rule.type,
  trigger_type: rule.min ? 'min_price' : 'always',
  start_at: rule.start_at ?? null,
  end_at: rule.end_at ?? null,
  regions: rule.regions.map((region) => (Array.isArray(region)
    ? { id_shipping: rule.id, value: region[0], value2: region[1] }
    : { id_shipping: rule.id, value: region, value2: null })),
});

const shippingDetail = (rule) => ({
  id: rule.id,
  name: rule.name,
  status: rule.status,
  type: rule.type,
  fixed_value: rule.fixed_value,
  rule_threshold: rule.min ? 'min_price' : 'always',
  min_price: rule.min,
  min_items: null,
  customer_uses: 'all',
  max_uses: null,
  acumulable_with: ['gifts', 'coupons', 'promotions'],
  apply_to_store: 'all',
  apply_to_region: rule.region,
  regions: rule.regions.map((region) => (Array.isArray(region)
    ? { start_zipcode: region[0], end_zipcode: region[1] }
    : { prefix: region })),
  products: [],
  categories: [],
  start_at: rule.start_at ?? null,
  end_at: rule.end_at ?? null,
  created_at: isoDaysAgo(rule.created),
});

const SHIPPING_MODULE = {
  shipping_menu: true,
  shipping_cart: true,
  shipping_product: true,
  shipping_menu_position: 'above',
  primary_color: STORE.primary_color,
  secondary_color: STORE.secondary_color,
  text_color: STORE.text_color,
  status: true,
  store: STORE,
};

/* ---------- Brindes ---------- */

const GIFTS = [
  {
    id: 5101, name: 'Necessaire nas compras acima de R$ 299', status: true, threshold: 'min_value', min_value: 299, min_qtd: 0,
    gifts: [[11, 1, null]], pick: 1, auto: true, accumulative: false, created: 150, apply: 'all',
  },
  {
    id: 5102, name: 'Monte seu kit de mimos', status: true, threshold: 'min_value', min_value: 399, min_qtd: 0,
    gifts: [[8, 1, null], [7, 1, null], [11, 1, null]], pick: 2, auto: false, accumulative: false, created: 80, apply: 'all',
  },
  {
    id: 5103, name: 'Caixa surpresa de fim de ano', status: true, threshold: 'min_value', min_value: 249, min_qtd: 0,
    gifts: [[8, 1, 60], [6, 1, 30], [11, 1, 10]], pick: 1, auto: true, accumulative: true, created: 20, apply: 'all',
    start_at: '2026-11-20', end_at: '2027-01-06', limit_total: 300,
  },
  {
    id: 5104, name: 'Body de presente na compra de 3 peças', status: false, threshold: 'min_qtd', min_value: 0, min_qtd: 3,
    gifts: [[8, 1, null]], pick: 1, auto: true, accumulative: false, created: 110, apply: 'categories', categories: [801, 802],
  },
];

const giftLimits = (rule) => ({
  limit_total: rule.limit_total ?? null,
  limit_per_customer: null,
  limit_period_amount: null,
  limit_period_every: null,
  limit_budget: null,
});

const giftRow = (rule) => ({
  ...giftLimits(rule),
  id: rule.id,
  name: rule.name,
  status: rule.status,
  start_at: rule.start_at ?? null,
  end_at: rule.end_at ?? null,
  type: 'product',
  mode_auto: rule.auto,
  mode_accumulative: rule.accumulative,
  min_qtd: rule.min_qtd,
  min_value: rule.min_value.toFixed(2),
  rule_threshold: rule.threshold,
  apply_to_store: rule.apply,
  pick: rule.pick,
  treasure_spots: null,
  gift_count: rule.gifts.length,
  surprise_count: rule.gifts.filter(([, , weight]) => weight).length || null,
  issues: [],
});

const giftDetail = (rule) => ({
  ...giftLimits(rule),
  id: rule.id,
  name: rule.name,
  status: rule.status,
  type: 'product',
  mode_auto: rule.auto,
  mode_accumulative: rule.accumulative,
  rule_threshold: rule.threshold,
  apply_to_store: rule.apply,
  highlight_text: null,
  display_on: 'pdp',
  min_qtd: rule.min_qtd || null,
  min_value: rule.min_value ? rule.min_value.toFixed(2) : null,
  pick: rule.pick,
  required_qty: null,
  start_at: rule.start_at ?? null,
  end_at: rule.end_at ?? null,
  created_at: isoDaysAgo(rule.created),
  gift_products: rule.gifts.map(([index, qty, weight]) => ({
    ...itemWithImage(index), qty, weight, kind: 'product', impact: null, sellable: true, availability: 'available',
  })),
  products: [],
  categories: (rule.categories ?? []).map(category),
  treasure_spots: null,
  issues: [],
});

const GIFTS_MODULE = {
  status: true,
  theme: null,
  ui_theme: 'candy',
  widget_position: 'bottom_left',
  hide_widget: false,
  hide_cart: false,
  win_notice: 'popup',
  value_basis: 'subtotal',
  hero_image: 'icon',
  primary_color: STORE.primary_color,
  secondary_color: '#8E2F5B',
  tertiary_color: STORE.secondary_color,
  text_color: STORE.text_color,
  store: STORE,
};

/* ---------- Compre junto ---------- */

const OFFERS = [
  {
    id: 6101, name: 'Look completo: vestido + sandália', description: 'Complete o look com 10% OFF', trigger: 'product', display_mode: 'grouped',
    source: 'manual', discount: 10, suggestions: [10], apply: 'products', products: [0], status: true, created: 130,
  },
  {
    id: 6102, name: 'Acessórios no carrinho', description: 'Que tal levar junto?', trigger: 'cart', display_mode: 'individual',
    source: 'manual', discount: 0, suggestions: [11, 8, 6], apply: 'all', status: true, created: 90,
  },
  {
    id: 6103, name: 'Sugestões automáticas na página do produto', description: 'Quem comprou também levou', trigger: 'product', display_mode: 'individual',
    source: 'smart', discount: 0, suggestions: [], apply: 'all', status: true, created: 40, max_products: 3,
  },
  {
    id: 6104, name: 'Body com desconto no pagamento', description: 'Aproveite: body com 15% OFF', trigger: 'payment', display_mode: 'individual',
    source: 'manual', discount: 15, suggestions: [8], apply: 'all', status: false, created: 70,
  },
];

const offerRow = (offer) => ({
  id: offer.id,
  name: offer.name,
  trigger: offer.trigger,
  status: offer.status,
  start_at: null,
  end_at: null,
  display_mode: offer.display_mode,
  discount_percent: String(offer.discount),
  offer_products_count: offer.source === 'manual' ? offer.suggestions.length : offer.max_products ?? 3,
});

const offerDetail = (offer) => ({
  id: offer.id,
  status: offer.status,
  name: offer.name,
  description: offer.description,
  trigger: offer.trigger,
  display_mode: offer.display_mode,
  source: offer.source,
  max_auto_discount_percent: offer.source === 'guided' ? 15 : null,
  max_products: offer.max_products ?? 3,
  repeat_main_product: offer.display_mode === 'grouped',
  apply_to_store: offer.apply,
  discount_percent: String(offer.discount),
  start_at: null,
  end_at: null,
  created_at: isoDaysAgo(offer.created),
  suggestions: offer.suggestions.map(item),
  products: (offer.products ?? []).map(item),
  categories: [],
});

const OFFERS_MODULE = {
  product_title: null,
  product_kit_title: null,
  cart_title: null,
  ui_theme: 'modern',
  button_text: 'Adicionar',
  primary_color: STORE.primary_color,
  secondary_color: '#2E7D32',
  text_color: STORE.text_color,
  status: true,
  store: STORE,
};

/* ---------- Descontos ---------- */

const DISCOUNTS = [
  {
    id: 7101, title: 'Leve mais, pague menos', type: 'progressive_discount', status: true, created: 140,
    tiers: [[2, 5, 'percentage'], [3, 10, 'percentage'], [5, 15, 'percentage']], label: 'Leve mais, pague menos',
  },
  {
    id: 7102, title: 'Quanto mais compra, mais ganha', type: 'discount_subtotal', status: true, created: 75,
    tiers: [[200, 20, 'fixed'], [350, 50, 'fixed'], [500, 100, 'fixed']], label: null,
  },
  {
    id: 7103, title: 'Leve 3, pague 2 em blusas', type: 'buy_x_get_y', status: true, created: 30,
    tiers: [[3, 2, 'quantity']], label: 'Leve 3, pague 2', apply: 'categories', categories: [802],
  },
  {
    id: 7104, title: 'Semana do Cliente', type: 'progressive_discount', status: true, created: 5,
    tiers: [[2, 10, 'percentage'], [4, 20, 'percentage']], label: 'Semana do Cliente', start_at: '2027-09-13', end_at: '2027-09-19',
  },
  {
    id: 7105, title: 'Black Friday progressivo', type: 'progressive_discount', status: true, created: 20,
    tiers: [[2, 10, 'percentage'], [3, 20, 'percentage']], label: 'Black Friday', start_at: '2026-11-23', end_at: '2026-11-30',
  },
];

const discountRow = (discount) => ({
  id: discount.id,
  title: discount.title,
  status: discount.status,
  type: discount.type,
  start_at: discount.start_at ?? null,
  end_at: discount.end_at ?? null,
  created_at: isoDaysAgo(discount.created),
  min_price: null,
  min_items: null,
  allow_gifts: true,
  count_gifts: false,
  allow_coupons: discount.type !== 'buy_x_get_y',
  allow_promotions: false,
});

const discountDetail = (discount) => ({
  ...discountRow(discount),
  rule_threshold: 'always',
  restricted_by: 'never',
  apply_to_store: discount.apply ?? 'all',
  apply_to_kits: false,
  repeat: discount.type === 'buy_x_get_y',
  acumulable_with: discount.type === 'buy_x_get_y' ? ['gifts'] : ['gifts', 'coupons'],
  display_rule: discount.type === 'discount_subtotal' ? ['cart'] : ['tag', 'cart', 'product_page'],
  discounts: discount.tiers.map(([quantity, value, type]) => ({ quantity, value, type })),
  products: [],
  categories: (discount.categories ?? []).map(category),
  label: discount.label,
  label_primary: null,
  label_secondary: null,
});

const DISCOUNTS_MODULE = {
  primary_color: STORE.primary_color,
  secondary_color: STORE.text_color,
  text_color: STORE.text_color,
  product_page_position: 'before_buy',
  status: true,
  store: STORE,
};

/* ---------- Métricas de cada ferramenta (GET /stats/conversion/<ferramenta>) ---------- */

/** 30 dias de números que sobem e descem como numa loja de verdade */
function points(seed, base, spread, round = 0) {
  const random = seeded(seed);
  return Array.from({ length: 30 }, (_, index) => {
    const value = base + (random() - 0.4) * spread + index * spread * 0.01;
    return [dateDaysAgo(29 - index), Number(Math.max(0, value).toFixed(round))];
  });
}
const kpi = (key, format, current, previous) => ({ key, format, current, previous });
const lift = (key, format, withValue, without) => ({ key, format, with: withValue, without });
const ranking = (key, columns, rows) => ({ key, columns: Object.entries(columns).map(([column, format]) => ({ key: column, format })), rows });

const TOOL_REPORTS = {
  coupons: () => ({
    kpis: [kpi('revenue', 'money', 38450.9, 31220.4), kpi('orders', 'count', 214, 181), kpi('discount_given', 'money', 4126.3, 3580.1), kpi('return_per_discount', 'ratio', 9.32, 8.72)],
    series: [{ key: 'revenue', format: 'money', points: points(71, 1250, 900, 2) }, { key: 'order_share', format: 'percent', points: points(72, 8.5, 5, 1) }],
    lift: [lift('ticket', 'money', 179.67, 151.2), lift('items_per_order', 'ratio', 2.1, 1.6), lift('new_customer_rate', 'percent', 46.3, 31.8)],
    funnel: [],
    breakdown: { key: 'coupon_types', format: 'money', chart: 'donut', items: [['percentage', 21840.6], ['shipping', 9870.2], ['absolute', 4259.4], ['gifts', 2480.7]].map(([label, value]) => ({ label, value })) },
    rankings: [ranking('top_coupons', { coupon: 'text', uses: 'count', revenue: 'money', discount_given: 'money', ticket: 'money', return_per_discount: 'ratio' }, [
      ['BLACK20', 96, 18240.5, 2310.4], ['BEMVINDO10', 58, 9120.3, 912.0], ['FRETEGRATIS', 37, 7210.8, 588.6], ['VOLTEI15', 14, 2398.6, 210.0], ['MIMOFLORESCER', 9, 1480.7, 105.3],
    ].map(([coupon, uses, revenue, given]) => ({ coupon, uses, revenue, discount_given: given, ticket: Math.round((revenue / uses) * 100) / 100, return_per_discount: Math.round((revenue / given) * 100) / 100 })))],
  }),
  gifts: () => ({
    kpis: [kpi('revenue', 'money', 12640.3, 8810.0), kpi('orders', 'count', 74, 52), kpi('gifts_given', 'count', 81, 55)],
    series: [{ key: 'revenue', format: 'money', points: points(73, 410, 320, 2) }, { key: 'gifts_given', format: 'count', points: points(74, 2.6, 3) }],
    lift: [lift('ticket', 'money', 170.82, 148.9), lift('items_per_order', 'ratio', 2.4, 1.6), lift('repeat_rate', 'percent', 38.5, 27.2)],
    funnel: [],
    breakdown: null,
    rankings: [ranking('top_gift_rules', { rule: 'text', orders: 'count', revenue: 'money', ticket: 'money' }, [
      [GIFTS[0].name, 38, 6980.4], [GIFTS[2].name, 21, 3710.2], [GIFTS[1].name, 15, 1949.7],
    ].map(([rule, orders, revenue]) => ({ rule, orders, revenue, ticket: Math.round((revenue / orders) * 100) / 100 })))],
  }),
  offers: () => ({
    kpis: [kpi('revenue', 'money', 9870.6, 7650.1), kpi('orders', 'count', 61, 49), kpi('items_sold', 'count', 78, 60), kpi('extra_per_order', 'money', 161.81, 156.12)],
    series: [{ key: 'revenue', format: 'money', points: points(75, 320, 260, 2) }, { key: 'orders', format: 'count', points: points(76, 2, 2.4) }],
    lift: [lift('ticket', 'money', 214.37, 152.6), lift('items_per_order', 'ratio', 2.8, 1.5)],
    funnel: [],
    breakdown: null,
    rankings: [
      ranking('top_offers', { offer: 'text', orders: 'count', items_sold: 'count', revenue: 'money' }, [
        [OFFERS[0].name, 27, 27, 5397.3], [OFFERS[1].name, 22, 35, 3108.5], [OFFERS[2].name, 12, 16, 1364.8],
      ].map(([offer, orders, items, revenue]) => ({ offer, orders, items_sold: items, revenue }))),
      ranking('top_products', { product: 'text', units: 'count', revenue: 'money' }, [
        [10, 27, 5397.3], [11, 19, 3038.1], [8, 16, 1118.4], [6, 9, 1349.1],
      ].map(([index, units, revenue]) => ({ product: product(index).name, units, revenue }))),
    ],
  }),
  discounts: () => ({
    kpis: [kpi('revenue', 'money', 18320.7, 14905.2), kpi('orders', 'count', 88, 71), kpi('discount_given', 'money', 2140.5, 1820.9), kpi('items_per_order', 'ratio', 3.1, 2.7)],
    series: [{ key: 'revenue', format: 'money', points: points(77, 600, 420, 2) }, { key: 'orders', format: 'count', points: points(78, 3, 3) }],
    lift: [lift('ticket', 'money', 208.19, 150.4), lift('items_per_order', 'ratio', 3.1, 1.5)],
    funnel: [],
    breakdown: null,
    rankings: [ranking('top_discounts', { discount: 'text', type: 'text', orders: 'count', revenue: 'money', discount_given: 'money' }, [
      [DISCOUNTS[0], 41, 8730.2, 980.4], [DISCOUNTS[1], 26, 6120.9, 760.0], [DISCOUNTS[2], 21, 3469.6, 400.1],
    ].map(([discount, orders, revenue, given]) => ({ discount: discount.title, type: discount.type, orders, revenue, discount_given: given })))],
  }),
};

/* ---------- Textos da loja em espanhol (o painel em espanhol mostra a loja em espanhol) ---------- */

const ES = {
  '10% OFF na primeira compra': '10% OFF en la primera compra',
  'Frete grátis nas compras acima de R$ 199': 'Envío gratis en compras desde R$ 199',
  'Black Friday: 20% OFF em toda a loja': 'Black Friday: 20% OFF en toda la tienda',
  'Ganhe um mimo nas compras acima de R$ 250': 'Gana un regalo en compras desde R$ 250',
  'R$ 15 OFF para quem já comprou na loja': 'R$ 15 OFF para quien ya compró en la tienda',
  '25% OFF no mês do seu aniversário': '25% OFF en el mes de tu cumpleaños',
  'Dia das Mães: 15% OFF em vestidos': 'Día de la Madre: 15% OFF en vestidos',
  '12% OFF da 0h às 6h': '12% OFF de 0 h a 6 h',
  'Frete grátis acima de R$ 199': 'Envío gratis desde R$ 199',
  'Frete R$ 9,90 no Sudeste': 'Envío R$ 9,90 en el Sudeste',
  'Frete R$ 5 em Campinas': 'Envío R$ 5 en Campinas',
  'Frete grátis no Sul acima de R$ 149': 'Envío gratis en el Sur desde R$ 149',
  'Black Friday: frete grátis': 'Black Friday: envío gratis',
  'Necessaire nas compras acima de R$ 299': 'Neceser en compras desde R$ 299',
  'Monte seu kit de mimos': 'Arma tu kit de regalos',
  'Caixa surpresa de fim de ano': 'Caja sorpresa de fin de año',
  'Body de presente na compra de 3 peças': 'Body de regalo en la compra de 3 prendas',
  'Look completo: vestido + sandália': 'Look completo: vestido + sandalia',
  'Complete o look com 10% OFF': 'Completa el look con 10% OFF',
  'Acessórios no carrinho': 'Accesorios en el carrito',
  'Que tal levar junto?': '¿Qué tal llevarlo junto?',
  'Sugestões automáticas na página do produto': 'Sugerencias automáticas en la página del producto',
  'Quem comprou também levou': 'Quien compró también llevó',
  'Body com desconto no pagamento': 'Body con descuento en el pago',
  'Aproveite: body com 15% OFF': 'Aprovecha: body con 15% OFF',
  'Leve mais, pague menos': 'Lleva más, paga menos',
  'Quanto mais compra, mais ganha': 'Cuanto más compras, más ganas',
  'Leve 3, pague 2 em blusas': 'Lleva 3, paga 2 en blusas',
  'Leve 3, pague 2': 'Lleva 3, paga 2',
  'Semana do Cliente': 'Semana del Cliente',
  'Black Friday progressivo': 'Black Friday progresivo',
};

/** Troca, em toda a resposta, os textos da loja pela versão em espanhol */
const localize = (value, locale) => {
  if (locale !== 'es') return value;
  if (typeof value === 'string') return ES[value] ?? value;
  if (Array.isArray(value)) return value.map((entry) => localize(entry, locale));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, localize(entry, locale)]));
  return value;
};

/* ---------- Rotas ---------- */

/** Lista, detalhe e escritas de uma ferramenta de promoção, todas com o mesmo formato */
function promotionRoutes(base, { listKey, detailKey, items, row, detail, module }) {
  const byId = (id) => items.find((entry) => String(entry.id) === id);
  const prefix = base.replace('/', '\\/');
  return [
    ['GET', new RegExp(`^${prefix}$`), ({ query, locale }) => listWith(listKey, localize(items.map(row), locale), query, module)],
    ['GET', new RegExp(`^${prefix}/(\\d+)$`), ({ match, locale }) => {
      const found = byId(match[1]);
      return found ? { [detailKey]: localize(detail(found), locale) } : notFound();
    }],
    ['POST', new RegExp(`^${prefix}/save$`), ({ body }) => ({ [detailKey]: { id: body?.id ?? items[0].id } })],
    ['POST', new RegExp(`^${prefix}/custom$`), () => ({})],
    ['PATCH', new RegExp(`^${prefix}/(\\d+)/toggle$`), () => ({})],
    ['DELETE', new RegExp(`^${prefix}/(\\d+)$`), () => ({})],
  ];
}

export const routes = [
  // Busca de produtos e categorias da loja (seletores de todas as telas)
  ['POST', /^\/products\/search$/, ({ body }) => {
    const page = searchPage(PRODUCTS, body, (entry) => `${entry.name} ${entry.sku}`);
    return { data: { products: page.data.map(({ id, name, image }) => ({ id, name, image })) }, meta: page.meta };
  }],
  ['POST', /^\/products\/categories\/search$/, ({ body }) => {
    const page = searchPage(CATEGORIES, body, ([, path]) => path.join(' '));
    return { data: { categories: page.data.map(([id, name]) => ({ id, name })) }, meta: page.meta };
  }],
  ['POST', /^\/products\/cards$/, ({ body }) => ({
    products: (body?.ids ?? [])
      .map((id) => PRODUCTS.find((entry) => String(entry.id) === String(id)))
      .filter(Boolean)
      .map((entry) => ({ id: String(entry.id), name: entry.name, image: entry.image, price: entry.price, old_price: null, url: entry.url })),
  })],
  // Busca de cupons (os seletores de cupom de outras telas)
  ['POST', /^\/coupons\/search$/, ({ body }) => {
    const page = searchPage(COUPONS.filter((coupon) => coupon.status), body, (coupon) => coupon.code);
    return { data: { coupons: page.data.map(({ id, code, type, value }) => ({ id, code, type, value })) }, meta: page.meta };
  }],
  // Métricas de cada ferramenta desta área
  ['GET', /^\/stats\/conversion\/(coupons|gifts|offers|discounts)$/, ({ match, locale }) => ({ feature: match[1], ...localize(TOOL_REPORTS[match[1]](), locale) })],
  ...promotionRoutes('/coupons', { listKey: 'coupons', detailKey: 'coupon', items: COUPONS, row: couponRow, detail: couponDetail, module: COUPONS_MODULE }),
  ...promotionRoutes('/shipping', { listKey: 'shippings', detailKey: 'shipping', items: SHIPPING, row: shippingRow, detail: shippingDetail, module: SHIPPING_MODULE }),
  ['POST', /^\/gift\/products$/, ({ body }) => ({ product: { id: '5999', name: body?.name ?? 'Brinde', image: null } })],
  ...promotionRoutes('/gift', { listKey: 'gifts', detailKey: 'gift', items: GIFTS, row: giftRow, detail: giftDetail, module: GIFTS_MODULE }),
  ...promotionRoutes('/offers', { listKey: 'offers', detailKey: 'offer', items: OFFERS, row: offerRow, detail: offerDetail, module: OFFERS_MODULE }),
  ...promotionRoutes('/discounts', { listKey: 'discounts', detailKey: 'discount', items: DISCOUNTS, row: discountRow, detail: discountDetail, module: DISCOUNTS_MODULE }),
];
