// Rotas da API que o widget de cupons chama na loja: a lista (`/v2/coupons/list`), o histórico
// (`/v2/coupons/history`) e o detalhe (`/v2/coupons/show`). Os textos `title`, `description`, `note`
// e `rules` são montados como o backend monta (Coupons::title/description/note/rules, com os textos
// de lang/pt_BR/coupons.php e lang/es/coupons.php): o widget só os exibe.
import { NOW } from '../../cashing-prints/mock/data.mjs';

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const iso = (ms) => new Date(ms).toISOString();

// O backend aceita `pt`/`es` (CouponLang); a loja manda o `LS.langCode` (`pt_BR`, `es_AR`)
const langOf = (ctx) => (String(ctx.body?.lang ?? ctx.locale).startsWith('es') ? 'es' : 'pt');

/** Moeda como o backend formata (App\Support\Locale::money): `R$ 30,00` / `$ 30.00` */
const money = (value, lang) =>
  lang === 'es'
    ? `$ ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(value)}`
    : `R$ ${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(value)}`;

const TEXT = {
  pt: {
    title: { percentage: (v) => `${v}% de desconto`, absolute: (v) => `${v} de desconto`, shipping: () => 'Frete grátis', gifts: () => 'Ganhe um brinde' },
    model: { first_consumer_purchase: 'na Primeira compra', single_purchase: 'na única compra', limited: 'com uso limitado' },
    description: { min_price: (p) => `Compra acima de ${p}`, categories: 'Válido em categorias selecionadas', default: (c) => `Usando o código ${c}` },
    note: { expired: 'Promoção expirada', inactive: 'Cupom indisponível', today: 'Promoção válida até meia-noite de hoje', days: (d) => `Válido por mais ${d} dias`, default: 'Cupom disponível' },
    rules: {
      first_consumer_purchase: 'Válido apenas na primeira compra.',
      single_purchase: 'Pode ser usado apenas uma vez por cliente.',
      apply_to_products: 'Aplicável apenas a produtos selecionados.',
      apply_to_categories: 'Aplicável apenas a categorias selecionadas.',
      non_cumulative: 'Não acumulativo com promoções, frete grátis ou outros descontos.',
      min_price: (p) => `Válido para compras acima de ${p}`,
      all_store: 'Cupom aplicado em toda a loja',
    },
    giftObservation: 'Bolsa Tiracolo Palha de presente nas compras acima de R$ 250,00',
  },
  es: {
    title: { percentage: (v) => `${v}% de descuento`, absolute: (v) => `${v} de descuento`, shipping: () => 'Envío gratis', gifts: () => 'Recibe un regalo' },
    model: { first_consumer_purchase: 'en la primera compra', single_purchase: 'en la única compra', limited: 'con uso limitado' },
    description: { min_price: (p) => `Compra superior a ${p}`, categories: 'Válido en categorías seleccionadas', default: (c) => `Usando el código ${c}` },
    note: { expired: 'Promoción expirada', inactive: 'Cupón no disponible', today: 'Válido hasta la medianoche de hoy', days: (d) => `Válido por ${d} días más`, default: 'Cupón disponible' },
    rules: {
      first_consumer_purchase: 'Válido solo en la primera compra.',
      single_purchase: 'Se puede usar solo una vez por cliente.',
      apply_to_products: 'Aplicable solo a productos seleccionados.',
      apply_to_categories: 'Aplicable solo a categorías seleccionadas.',
      non_cumulative: 'No acumulable con promociones, envío gratis u otros descuentos.',
      min_price: (p) => `Válido para compras superiores a ${p}`,
      all_store: 'Cupón aplicado a toda la tienda',
    },
    giftObservation: 'Bolso Bandolera de Paja de regalo en compras superiores a $ 250.00',
  },
};

// Os cupons da Loja Florescer, como estão no banco (campos da tabela coupons)
const now = NOW.getTime();
const endOfToday = new Date('2026-11-20T23:59:00-03:00').getTime();

