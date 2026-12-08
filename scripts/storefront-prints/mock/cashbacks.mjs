// Rotas da API que o programa de pontos (cashbacks) chama na loja. Formato de
// features/cashbacks/core/types.ts: toda resposta vem em `{ data, meta }`. A conta de exemplo é a
// Mariana (CUSTOMERS[0]); o token que o widget guarda vem do login simulado.
import { CUSTOMERS, NOW } from '../../cashing-prints/mock/data.mjs';

const DAY = 24 * 60 * 60 * 1000;
const iso = (days) => new Date(NOW.getTime() + days * DAY).toISOString();
const wrap = (data) => ({ data, meta: { timestamp: NOW.toISOString(), request_id: 'print' } });

/** O código que o print digita no passo de verificação */
export const VALID_CODE = '482913';
export const TOKEN = 'print-token-mariana';
export const CUSTOMER = CUSTOMERS[0];

const campaign = (fields) => ({
  id_user: 900001,
  id_store: 900001,
  status: true,
  points_validate: 'all',
  expire_at: null,
  mission_rule: false,
  total_purchase_value: null,
  mission_duration: null,
  consecutive_days: null,
  additional_reward: null,
  apply_to_store: 'all',
  categories: null,
  products: null,
  customer_activate: false,
  created_at: iso(-40),
  updated_at: iso(-40),
  deleted_at: null,
  ...fields,
});

const DAILY = campaign({ id: 11, name: 'Check-in diário', rule: 'daily_check_in', points: 5, consecutive_days: 7, additional_reward: 30, mission_rule: true });
const MISSIONS = [
  campaign({ id: 12, name: 'Compre R$ 500', rule: 'mission', points: 150, total_purchase_value: 500, mission_duration: iso(41), customer_activate: true }),
  campaign({ id: 13, name: 'Vestidos', rule: 'mission', points: 80, total_purchase_value: 300, mission_duration: iso(25), apply_to_store: 'categories', categories: [{ id: 1, name: 'Vestidos' }] }),
];

// Check-ins de segunda a quinta desta semana; hoje (sexta) ainda falta
const CHECKED = [4, 3, 2, 1].map((days) => ({
  id: 300 + days,
  id_user: 900001,
  id_store: 900001,
  id_customer: CUSTOMER.id,
  id_cashback: DAILY.id,
  type: 'daily_check_in',
  progress_value: '1',
  current_points: 5,
  last_progress_at: iso(-days),
  expire_at: iso(90),
  is_completed: false,
  is_points_used: false,
  created_at: iso(-days),
  updated_at: iso(-days),
}));

const MISSION_PROGRESS = [
  { ...CHECKED[0], id: 401, id_cashback: 12, type: 'mission', progress_value: '320.00', current_points: 0, last_progress_at: iso(-6) },
];

export const STATEMENT = [
  { id: 1, direction: 'credit', source: 'purchase', points: 95, occurred_at: iso(-2), available_at: iso(28), expire_at: iso(180) },
  { id: 2, direction: 'credit', source: 'daily_check_in', points: 5, occurred_at: iso(-1), available_at: null, expire_at: iso(90) },
  { id: 3, direction: 'debit', source: 'redeem', points: 150, occurred_at: iso(-9), available_at: null, expire_at: null },
  { id: 4, direction: 'credit', source: 'purchase', points: 239, occurred_at: iso(-35), available_at: iso(-5), expire_at: iso(145) },
  { id: 5, direction: 'credit', source: 'complete_profile', points: 20, occurred_at: iso(-40), available_at: null, expire_at: iso(140) },
  { id: 6, direction: 'credit', source: 'follow_instagram', points: 10, occurred_at: iso(-120), available_at: null, expire_at: iso(-3) },
];

const COUPONS = [
  { id: 21, code: 'FLR-7KQ2', type: 'absolute', value: 10, points_spent: 100, is_used: false, used_at: null, expires_at: iso(30), created_at: iso(-3) },
  { id: 22, code: 'FLR-3HX9', type: 'absolute', value: 15, points_spent: 150, is_used: true, used_at: iso(-8), expires_at: iso(21), created_at: iso(-9) },
];

const RULES = {
  pt: '<p>Cada R$ 1,00 pago em produtos vale 1 ponto. Frete e brindes não contam.</p><p>Os pontos de uma compra ficam disponíveis 30 dias depois da entrega.</p><p>Cada ponto vale R$ 0,10 em desconto, a partir de 10 pontos.</p><p>Os pontos expiram em 180 dias.</p>',
  es: '<p>Cada $ 1,00 pagado en productos vale 1 punto. El envío y los regalos no cuentan.</p><p>Los puntos de una compra quedan disponibles 30 días después de la entrega.</p><p>Cada punto vale $ 0,10 de descuento, a partir de 10 puntos.</p><p>Los puntos vencen a los 180 días.</p>',
};

