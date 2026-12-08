// Rotas simuladas da área: primeiros-passos (onboarding, planos e o que o Início pede além do core).
// A conta padrão já passou pelo onboarding e paga o plano: o passo a passo do Início terminou. As
// variações (conta nova, teste grátis) ficam nos próprios prints (shots/inicio.mjs).
import { paginate } from '../router.mjs';
import { dateDaysAgo, isoDaysAgo, seeded } from '../data.mjs';

/** Os passos do Início de quem escolheu cupons, avaliações, carrinho abandonado e campanhas */
export const JOURNEY_KEYS = ['connect_store', 'evaluations', 'coupon', 'shipping', 'whatsapp', 'abandoned_cart', 'campaign', 'brand'];

/** O GET /onboarding: `journey` com quantos passos já feitos, na ordem */
export function onboardingData({ status = 'completed', step = 'done', business = 'online_store', done = JOURNEY_KEYS.length, connected = true } = {}) {
  const journey = JOURNEY_KEYS.map((key, index) => ({
    key,
    done: index < done,
    skipped: false,
    locked: false,
    waiting: false,
    product: ['abandoned_cart', 'campaign', 'whatsapp'].includes(key) ? 'after_sales' : key === 'brand' || key === 'connect_store' ? null : 'conversion',
  }));
  return {
    required: true,
    status,
    step,
    business_type: business,
    platform: connected ? 'nuvemshop' : null,
    store_connected: connected,
    needs: status === 'completed' ? ['social_proof', 'promotions', 'abandoned_cart', 'crm_campaigns'] : [],
    products: status === 'completed' ? ['conversion', 'after_sales'] : [],
    plan_id: 12,
    completed_at: status === 'completed' ? isoDaysAgo(400) : null,
    journey: status === 'completed' ? journey : [],
    journey_done: status === 'completed' && done >= JOURNEY_KEYS.length,
    available_needs: ['social_proof', 'gifts_kits', 'virtual_try_on', 'promotions', 'abandoned_cart', 'loyalty', 'crm_campaigns', 'omnichannel_service', 'reminders', 'creators_affiliates'],
  };
}

const series = (days, total) => {
  const random = seeded(23);
  return Array.from({ length: days }, (_, index) => ({ day: dateDaysAgo(days - 1 - index), credits: Math.round((total / days) * (0.6 + random() * 0.8)) }));
};

function credit(type, allowance, used, operations, origins) {
  const remaining = Math.max(0, allowance - used);
  return {
    type,
    period: { starts_at: dateDaysAgo(19), resets_at: dateDaysAgo(-11) },
    allowance,
    limited: true,
    used,
    remaining,
    percentage_used: Math.round((used / allowance) * 1000) / 10,
    over: 0,
    daily: null,
    bonus: { total: 0, used: 0, remaining: 0, items: [] },
    total_remaining: remaining,
    operations,
    origins,
    series: series(20, used),
  };
}

export const USAGE = {
  allowed: true,
  usage: {
    period: { month: dateDaysAgo(19).slice(0, 7), starts_at: dateDaysAgo(19), resets_at: dateDaysAgo(-11) },
    credits: [
      credit('messages', 10000, 3120,
        [{ operation: 'whatsapp', units: 1840, credits: 1840 }, { operation: 'whatsapp_chat', units: 620, credits: 620 }, { operation: 'email', units: 6600, credits: 660 }],
        [{ origin: 'automation', units: 5200, credits: 1710 }, { origin: 'campaign', units: 3240, credits: 1050 }, { origin: 'direct', units: 620, credits: 360 }]),
      credit('ia', 2000, 640, [{ operation: 'gpt4', units: 320, credits: 640 }], []),
      credit('ai_conversations', 500, 212, [{ operation: 'ai_conversation', units: 212, credits: 212 }], []),
      credit('transcriptions', 300, 48, [{ operation: 'transcription', units: 48, credits: 48 }], []),
      credit('virtual_try_on', 200, 87, [{ operation: 'virtual_try_on', units: 87, credits: 87 }], []),
    ],
    costs: [
      { operation: 'whatsapp', type: 'messages', credits: 1 },
      { operation: 'whatsapp_chat', type: 'messages', credits: 1 },
      { operation: 'email', type: 'messages', credits: 0.1 },
      { operation: 'virtual_try_on', type: 'virtual_try_on', credits: 1 },
    ],
  },
};