export const COUPONS = [
  { code: 'BEMVINDO10', type: 'percentage', value: 10, model: 'first_consumer_purchase', apply_to_store: 'all', combines_with_other_discounts: false },
  { code: 'FLORESCER30', type: 'absolute', value: 30, model: 'multiple', min_price: 299, max_uses: 50, end_at: iso(now + 3 * DAY + 5 * HOUR), apply_to_store: 'all', combines_with_other_discounts: true },
  { code: 'FRETEGRATIS', type: 'shipping', value: 0, model: 'multiple', min_price: 199, apply_to_store: 'all', combines_with_other_discounts: true },
  { code: 'GANHEBRINDE', type: 'gifts', value: 0, model: 'single_purchase', min_price: 250, apply_to_store: 'all', observation: 'gift', combines_with_other_discounts: true },
  { code: 'VESTIDOS15', type: 'percentage', value: 15, model: 'multiple', end_at: iso(endOfToday), apply_to_store: 'categories', combines_with_other_discounts: false },
];

export const HISTORY = [
  { code: 'PRIMAVERA20', type: 'percentage', value: 20, model: 'multiple', end_at: iso(now - 12 * DAY), apply_to_store: 'all', status: 1 },
  { code: 'BLACK50', type: 'absolute', value: 50, model: 'multiple', min_price: 349, apply_to_store: 'all', status: 0 },
];

/** O cupom como a API devolve: os campos públicos e os textos montados no idioma da loja */
function present(coupon, lang, { detail = false } = {}) {
  const text = TEXT[lang];
  const value = coupon.type === 'absolute' ? money(coupon.value, lang) : coupon.value;
  const title = [text.title[coupon.type](value), text.model[coupon.model]].filter(Boolean).join(' ');

  const descriptionParts = [];
  if (coupon.min_price) descriptionParts.push(text.description.min_price(money(coupon.min_price, lang)));
  if (coupon.apply_to_store === 'categories') descriptionParts.push(text.description.categories);
  const description =
    coupon.observation === 'gift' ? text.giftObservation : descriptionParts.join(' • ') || text.description.default(coupon.code);

  const end = coupon.end_at ? new Date(coupon.end_at).getTime() : null;
  const note =
    end && end < now
      ? text.note.expired
      : coupon.status === 0
        ? text.note.inactive
        : end && end <= endOfToday
          ? text.note.today
          : end
            ? text.note.days(Math.floor((end - now) / DAY))
            : text.note.default;

  const base = {
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    model: coupon.model,
    start_at: null,
    end_at: coupon.end_at ?? null,
    min_price: coupon.min_price ?? null,
    min_items: null,
    apply_to_store: coupon.apply_to_store,
    apply_to_customers: 'all',
    observation: coupon.observation === 'gift' ? text.giftObservation : '',
    title,
    description,
    note,
  };
  if (!detail) return base;

  const rules = [];
  if (text.rules[coupon.model]) rules.push(text.rules[coupon.model]);
  if (coupon.apply_to_store === 'products') rules.push(text.rules.apply_to_products);
  if (coupon.apply_to_store === 'categories') rules.push(text.rules.apply_to_categories);
  if (!coupon.combines_with_other_discounts) rules.push(text.rules.non_cumulative);
  if (coupon.min_price) rules.push(text.rules.min_price(money(coupon.min_price, lang)));
  if (!rules.length) rules.push(text.rules.all_store);

  return { ...base, max_uses: coupon.max_uses ?? 0, combines_with_other_discounts: coupon.combines_with_other_discounts, rules };
}

export const routes = {
  'POST /api/v2/coupons/list': (ctx) => COUPONS.map((coupon) => present(coupon, langOf(ctx))),
  'POST /api/v2/coupons/history': (ctx) => HISTORY.map((coupon) => present(coupon, langOf(ctx))),
  // Como o backend: só descreve cupom utilizável agora; um do histórico (vencido ou desativado) responde vazio
  'POST /api/v2/coupons/show': (ctx) => {
    const coupon = COUPONS.find((item) => item.code === String(ctx.body.code).toUpperCase());
    return coupon ? present(coupon, langOf(ctx), { detail: true }) : [];
  },
};