const MESSAGES = {
  invalidCode: { pt: 'O código informado está incorreto ou expirou.', es: 'El código ingresado es incorrecto o expiró.' },
};

/** Saldo da conta: um print pode trocar por `shot.data.balance` (0 para o estado vazio) */
const balanceOf = (shot) => shot.data?.balance ?? 320;

export const routes = {
  'POST /api/cashback/auth': ({ body }) =>
    body.email
      ? wrap({ status: 'code_sent' })
      : wrap({ need_complete_profile: false, token: TOKEN, token_type: 'bearer', expires_in: 2592000 }),
  'POST /api/cashback/auth/verify': ({ body, locale }) =>
    String(body.code) === VALID_CODE
      ? wrap({
          need_complete_profile: false,
          token: TOKEN,
          token_type: 'bearer',
          expires_in: 2592000,
          customer: { id: 1, id_customer: CUSTOMER.id, name: CUSTOMER.name, email: CUSTOMER.email, phone: CUSTOMER.phone },
        })
      : { status: 422, json: { error: { code: 'INVALID_CODE', message: MESSAGES.invalidCode[locale] } } },
  'POST /api/cashback/auth/resend': () => wrap({ status: 'code_sent' }),
  'POST /api/cashback/profile': () => wrap({ status: 'updated' }),
  'POST /api/cashback/logout': () => wrap({ status: 'logged_out' }),
  'POST /api/cashback/preview': () => wrap([DAILY, ...MISSIONS]),
  'POST /api/cashback/rules': ({ locale }) => wrap({ rules: RULES[locale] }),
  'POST /api/cashback/balance': ({ shot }) =>
    wrap({
      cashback: {
        name: CUSTOMER.first_name,
        phone: CUSTOMER.phone,
        birthday: '1992-04-12',
        balance: balanceOf(shot),
        future_balance: balanceOf(shot) ? 95 : 0,
      },
    }),
  'POST /api/cashback': ({ shot }) =>
    wrap({
      progress_daily: shot.data?.balance === 0 ? [] : CHECKED,
      progress_mission: shot.data?.balance === 0 ? [] : MISSION_PROGRESS,
      cashback_daily: DAILY,
      cashback_mission: MISSIONS,
    }),
  'POST /api/cashback/check_in': () => wrap({ cashback: { ...CHECKED[3], id: 399, last_progress_at: NOW.toISOString(), consecutive_days: 5 } }),
  'POST /api/cashback/activate': () => wrap({ cashback: MISSION_PROGRESS[0] }),
  'POST /api/cashback/actions': () =>
    wrap({
      instagram_url: 'https://instagram.com/',
      instagram_community_url: null,
      whatsapp_group_url: null,
      actions: [
        { rule: 'complete_profile', points: 20, completed: true },
        { rule: 'purchase_review', points: 25, completed: false },
        { rule: 'follow_instagram', points: 10, completed: false },
        { rule: 'share_store', points: 15, completed: false },
      ],
    }),
  'POST /api/cashback/checkpoint': () => wrap({ cashback: { id: 501 } }),
  'POST /api/cashback/statement': ({ body, shot }) => {
    if (shot.data?.balance === 0) return wrap({ balance: 0, future_balance: 0, entries: [] });
    const now = NOW.getTime();
    const entries = STATEMENT.filter((entry) => {
      const expired = entry.expire_at && new Date(entry.expire_at).getTime() < now;
      if (body.direction === 'expired') return expired;
      if (body.direction === 'future') return entry.available_at && new Date(entry.available_at).getTime() > now;
      if (body.direction === 'credit' || body.direction === 'debit') return entry.direction === body.direction && !expired;
      return true;
    });
    return wrap({ balance: balanceOf(shot), future_balance: 95, entries });
  },
  'POST /api/cashback/coupons': ({ shot }) => wrap({ coupons: shot.data?.balance === 0 ? [] : COUPONS }),
  'POST /api/cashback/redeem': ({ body }) =>
    wrap({
      coupon: {
        id: 23,
        code: 'FLR-9TZ4',
        type: 'absolute',
        value: Math.round(Number(body.points_to_use) * 0.1 * 100) / 100,
        points_spent: Number(body.points_to_use),
        is_used: false,
        used_at: null,
        expires_at: iso(30),
        created_at: NOW.toISOString(),
      },
    }),
};