/** Cobranças mensais do plano Escala, pagas, com a nota emitida (valores em centavos) */
const INVOICES = Array.from({ length: 8 }, (_, index) => {
  const created = isoDaysAgo(12 + index * 30);
  const pix = index % 3 === 2;
  return {
    id: 48120 - index,
    plan: 'Escala',
    billing_cycle: 1,
    amount: 99700,
    amount_subtotal: 99700,
    amount_discount: 0,
    currency: 'BRL',
    status: 'paid',
    payment_method: pix ? 'pix' : 'credit_card',
    apps: [{ name: 'Cashing', plan: 'Escala', current: true }],
    nfse_status: 'issued',
    nfse_number: String(2026000 + 812 - index),
    nfse_pdf: true,
    nfse_url: null,
    paid_at: created,
    created_at: created,
  };
});

/** As novidades do sino: duas não lidas (o total do core) e as anteriores já lidas */
const NOTIFICATIONS = {
  pt: [
    ['feature_adoption', 'Novo: recuperação de Pix não pago', 'Mande um lembrete no WhatsApp para quem gerou o Pix e não pagou.', 1, false],
    ['promo', 'Black Friday: monte a sua campanha', 'Veja as ideias de campanha para a semana que mais vende no ano.', 3, false],
    ['feature_adoption', 'Avaliações com vídeo', 'Agora os clientes podem enviar vídeos junto com a avaliação.', 9, true],
    ['feature_adoption', 'Relatório da Matriz RFM', 'Descubra quem são os clientes que mais compram e quem está sumindo.', 16, true],
  ],
  es: [
    ['feature_adoption', 'Nuevo: recuperación de Pix no pagado', 'Envía un recordatorio por WhatsApp a quien generó el Pix y no pagó.', 1, false],
    ['promo', 'Black Friday: arma tu campaña', 'Mira las ideas de campaña para la semana que más vende del año.', 3, false],
    ['feature_adoption', 'Reseñas con video', 'Ahora los clientes pueden enviar videos junto con su reseña.', 9, true],
    ['feature_adoption', 'Informe de la Matriz RFM', 'Descubre quiénes son los clientes que más compran y quiénes se están alejando.', 16, true],
  ],
};

export const routes = [
  ['GET', /^\/notifications$/, ({ locale }) => ({
    notifications: NOTIFICATIONS[locale === 'es' ? 'es' : 'pt'].map(([type, title, short_message, days, read], index) => ({
      id: 3101 - index,
      title,
      short_message,
      type,
      created_at: isoDaysAgo(days),
      is_read: read ? 1 : 0,
      read_at: read ? isoDaysAgo(days - 1) : null,
      thumbnail_url: null,
    })),
  })],
  ['GET', /^\/onboarding$/, () => onboardingData()],
  ['GET', /^\/plans\/usage$/, () => USAGE],
  ['GET', /^\/invoices$/, ({ query }) => {
    const status = query.get('status');
    const list = status && status !== 'all' ? INVOICES.filter((invoice) => invoice.status === status) : INVOICES;
    const page = paginate(list, query);
    return {
      data: { invoices: page.data, summary: { paid_count: INVOICES.length, nfse_issued: INVOICES.length, last_payment: { id: INVOICES[0].id, amount: INVOICES[0].amount, currency: 'BRL', paid_at: INVOICES[0].paid_at } } },
      meta: page.meta,
    };
  }],
];
