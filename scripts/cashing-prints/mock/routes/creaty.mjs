// Rotas simuladas da área: creaty (o programa de creators, layer creators do painel, API /creaty/*).
// Tudo inventado: creators com nomes e @ fictícios, pedidos e valores da Loja Florescer.
// As respostas seguem os tipos de cashingfront/layers/creators/app/types (dinheiro em centavos).
import { DEMO, PRODUCTS, isoDaysAgo, dateDaysAgo, seeded } from '../data.mjs';

const es = (locale, pt, esText) => (locale === 'es' ? esText : pt);

/** Página no formato do Creaty: { items, pagination } */
function page(items, query, perPage = 15) {
  const per = Number(query?.get?.('per_page') || perPage);
  const current = Number(query?.get?.('page') || 1);
  return {
    items: items.slice((current - 1) * per, current * per),
    pagination: { page: current, per_page: per, total: items.length, last_page: Math.max(1, Math.ceil(items.length / per)) },
  };
}

const SLUG = 'lojaflorescer';
const COLOR = '#7C3AED';

/** Foto de perfil desenhada aqui (SVG com as iniciais): sem rede e sem rosto de ninguém */
const AVATAR_BG = ['#F4D6CC', '#E8DFF5', '#D9EAD3', '#FCE5CD', '#D0E0E3', '#F9CB9C', '#EAD1DC', '#CFE2F3'];
function avatar(name, index) {
  const initials = name.split(' ').slice(0, 2).map((word) => word[0]).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="${AVATAR_BG[index % AVATAR_BG.length]}"/><text x="80" y="98" font-family="Inter,Arial" font-size="56" font-weight="600" text-anchor="middle" fill="#5b4a6b">${initials}</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/** Capa desenhada (campanhas, desafios, amostras): um degradê com o título */
function cover(title, index, w = 600, h = 800) {
  const pairs = [['#7C3AED', '#F472B6'], ['#F59E0B', '#EF4444'], ['#10B981', '#3B82F6'], ['#EC4899', '#8B5CF6']];
  const [a, b] = pairs[index % pairs.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><text x="${w / 2}" y="${h / 2}" font-family="Inter,Arial" font-size="${Math.round(w / 11)}" font-weight="700" text-anchor="middle" fill="#fff">${title}</text><text x="${w / 2}" y="${h / 2 + w / 8}" font-family="Inter,Arial" font-size="${Math.round(w / 22)}" text-anchor="middle" fill="#fff" opacity="0.85">Loja Florescer</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const TIERS = (locale) => [
  { level: 1, name: es(locale, 'Bronze', 'Bronce') },
  { level: 2, name: es(locale, 'Prata', 'Plata') },
  { level: 3, name: es(locale, 'Ouro', 'Oro') },
];

// [nome, @, nível, origem, situação, nicho, cidade, seguidores IG, seguidores TikTok, pedidos, receita (R$), app, pix]
const PEOPLE = [
  ['Helena Duarte', 'helenaduarte.style', 3, 'instagram', 'active', 'Moda', 'São Paulo', 48200, 12100, 64, 13890.4, true, true],
  ['Sofia Prado', 'sofiaprado', 3, 'invite', 'active', 'Moda', 'Curitiba', 31500, 0, 52, 10420.9, true, true],
  ['Lívia Monteiro', 'liviamonteiro', 2, 'store_site', 'active', 'Lifestyle', 'Belo Horizonte', 18900, 22400, 37, 7215.3, true, true],
  ['Clara Nogueira', 'claranogueira', 2, 'referral', 'active', 'Moda', 'Rio de Janeiro', 12400, 0, 29, 5480.0, true, true],
  ['Manuela Castro', 'manucastro', 2, 'tiktok', 'active', 'Beleza', 'Porto Alegre', 6200, 41800, 24, 4390.7, true, false],
  ['Valentina Reis', 'valentinareis', 1, 'creaty', 'active', 'Moda', 'Salvador', 9800, 0, 15, 2610.5, true, true],
  ['Alice Fontes', 'alicefontes', 1, 'whatsapp', 'active', 'Maternidade', 'Recife', 4300, 0, 11, 1980.2, true, true],
  ['Laura Bastos', 'laurabastos', 1, 'import', 'active', 'Moda', 'Campinas', 2900, 1500, 7, 1150.6, false, true],
  ['Isadora Lins', 'isadoralins', 1, 'qr', 'active', 'Lifestyle', 'Goiânia', 3600, 0, 4, 690.3, true, true],
  ['Antônia Freitas', 'antoniafreitas', 1, 'manual', 'active', 'Moda', 'Fortaleza', 1800, 0, 0, 0, true, false],
  ['Cecília Prates', 'ceciliaprates', 1, 'instagram', 'pending', 'Moda', 'São Paulo', 15700, 3200, 0, 0, true, false],
  ['Marina Lopes', 'marinalopes.ofc', 1, 'creaty', 'pending', 'Beleza', 'Curitiba', 8400, 12600, 0, 0, true, false],
  ['Yasmin Torres', 'yasmintorres', 1, 'store_site', 'pending', 'Fitness', 'Rio de Janeiro', 2100, 0, 0, 0, true, false],
  ['Bianca Rangel', 'biancarangel', 1, 'invite', 'invited', 'Moda', 'São Paulo', 22000, 0, 0, 0, true, false],
  ['Lorena Pacheco', 'lorenapacheco', 1, 'invite', 'invited', 'Lifestyle', 'Belo Horizonte', 5300, 0, 0, 0, true, false],
  ['Teresa Galvão', 'teresagalvao', 1, 'instagram', 'paused', 'Moda', 'Recife', 3900, 0, 3, 480.0, true, true],
];

const ANSWERS = (locale) => [
  { question: es(locale, 'Em quais redes você mais posta?', '¿En qué redes publicas más?'), answer: es(locale, 'Instagram, principalmente Reels e stories', 'Instagram, sobre todo Reels e historias') },
  { question: es(locale, 'Você já comprou na Loja Florescer?', '¿Ya compraste en Loja Florescer?'), answer: es(locale, 'Sim, tenho três vestidos da loja', 'Sí, tengo tres vestidos de la tienda') },
];

function affiliates(locale) {
  const tiers = TIERS(locale);
  return PEOPLE.map(([name, username, level, origin, status, niche, city, ig, tt, orders, revenue, app, pix], index) => {
    const socials = [{ platform: 'instagram', handle: username, followers: ig }];
    if (tt) socials.push({ platform: 'tiktok', handle: username, followers: tt });
    const revenueCents = Math.round(revenue * 100);
    return {
      id: String(4101 + index),
      name,
      username,
      avatar: avatar(name, index),
      tier: tiers[level - 1],
      origin,
      status,
      app_access: app,
      niche: es(locale, niche, { Moda: 'Moda', Lifestyle: 'Estilo de vida', Beleza: 'Belleza', Maternidade: 'Maternidad', Fitness: 'Fitness' }[niche]),
      city,
      socials,
      followers: ig + tt,
      stats: { orders, revenue_cents: revenueCents, commission_cents: Math.round(revenueCents * (0.06 + level * 0.02)) },
      joined_at: ['active', 'paused'].includes(status) ? isoDaysAgo(20 + index * 9) : null,
      requested_at: status === 'pending' ? isoDaysAgo(index - 9, 3) : null,
      invited_at: status === 'invited' ? isoDaysAgo(index - 11) : null,
      has_pix_key: pix,
      answers: status === 'pending' ? ANSWERS(locale) : [],
      delivery_rate: status === 'pending' ? null : 0.8 + (index % 3) * 0.1,
      tags: index < 2 ? [es(locale, 'Embaixadora', 'Embajadora')] : index === 4 ? ['TikTok'] : [],
      deal: null,
      special: false,
    };
  });
}

/** O cupom principal da creator: o começo do @ e FLOR no fim, como manda a política da loja */
const couponCode = (row) => `${row.username.split('.')[0].toUpperCase().slice(0, 10)}FLOR`;

const summary = (row) => ({
  id: row.id, name: row.name, username: row.username, avatar: row.avatar, tier: row.tier,
  origin: row.origin, status: row.status, app_access: row.app_access,
});

const active = (locale) => affiliates(locale).filter((row) => row.status === 'active');

function affiliateDetail(locale, id) {
  const rows = affiliates(locale);
  const row = rows.find((item) => item.id === id) ?? rows[0];
  const tiers = TIERS(locale);
  return {
    ...row,
    email: `${row.username.replace(/\./g, '')}@exemplo.com`,
    phone: '5511900001234',
    origin_campaign: null,
    referred_by: row.origin === 'referral' ? summary(rows[0]) : null,
    override: null,
    tier_locked_until: null,
    coupon: couponCode(row),
    notes: '',
    balance_cents: Math.round(row.stats.commission_cents * 0.4),
    pix_key_hint: row.has_pix_key ? '***.456.789-**' : null,
    pix_key: row.has_pix_key ? '12345678900' : null,
    standing: {
      orders: row.stats.orders,
      revenue_cents: row.stats.revenue_cents,
      next: row.tier.level < 3 ? { ...tiers[row.tier.level], needed: row.tier.level === 1 ? 20 - row.stats.orders : 50 - row.stats.orders } : null,
    },
    reject_reason: null,
    birthday: '1996-03-14',
    terms_accepted_at: row.joined_at,
    profile_editable: false,
  };
}

const sales = (locale) => {
  const random = seeded(23);
  const people = active(locale).slice(0, 9);
  const statuses = ['pending', 'pending', 'pending', 'approved', 'approved', 'paid', 'pending', 'canceled', 'approved', 'pending', 'paid', 'approved'];
  const channels = ['story', 'bio', 'post', 'tiktok', 'whatsapp', null];
  return Array.from({ length: 24 }, (_, index) => {
    const person = people[index % people.length];
    const product = PRODUCTS[index % PRODUCTS.length];
    const items = 1 + Math.floor(random() * 2);
    const orderCents = Math.round(product.price * 100 * items + (items > 1 ? 0 : 0));
    const base = Math.round(orderCents * 0.9);
    const percent = 6 + person.tier.level * 2;
    const status = statuses[index % statuses.length];
    const source = index % 3 === 0 ? 'link' : 'coupon';
    return {
      id: String(28431 - index * 7),
      created_at: isoDaysAgo(Math.floor(index / 2), index * 2),
      affiliate: summary(person),
      product: product.name,
      image: product.image,
      items,
      order_cents: orderCents,
      base_cents: base,
      commission_cents: Math.round((base * percent) / 100),
      fixed_cents: 0,
      status,
      source,
      channel: source === 'link' ? channels[index % 5] : null,
      coupon_code: source === 'coupon' ? couponCode(person) : null,
      approves_at: status === 'pending' ? isoDaysAgo(Math.floor(index / 2) - 15) : null,
      payout_batch_id: status === 'paid' ? 'b-1002' : null,
      _percent: percent,
      _product: product,
    };
  });
};
const cleanSale = ({ _percent, _product, ...sale }) => sale;

function saleDetail(locale, id) {
  const list = sales(locale);
  const sale = list.find((item) => item.id === id) ?? list[0];
  const timeline = [{ status: 'pending', at: sale.created_at }];
  if (['approved', 'paid'].includes(sale.status)) timeline.push({ status: 'approved', at: isoDaysAgo(1) });
  if (sale.status === 'paid') timeline.push({ status: 'paid', at: isoDaysAgo(0, 2) });
  if (sale.status === 'canceled') timeline.push({ status: 'canceled', at: isoDaysAgo(0, 5) });
  return {
    ...cleanSale(sale),
    lines: [{
      product: { id: String(sale._product.id), name: sale._product.name, image: sale._product.image, price_cents: Math.round(sale._product.price * 100) },
      quantity: sale.items,
      unit_cents: Math.round(sale._product.price * 100),
      total_cents: sale.order_cents,
      source: 'tier',
      percent: sale._percent,
      unit_fixed_cents: null,
      boost_percent: null,
      campaign: null,
      commission_cents: sale.commission_cents,
    }],
    attribution: sale.source === 'coupon'
      ? es(locale, `O comprador usou o cupom ${sale.coupon_code}.`, `El comprador usó el cupón ${sale.coupon_code}.`)
      : es(locale, 'O comprador clicou no link da creator 2 dias antes da compra.', 'El comprador hizo clic en el enlace de la creadora 2 días antes de la compra.'),
    timeline,
    cancel_reason: null,
    buyer_state: 'SP',
  };
}

const setup = (done = 3) => ({
  steps: ['brand', 'commission', 'share', 'affiliates', 'campaign', 'payouts'].map((key, index) => ({ key, done: index < done })),
  dismissed: false,
});

const couponPolicy = () => ({
  customizable: true, prefix: null, suffix: 'FLOR', min_length: 6, max_length: 14, review: 'manual',
  change_cooldown_days: 30, grace_days: 15, max_creator_coupons: 2,
});

function settings(locale) {
  return {
    id: 'store-florescer',
    created_at: isoDaysAgo(95),
    profile: {
      name: DEMO.storeName, slug: SLUG, website: 'lojaflorescer.com.br', category: es(locale, 'Moda feminina', 'Moda femenina'),
      bio: es(locale, 'Moda feminina leve, feita para o dia a dia.', 'Moda femenina ligera, hecha para el día a día.'),
      instagram: 'lojaflorescer', tiktok: 'lojaflorescer', hashtags: ['florescernaloja', 'lookflorescer'], platform: 'mizui',
    },
    theme: { logo: null, favicon: null, cover: null, color_primary: COLOR, color_secondary: '#F5F3FF', color_text: '#FFFFFF' },
    rules: {
      approval: 'manual', auto_approve: { min_followers: null, require_instagram: false }, cookie_days: 30, return_days: 15,
      default_discount_cycles: 0, self_purchase: false, allow_storefront: true, fixed_min_order_cents: 0, terms_url: null, terms: null,
      referral: { enabled: true, bonus_cents: 3000 },
    },
    signup: {
      fields: { instagram: 'required', tiktok: 'optional', whatsapp: 'optional', city: 'off' },
      questions: [ANSWERS(locale)[0].question, ANSWERS(locale)[1].question],
      welcome: es(locale, 'Que bom ter você com a gente! Seu cupom já está pronto no app.', '¡Qué bueno tenerte con nosotros! Tu cupón ya está listo en la app.'),
    },
    new_requests: 'open',
    payouts: { frequency: 'monthly', day: 10, minimum_cents: 5000, method: 'bank_file' },
    coupon_policy: couponPolicy(),
    setup: setup(),
    capabilities: { coupons: true, subscription: false, own_system: false },
  };
}

function overview(locale) {
  const list = sales(locale);
  const random = seeded(5);
  const rows = active(locale);
  return {
    period: '30d',
    totals: { revenue_cents: 4783250, orders: 243, commission_cents: 478325, selling: 9, clicks: 6120 },
    previous: { revenue_cents: 3912040, orders: 201, commission_cents: 391204, selling: 7, clicks: 5230 },
    series: Array.from({ length: 30 }, (_, index) => {
      const revenue = Math.round((110000 + random() * 120000 + index * 2500));
      return { date: dateDaysAgo(29 - index), revenue_cents: revenue, orders: Math.round(revenue / 19700), commission_cents: Math.round(revenue / 10) };
    }),
    inbox: [
      { kind: 'requests', count: 3, amount_cents: null, due_at: null },
      { kind: 'samples', count: 2, amount_cents: null, due_at: null },
      { kind: 'coupons', count: 1, amount_cents: null, due_at: null },
      { kind: 'payout', count: 6, amount_cents: 262937, due_at: isoDaysAgo(-20) },
    ],
    top_affiliates: rows.slice(0, 5).map((row, index) => ({
      position: index + 1, previous_position: [2, 1, 3, 5, 4][index], affiliate: summary(row), deal: null, special: false,
      value: row.stats.revenue_cents, orders: row.stats.orders, revenue_cents: row.stats.revenue_cents,
    })),
    recent_sales: list.slice(0, 6).map(cleanSale),
    live: { campaigns: [campaigns(locale)[0]], challenges: [challenges(locale)[0]] },
    setup: setup(),
  };
}

const product = (item) => ({ id: String(item.id), name: item.name, image: item.image, price_cents: Math.round(item.price * 100) });

function campaigns(locale) {
  const rows = [
    [es(locale, 'Coleção Verão', 'Colección Verano'), 'active', 'open', -12, 18, 32, 41, 1289040],
    [es(locale, 'Dia das Mães', 'Día de la Madre'), 'scheduled', 'tier', 25, 40, 0, 0, 0],
    [es(locale, 'Black Friday', 'Black Friday'), 'draft', 'invite', 7, 10, 0, 0, 0],
    [es(locale, 'Inverno Aconchego', 'Invierno Acogedor'), 'ended', 'open', -120, -60, 27, 88, 2140300],
  ];
  return rows.map(([title, state, access, start, end, enrolled, orders, revenue], index) => ({
    id: 301 + index,
    title,
    description: es(locale, 'Mostre os looks da coleção nos stories, marcando a loja.', 'Muestra los looks de la colección en historias, etiquetando a la tienda.'),
    cover: cover(title, index),
    starts_at: isoDaysAgo(-start),
    ends_at: isoDaysAgo(-end),
    state,
    access,
    required_tier: access === 'tier' ? TIERS(locale)[1] : null,
    bonuses: PRODUCTS.slice(0, 3).map((item) => ({ product: product(item), commission: { percent: 15, fixed_cents: null } })),
    deliverables: [
      { kind: 'story', quantity: 3, requirements: { mention: true, hashtags: ['verao'], disclosure: true, link: true } },
      { kind: 'reel', quantity: 1, requirements: { mention: true, hashtags: [], disclosure: true, link: false } },
    ],
    hashtag: 'verao',
    coupon: index === 0 ? { prefix: 'VERAO', discount: '10% OFF' } : null,
    stats: {
      enrolled, invited: access === 'invite' ? 12 : 0, orders, revenue_cents: revenue, commission_cents: Math.round(revenue * 0.12),
      deliverables_done: Math.round(enrolled * 2.6), deliverables_total: enrolled * 4, publications: Math.round(enrolled * 2.2),
    },
  }));
}

function challenges(locale) {
  const people = active(locale);
  const rows = [
    ['ch-1', es(locale, 'Top 3 de novembro', 'Top 3 de noviembre'), 'ranking', 'sales', null, -5, 10, 'active'],
    ['ch-2', es(locale, 'Meta: 10 stories', 'Meta: 10 historias'), 'goal', 'stories', 10, -3, 11, 'active'],
    ['ch-3', es(locale, '4 semanas postando', '4 semanas publicando'), 'streak', 'mentions', 4, 3, 31, 'upcoming'],
    ['ch-4', es(locale, 'Ranking de outubro', 'Ranking de octubre'), 'ranking', 'points', null, -50, -20, 'ended'],
  ];
  return rows.map(([id, title, type, metric, goal, start, end, status], index) => ({
    id, title,
    description: es(locale, 'As creators que mais venderem no mês ganham prêmios.', 'Las creadoras que más vendan en el mes ganan premios.'),
    cover: cover(title, index + 1),
    type, metric, goal,
    starts_at: isoDaysAgo(-start), ends_at: isoDaysAgo(-end), status,
    audience: { type: 'all', tier: null, tiers: [] },
    rewards: type === 'ranking'
      ? [{ from: 1, to: 1, prizes: [{ type: 'cash', amount_cents: 30000 }] }, { from: 2, to: 3, prizes: [{ type: 'rate_boost', points: 5, days: 30 }] }]
      : [{ from: 1, to: 1, prizes: [{ type: 'badge', name: es(locale, 'Criadora do mês', 'Creadora del mes') }] }],
    rules: [es(locale, 'Vendas canceladas saem da conta.', 'Las ventas canceladas no cuentan.')],
    stats: { participants: status === 'upcoming' ? 0 : 9, completed: status === 'ended' ? 3 : 2, leader: status === 'upcoming' ? null : { affiliate: summary(people[0]), value: 18 } },
    prizes_delivered: false,
  }));
}

function payoutBalances(locale) {
  return active(locale).slice(0, 9).map((row, index) => {
    const commission = Math.round(row.stats.commission_cents * 0.45);
    const prize = index === 0 ? 30000 : index === 3 ? 3000 : 0;
    const fee = index === 1 ? 25000 : 0;
    const total = commission + prize + fee;
    return {
      affiliate: summary(row),
      email: `${row.username.replace(/\./g, '')}@exemplo.com`,
      commission_cents: commission, fee_cents: fee, prize_cents: prize, monthly_cents: 0, total_cents: total,
      orders: Math.max(1, Math.round(row.stats.orders * 0.4)),
      pix_key_hint: row.has_pix_key ? '***.456.789-**' : null,
      below_minimum: total < 5000,
      next_monthly: null,
    };
  });
}

function payoutSummary(locale, query) {
  const balances = payoutBalances(locale);
  const payable = balances.filter((row) => row.pix_key_hint && !row.below_minimum);
  const sum = (list) => list.reduce((total, row) => total + row.total_cents, 0);
  const noPix = balances.filter((row) => !row.pix_key_hint);
  const below = balances.filter((row) => row.pix_key_hint && row.below_minimum);
  return {
    range: { from: dateDaysAgo(40), to: dateDaysAgo(-9) },
    schedule: settings(locale).payouts,
    methods: ['bank_file', 'manual'],
    pix_offered: false,
    pix_minimum_cents: null,
    next_payment_at: isoDaysAgo(-20),
    totals: {
      to_pay_cents: sum(payable), affiliates: payable.length, pending_cents: 214380, pending_until: isoDaysAgo(-15),
      paid_year_cents: 2894310, batches_year: 10,
    },
    balances: {
      ...page(balances, query),
      available: balances.length,
      counts: {
        pix: { no_pix: noPix.length, below_minimum: below.length, above_minimum: payable.length },
        kind: { commission: balances.length, monthly: 0, fee: 1, prize: 2 },
      },
      filtered: { kind_cents: sum(balances), upcoming: { count: 0, fee_cents: 0, due_on: null, without_key: 0 } },
      pay_all: {
        faces: payable.slice(0, 4).map((row) => row.affiliate), count: payable.length, total_cents: sum(payable),
        commission_cents: payable.reduce((t, r) => t + r.commission_cents, 0), monthly_cents: 0,
        fee_cents: payable.reduce((t, r) => t + r.fee_cents, 0), prize_cents: payable.reduce((t, r) => t + r.prize_cents, 0),
        below_pix_minimum: 0,
        left_out: { count: noPix.length + below.length, total_cents: sum(noPix) + sum(below), no_pix: noPix.length, below_minimum: below.length },
      },
    },
  };
}

function payAll(locale) {
  const summaryData = payoutSummary(locale).balances.pay_all;
  const balances = payoutBalances(locale);
  const payable = balances.filter((row) => row.pix_key_hint && !row.below_minimum);
  return {
    ...summaryData,
    affiliate_ids: payable.map((row) => row.affiliate.id),
    left_out: { ...summaryData.left_out, no_pix_ids: balances.filter((row) => !row.pix_key_hint).map((row) => row.affiliate.id) },
  };
}

function batches(locale) {
  const rows = [['b-1002', 10, 'bank_file', 'paid', 2481030, 8], ['b-1001', 40, 'bank_file', 'paid', 1904520, 7], ['b-1000', 71, 'manual', 'paid', 508760, 3]];
  return rows.map(([id, days, method, status, total, count]) => ({
    id, created_at: isoDaysAgo(days), range: { from: dateDaysAgo(days + 31), to: dateDaysAgo(days + 1) }, method, status,
    total_cents: total, count, failed: 0, notify: true, charge: null, created_by: DEMO.ownerName,
  }));
}

function program(locale) {
  const tiers = TIERS(locale);
  const counts = [6, 3, 2];
  return {
    tiers: tiers.map((tier, index) => ({
      ...tier,
      id: `rule-${tier.level}`,
      commission: { percent: [8, 10, 12][index], fixed_cents: null },
      requirement: [null, 20, 50][index],
      perks: index === 2 ? [es(locale, 'Amostras da coleção nova', 'Muestras de la colección nueva')] : [],
      coupon_discount: ['10% OFF', '10% OFF', '15% OFF'][index],
      is_public: true,
      monthly_fee_cents: null,
      commission_flow: 'sale',
      recurring_cycles: null,
      tags: [],
      affiliates: counts[index],
    })),
    deals: [{
      id: 'deal-1', name: es(locale, 'Embaixadoras', 'Embajadoras'), commission: { percent: 15, fixed_cents: null }, monthly_fee_cents: 50000,
      commission_flow: 'sale', recurring_cycles: null, coupon_discount: '15% OFF', tags: [], affiliates: 0, legacy: false,
    }],
    auto: true,
    metric: 'orders',
    window_days: 90,
    fixed_min_order_cents: 0,
    product_rules: [{ product: product(PRODUCTS[4]), commission: { percent: 15, fixed_cents: null } }],
    overrides_count: 1,
  };
}

function coupons(locale) {
  return active(locale).map((row, index) => ({
    id: `cp-${row.id}`,
    code: couponCode(row),
    affiliate: summary(row),
    label: es(locale, 'Cupom principal', 'Cupón principal'),
    discount: row.tier.level === 3 ? '15% OFF' : '10% OFF',
    origin: 'brand',
    primary: true,
    campaign: null,
    uses: Math.round(row.stats.orders * 0.7),
    revenue_cents: Math.round(row.stats.revenue_cents * 0.7),
    status: index === 9 ? 'grace' : 'active',
  }));
}

function sampleOffers(locale) {
  return [
    ['so-1', es(locale, 'Vestido da Coleção Verão', 'Vestido de la Colección Verano'), [PRODUCTS[0]], 12, true, 18, 11],
    ['so-2', es(locale, 'Kit Linho', 'Kit Lino'), [PRODUCTS[1], PRODUCTS[2]], 4, true, 7, 5],
  ].map(([id, title, items, stock, activeOffer, requests, fulfilled], index) => ({
    id, title, description: es(locale, 'Receba a peça e mostre como você usa.', 'Recibe la prenda y muestra cómo la usas.'),
    products: items.map(product), value_cents: items.reduce((t, item) => t + Math.round(item.price * 100), 0), stock,
    eligibility: { min_tier: index ? TIERS(locale)[1] : null, min_followers: 2000 }, limit: { count: 1, window_days: 60 },
    deliverables: [{ kind: 'reel', quantity: 1, requirements: { mention: true, hashtags: [], disclosure: true, link: false } }],
    content_window_days: 15, approval: 'manual', auto_approve_from_tier: 3, auto_approve_reliable: true, active: activeOffer,
    stats: { requests, fulfilled },
  }));
}

function sampleRequests(locale) {
  const people = affiliates(locale);
  const offers = sampleOffers(locale);
  const rows = [[5, 'requested', 0], [6, 'requested', 1], [2, 'approved', 0], [1, 'shipped', 0], [3, 'delivered', 1], [0, 'fulfilled', 0]];
  return rows.map(([who, status, offer], index) => ({
    id: `sr-${index + 1}`, offer: { id: offers[offer].id, title: offers[offer].title }, origin: 'request',
    affiliate: summary(people[who]), followers: people[who].followers, delivery_rate: 0.9,
    products: offers[offer].products, value_cents: offers[offer].value_cents, status, requested_at: isoDaysAgo(index + 1),
    address: null, tracking: status === 'shipped' ? { carrier: 'Correios', code: 'QB123456789BR' } : null,
    timeline: [{ status: 'requested', at: isoDaysAgo(index + 1) }], content_due_at: null,
    deliverables: [{ kind: 'reel', quantity: 1, fulfilled: status === 'fulfilled' ? 1 : 0 }], decline_reason: null,
  }));
}

const STAGE_OF = { requested: 'new', approved: 'approved', shipped: 'shipped', delivered: 'delivered', fulfilled: 'done' };

function ranking(locale, query) {
  const rows = active(locale).filter((row) => row.stats.orders).map((row, index) => ({
    position: index + 1, previous_position: [2, 1, 3, 5, 4, 6, 8, 7, 9][index] ?? null, affiliate: summary(row), deal: null, special: false,
    value: row.stats.revenue_cents, orders: row.stats.orders, revenue_cents: row.stats.revenue_cents,
  }));
  return { ...page(rows, query), metric: query?.get?.('metric') || 'revenue', period: '30d', podium: rows.slice(0, 3) };
}

function communities(locale) {
  return [
    ['cm-1', 'whatsapp', es(locale, 'Creators Florescer', 'Creadoras Florescer'), 'all', 38, 4],
    ['cm-2', 'telegram', es(locale, 'Clube Ouro', 'Club Oro'), 'tier', 6, 1],
  ].map(([id, platform, name, type, members, week]) => ({
    id, platform, name, description: es(locale, 'Novidades da coleção, dicas de conteúdo e bastidores.', 'Novedades de la colección, consejos de contenido y bastidores.'),
    audience: { type, tier: type === 'tier' ? TIERS(locale)[2] : null, campaign: null }, members, url: null, requests_week: week, created_at: isoDaysAgo(60),
  }));
}

function mentions(locale) {
  const people = active(locale);
  const kinds = ['reel', 'story', 'post', 'story', 'video', 'carousel', 'story', 'reel'];
  return kinds.map((kind, index) => {
    const person = people[index % 6];
    return {
      id: `mt-${index + 1}`,
      affiliate: summary(person),
      author: { handle: person.username, member: 'program' },
      platform: kind === 'video' ? 'tiktok' : 'instagram',
      kind,
      permalink: 'https://example.com/post',
      thumbnail: cover(es(locale, 'Look do dia', 'Look del día'), index, 400, 500),
      media: { url: cover(es(locale, 'Look do dia', 'Look del día'), index, 400, 500), type: 'image' },
      via: kind === 'story' ? 'brand_story_mentions' : 'creator_feed',
      caption: es(locale, 'Meu vestido favorito da @lojaflorescer #publi', 'Mi vestido favorito de @lojaflorescer #publi'),
      posted_at: isoDaysAgo(index, 3),
      metrics: { reach: 3200 + index * 870, views: 5400 + index * 1200, likes: 310 + index * 40, comments: 22 + index, shares: 9 + index },
      insights: index % 2 === 0,
      disclosure: index === 3 ? 'missing' : 'ok',
      status: 'valid',
      counts: { deliverables: index < 2 ? [es(locale, 'Coleção Verão', 'Colección Verano')] : [], points: kind === 'story' ? 5 : 20 },
      usage: index === 0 ? 'licensed' : null,
      campaign: index < 2 ? { id: 301, title: es(locale, 'Coleção Verão', 'Colección Verano') } : null,
      note: null,
      deleted_at: null,
    };
  });
}

function share(locale) {
  return {
    path: `/${SLUG}`,
    visits30d: 1840,
    signups30d: 46,
    links_summary: { revenue_cents: 812340, signups_by_origin: { instagram: 21, store_site: 12, whatsapp: 8, tiktok: 5 } },
    referral: { enabled: true, bonus_cents: 3000 },
  };
}

function originLinks(locale) {
  return [
    ['ol-1', 'instagram', es(locale, 'Bio do Instagram', 'Bio de Instagram'), 920, 21, 17, 412300],
    ['ol-2', 'store_site', es(locale, 'Banner do site', 'Banner del sitio'), 610, 12, 10, 260100],
    ['ol-3', 'whatsapp', es(locale, 'Live de novembro', 'Live de noviembre'), 310, 8, 6, 139940],
  ].map(([id, origin, campaign, visits, signups, approved, revenue]) => ({
    id, origin, campaign, path: `/${SLUG}?ref=${origin}&utm_medium=${origin}`, visits, signups, approved, revenue_cents: revenue, created_at: isoDaysAgo(30),
  }));
}

function pointsSettings(locale) {
  const actions = [['sale', 10, null], ['first_sale', 50, null], ['mention_post', 20, 2], ['mention_video', 25, 2], ['mention_story', 5, 5], ['comment', 1, 5], ['deliverable', 30, null], ['hashtag', 5, null], ['streak', 15, null], ['tier_up', 100, null]];
  return {
    rules: actions.map(([action, points, limit]) => ({ action, points, daily_limit: limit })),
    season: 'monthly',
    leagues: true,
    current: {
      label: es(locale, 'Novembro', 'Noviembre'), starts_at: isoDaysAgo(19), ends_at: isoDaysAgo(-10),
      top: active(locale).slice(0, 5).map((row, index) => ({ affiliate: summary(row), points: 860 - index * 120 })),
    },
  };
}

const badges = () => ({ requests: 3, samples: 2, coupons: 1, partnerships: 1, payout_due_in_days: 20 });

function onboarding(configured = true) {
  return {
    configured,
    store: {
      website: 'lojaflorescer.com.br', name: DEMO.storeName, slug: SLUG, logo: null,
      color_primary: COLOR, color_secondary: '#F5F3FF', color_text: '#FFFFFF', category: 'Moda feminina', platform: 'mizui',
    },
  };
}

const tags = (locale) => [
  { id: 1, name: es(locale, 'Embaixadora', 'Embajadora'), color: '#7C3AED', affiliates: 2 },
  { id: 2, name: 'TikTok', color: '#0EA5E9', affiliates: 1 },
  { id: 3, name: es(locale, 'Cliente fiel', 'Cliente fiel'), color: '#10B981', affiliates: 4 },
];

function affiliatesPage(locale, query) {
  const all = affiliates(locale);
  const status = query.get('status') || query.get('tab');
  const list = status && status !== 'all' ? all.filter((row) => row.status === status) : all.filter((row) => row.status !== 'rejected');
  const count = (value) => all.filter((row) => row.status === value).length;
  return {
    ...page(list, query, 20),
    counts: { pending: count('pending'), invited: count('invited'), active: count('active'), paused: count('paused'), rejected: count('rejected') },
    total: list.length,
  };
}

function affiliateStats(locale, id) {
  const detail = affiliateDetail(locale, id);
  const random = seeded(Number(id));
  const totals = { ...detail.stats, selling: 1, clicks: detail.stats.orders * 31, discount_cents: Math.round(detail.stats.revenue_cents * 0.08), commission_base_cents: Math.round(detail.stats.revenue_cents * 0.92) };
  return {
    period: '30d',
    totals,
    previous: { ...totals, revenue_cents: Math.round(totals.revenue_cents * 0.8), orders: Math.round(totals.orders * 0.82), commission_cents: Math.round(totals.commission_cents * 0.8) },
    series: Array.from({ length: 30 }, (_, index) => {
      const revenue = Math.round((detail.stats.revenue_cents / 30) * (0.5 + random()));
      return { date: dateDaysAgo(29 - index), revenue_cents: revenue, orders: Math.max(0, Math.round(revenue / 21000)), commission_cents: Math.round(revenue / 10) };
    }),
    by_channel: [['story', 0.5], ['bio', 0.3], ['whatsapp', 0.2]].map(([channel, share]) => ({
      channel, clicks: Math.round(totals.clicks * share), orders: Math.round(totals.orders * share),
      revenue_cents: Math.round(totals.revenue_cents * share), commission_cents: Math.round(totals.commission_cents * share),
    })),
    by_source: [['coupon', 0.65], ['link', 0.35]].map(([source, share]) => ({
      source, orders: Math.round(totals.orders * share), revenue_cents: Math.round(totals.revenue_cents * share), commission_cents: Math.round(totals.commission_cents * share),
    })),
    top_products: PRODUCTS.slice(0, 4).map((item, index) => ({
      product: product(item), orders: 12 - index * 3, revenue_cents: Math.round(item.price * 100 * (12 - index * 3)), commission_cents: Math.round(item.price * (12 - index * 3) * 10), promoters: 1,
    })),
  };
}

export const routes = [
  ['GET', /^\/creaty\/onboarding$/, () => onboarding(true)],
  ['GET', /^\/creaty\/onboarding\/slug$/, ({ query }) => ({ slug: query.get('slug') || SLUG, available: true, reason: null, message: null, suggestions: [] })],
  ['GET', /^\/creaty\/settings\/slug$/, ({ query }) => ({ slug: query.get('slug') || SLUG, available: true, reason: null, message: null, suggestions: [] })],
  ['GET', /^\/creaty\/settings$/, ({ locale }) => settings(locale)],
  ['GET', /^\/creaty\/overview$/, ({ locale }) => overview(locale)],
  ['GET', /^\/creaty\/badges$/, () => badges()],
  ['GET', /^\/creaty\/tags$/, ({ locale }) => tags(locale)],
  ['GET', /^\/creaty\/products$/, ({ query }) => page(PRODUCTS.map((item) => ({ ...product(item), category: 'Roupas', stock: 24 })), query)],
  ['GET', /^\/creaty\/affiliates$/, ({ locale, query }) => affiliatesPage(locale, query)],
  ['GET', /^\/creaty\/affiliates\/(\d+)$/, ({ locale, match }) => affiliateDetail(locale, match[1])],
  ['GET', /^\/creaty\/affiliates\/(\d+)\/stats$/, ({ locale, match }) => affiliateStats(locale, match[1])],
  ['GET', /^\/creaty\/affiliates\/(\d+)\/links$/, ({ locale, match }) => {
    const detail = affiliateDetail(locale, match[1]);
    return {
      store_url: `https://creaty.com.br/r/${detail.username}`,
      storefront_url: `https://creaty.com.br/${SLUG}/${detail.username}`,
      items: [
        { id: 'l1', label: es(locale, 'Link da loja', 'Enlace de la tienda'), url: `https://creaty.com.br/r/${detail.username}`, channel: 'bio', clicks: 812, sales: 21 },
        { id: 'l2', label: PRODUCTS[0].name, url: `https://creaty.com.br/r/${detail.username}-vestido`, channel: 'story', clicks: 430, sales: 12 },
      ],
    };
  }],
  ['GET', /^\/creaty\/sales$/, ({ locale, query }) => {
    const list = sales(locale).map(cleanSale);
    return {
      ...page(list, query),
      summary: { revenue_cents: 4783250, orders: 243, commission_cents: 478325, average_cents: 19684, canceled_rate: 0.04 },
    };
  }],
  ['GET', /^\/creaty\/sales\/(\d+)$/, ({ locale, match }) => saleDetail(locale, match[1])],
  ['GET', /^\/creaty\/payouts$/, ({ locale, query }) => payoutSummary(locale, query)],
  ['GET', /^\/creaty\/payouts\/selection$/, ({ locale }) => payAll(locale)],
  ['GET', /^\/creaty\/payouts\/account$/, () => ({ account: null })],
  ['GET', /^\/creaty\/payouts\/batches\/history$/, ({ locale, query }) => page(batches(locale), query)],
  ['GET', /^\/creaty\/payouts\/batches\/([\w-]+)$/, ({ locale, match }) => {
    const batch = batches(locale).find((item) => item.id === match[1]) ?? batches(locale)[0];
    return {
      ...batch,
      items: payoutBalances(locale).slice(0, batch.count).map((row) => ({
        affiliate: row.affiliate, commission_cents: row.commission_cents, fee_cents: row.fee_cents, prize_cents: row.prize_cents,
        total_cents: row.total_cents, status: 'paid', pix_key_hint: row.pix_key_hint, e2e_id: null, failure: null, paid_at: batch.created_at,
      })),
    };
  }],
  ['GET', /^\/creaty\/program$/, ({ locale }) => program(locale)],
  ['GET', /^\/creaty\/program\/overrides$/, ({ locale, query }) => page([{
    affiliate: summary(active(locale)[1]), commission: { percent: 14, fixed_cents: null }, monthly_fee_cents: null,
    until: isoDaysAgo(-40), reason: es(locale, 'Acordo de lançamento', 'Acuerdo de lanzamiento'), created_at: isoDaysAgo(20),
  }], query)],
  ['GET', /^\/creaty\/coupons\/all$/, ({ locale, query }) => {
    const affiliate = query.get('affiliate');
    const list = coupons(locale);
    if (!affiliate) return page(list, query);
    const own = list.filter((item) => item.affiliate.id === affiliate);
    const campaign = own.length ? [{ ...own[0], id: `cpc-${affiliate}`, code: `VERAO${own[0].affiliate.username.split('.')[0].toUpperCase().slice(0, 8)}`, label: es(locale, 'Cupom da campanha', 'Cupón de la campaña'), primary: false, origin: 'brand', campaign: { id: 301, title: es(locale, 'Coleção Verão', 'Colección Verano') }, uses: 9, revenue_cents: 170910 }] : [];
    return page([...own, ...campaign], query);
  }],
  ['GET', /^\/creaty\/coupons\/policy$/, () => couponPolicy()],
  ['GET', /^\/creaty\/coupons\/reviews$/, ({ locale }) => [{
    id: 'cr-1', affiliate: summary(active(locale)[2]), label: es(locale, 'Cupom principal', 'Cupón principal'),
    current_code: 'LIVIAMONTEIROFLOR', requested_code: 'LIVIAFLOR', requested_at: isoDaysAgo(1),
  }]],
  ['GET', /^\/creaty\/coupons\/brand$/, ({ locale }) => ({
    brand_coupons: [{
      id: 'bc-1', label: es(locale, 'Frete grátis da semana', 'Envío gratis de la semana'), discount: es(locale, 'Frete grátis', 'Envío gratis'),
      audience: { type: 'all', tier: null }, expires_at: isoDaysAgo(-6), holders: 10, uses: 34,
    }],
    tier_discounts: TIERS(locale).map((tier, index) => ({ ...tier, discount: ['10% OFF', '10% OFF', '15% OFF'][index] })),
  })],
  ['GET', /^\/creaty\/link-destinations$/, () => ({ destinations: [] })],
  ['GET', /^\/creaty\/campaigns$/, ({ locale, query }) => campaigns(locale).filter((item) => !query.get('state') || item.state === query.get('state'))],
  ['GET', /^\/creaty\/campaigns\/(\d+)$/, ({ locale, match }) => {
    const campaign = campaigns(locale).find((item) => item.id === Number(match[1])) ?? campaigns(locale)[0];
    return { ...campaign, members: active(locale).slice(0, 6).map(summary), publications: mentions(locale).slice(0, 4), series: overview(locale).series };
  }],
  ['GET', /^\/creaty\/campaigns\/(\d+)\/participants$/, ({ locale, query }) => page(active(locale).slice(0, 8).map((row, index) => ({
    affiliate: summary(row), status: 'enrolled', enrolled_at: isoDaysAgo(10 - index), orders: 9 - index, revenue_cents: (9 - index) * 18990,
    deliverables: { done: Math.min(4, 4 - (index % 3)), total: 4 },
  })), query)],
  ['GET', /^\/creaty\/challenges$/, ({ locale, query }) => challenges(locale).filter((item) => !query.get('status') || item.status === query.get('status'))],
  ['GET', /^\/creaty\/challenges\/([\w-]+)$/, ({ locale, match }) => {
    const challenge = challenges(locale).find((item) => item.id === match[1]) ?? challenges(locale)[0];
    return {
      ...challenge,
      winners: challenge.rewards.map((reward) => ({ from: reward.from, to: reward.to, count: reward.to - reward.from + 1, people: active(locale).slice(reward.from - 1, reward.to).map(summary) })),
      distribution: [['0–25%', 2], ['25–50%', 3], ['50–75%', 2], ['75–100%', 1], [es(locale, 'Concluído', 'Completado'), 1]].map(([label, count]) => ({ label, count })),
      leagues: [],
    };
  }],
  ['GET', /^\/creaty\/challenges\/([\w-]+)\/ranking$/, ({ locale, query }) => page(active(locale).map((row, index) => ({
    position: index + 1, affiliate: summary(row), value: 18 - index * 2, completed: index < 3,
  })), query)],
  ['GET', /^\/creaty\/points$/, ({ locale }) => pointsSettings(locale)],
  ['GET', /^\/creaty\/rankings$/, ({ locale, query }) => ranking(locale, query)],
  ['GET', /^\/creaty\/samples\/offers$/, ({ locale }) => sampleOffers(locale)],
  ['GET', /^\/creaty\/samples\/requests$/, ({ locale, query }) => {
    const all = sampleRequests(locale);
    const stage = query.get('stage') || 'new';
    const counts = { new: 0, approved: 0, shipped: 0, delivered: 0, done: 0 };
    all.forEach((item) => { counts[STAGE_OF[item.status]] += 1; });
    return { items: all.filter((item) => STAGE_OF[item.status] === stage), counts };
  }],
  ['GET', /^\/creaty\/communities$/, ({ locale }) => communities(locale)],
  ['GET', /^\/creaty\/communities\/([\w-]+)$/, ({ locale, match }) => {
    const community = communities(locale).find((item) => item.id === match[1]) ?? communities(locale)[0];
    return { ...community, url: 'https://chat.whatsapp.com/exemplo', requests: active(locale).slice(0, 4).map((row, index) => ({ affiliate: summary(row), requested_at: isoDaysAgo(index + 1), eligible: true, lost_reason: null })) };
  }],
  ['GET', /^\/creaty\/mentions$/, ({ locale, query }) => {
    const list = mentions(locale);
    return { ...page(list, query), summary: { total: 126, reach: 418200, disclosure_rate: 0.94, outside: 12 } };
  }],
  ['GET', /^\/creaty\/mentions\/([\w-]+)$/, ({ locale, match }) => mentions(locale).find((item) => item.id === match[1]) ?? mentions(locale)[0]],
  ['GET', /^\/creaty\/share$/, ({ locale }) => share(locale)],
  ['GET', /^\/creaty\/share\/links$/, ({ locale, query }) => page(originLinks(locale), query)],
  ['GET', /^\/creaty\/partnerships$/, ({ locale, query }) => ({
    ...page([{
      id: 'pt-1', kind: 'deal', status: 'countered', affiliate: summary(active(locale)[0]), title: es(locale, 'Reels da Coleção Verão', 'Reels de la Colección Verano'),
      label: es(locale, 'Contraproposta', 'Contrapropuesta'), fee_cents: 45000, preview: es(locale, 'Consigo fazer 2 Reels por R$ 450,00.', 'Puedo hacer 2 Reels por R$ 450,00.'),
      unread: true, awaiting_store: true, updated_at: isoDaysAgo(0, 3),
    }], query),
    awaiting: 1,
  })],
  ['GET', /^\/creaty\/publications$/, ({ locale, query }) => ({ ...page([], query), notices_today: 0 })],
  ['GET', /^\/creaty\/segmentations$/, ({ query }) => ({ ...page([], query) })],
  // Escritas: o print só precisa da tela seguinte
  ['POST', /^\/creaty\/affiliates\/invites$/, ({ body, locale }) => ({
    invited: 2,
    links: [
      { contact: 'paulaflores@exemplo.com', url: '/lojaflorescer?convite=a1b2c3' },
      { contact: '@rafaelamoura', url: '/lojaflorescer?convite=d4e5f6' },
    ],
    skipped: [],
  })],
  ['POST', /^\/creaty\/onboarding$/, () => ({ slug: SLUG, name: DEMO.storeName, logo: null, color_primary: COLOR })],
];

export const creatyMocks = { onboarding, settings, affiliates };
