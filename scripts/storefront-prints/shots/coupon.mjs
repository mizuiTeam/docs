// Prints da loja: cupons. O botão flutuante, a lista de cupons, o detalhe com as regras, o cupom
// copiado, a faixa no carrinho, o histórico, a lista vazia, a abertura automática e as cores e a
// posição escolhidas em Personalizar.
import { areaOf, highlight, productUrl, t } from '../helpers.mjs';

// Personalizar com os valores padrão do painel (preact/defaults.ts)
const DEFAULT = {
  coupon_list: true,
  coupon_cart: true,
  coupon_list_position: 'left',
  coupon_list_time: 0,
  primary_color: '#000000',
  secondary_color: '#ddd2c9',
  text_color: null,
  hidden_coupon_history: true,
  theme: 'light',
};
const modules = (config = {}) => ({ coupon: { ...DEFAULT, ...config } });

const corner = '[class*="mi-w-14"][class*="mi-rounded-full"]';
const modal = '[class*="mi-w-[420px]"]';
const drawer = '[class*="coupon-drawer-open"]';

const TITLES = {
  BEMVINDA10: ['10% de desconto na Primeira compra', '10% de descuento en la primera compra'],
  FLORESCER30: ['R$ 30,00 de desconto', '$ 30.00 de descuento'],
  FRETEGRATIS: ['Frete grátis', 'Envío gratis'],
  GANHEBRINDE: ['Ganhe um brinde na única compra', 'Recibe un regalo en la única compra'],
  VESTIDOS15: ['15% de desconto', '15% de descuento'],
};

// Os ícones dos cartões vêm do CDN da Mizui (core/assets.ts): aqui, desenhos neutros por tipo, sem
// símbolo de moeda (o mesmo ícone serve à loja em real e em peso)
const ICON = {
  percentage: '<text x="48" y="60" font-family="Inter,Arial" font-size="34" font-weight="700" text-anchor="middle" fill="#3B302A">%</text>',
  absolute: '<path d="M26 36h44v8a6 6 0 0 0 0 12v8H26v-8a6 6 0 0 0 0-12z" fill="none" stroke="#3B302A" stroke-width="4" stroke-linejoin="round"/><path d="M52 38v24" stroke="#3B302A" stroke-width="3" stroke-dasharray="4 4"/>',
  shipping: '<path d="M22 36h30v22H22zM52 42h12l8 8v8H52z" fill="none" stroke="#3B302A" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="62" r="5" fill="#3B302A"/><circle cx="62" cy="62" r="5" fill="#3B302A"/>',
};

async function neutralIcons(page) {
  await page.route('https://static.cashing.com.br/assets/coupon/**', (route) => {
    const name = route.request().url().split('/').pop();
    const type = Object.keys(ICON).find((key) => name.includes(key)) ?? 'absolute';
    const disabled = name.includes('disabled');
    const body = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="44" fill="${disabled ? '#EEEEEE' : '#F3ECE6'}"/><g opacity="${disabled ? 0.35 : 1}">${ICON[type]}</g></svg>`;
    return route.fulfill({ status: 200, contentType: 'image/svg+xml', body });
  });
}

async function openList(page) {
  await neutralIcons(page);
  await page.locator(corner).first().click();
  await page.locator(modal).getByText(t(page.__locale, 'Cupons de Desconto', 'Cupones de Descuento')).waitFor();
  await page.waitForTimeout(500);
}

async function openDetail(page, code) {
  await openList(page);
  const [pt, es] = TITLES[code];
  await page.locator(modal).getByText(t(page.__locale, pt, es), { exact: true }).click();
  await page.locator(modal).getByText(code, { exact: true }).waitFor();
  await page.waitForTimeout(500);
}

const modalBox = (page) => areaOf(page, [modal], 20);

/** Um print do detalhe de um cupom: abre a lista, escolhe o cupom e destaca o botão de copiar */
const detailShot = (id, out, code) => ({
  id: `cupons-${id}`,
  page: 'cupons',
  out,
  url: ({ locale }) => productUrl(5001, locale),
  modules: modules(),
  prepare: async (page, { locale }) => {
    page.__locale = locale;
    await openDetail(page, code);
  },
  clip: modalBox,
});

export const shots = [
  {
    id: 'cupons-botao-flutuante',
    page: 'cupons',
    out: 'botao-flutuante',
    url: ({ locale }) => productUrl(5001, locale),
    modules: modules(),
    waitFor: corner,
    prepare: async (page) => {
      await highlight(page, page.locator(corner).first(), { step: 1 });
    },
  },
  {
    id: 'cupons-lista-de-cupons',
    page: 'cupons',
    out: 'lista-de-cupons',
    url: ({ locale }) => productUrl(5001, locale),
    modules: modules(),
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openList(page);
      const [pt, es] = TITLES.FLORESCER30;
      await highlight(page, page.locator(modal).getByText(t(locale, pt, es), { exact: true }).locator('xpath=../..'), { step: 2, padding: 4 });
    },
    clip: modalBox,
  },
  {
    ...detailShot('detalhe-do-cupom', 'detalhe-do-cupom-valor-minimo', 'FLORESCER30'),
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openDetail(page, 'FLORESCER30');
      await highlight(page, page.getByRole('button', { name: t(locale, 'Copiar cupom', 'Copiar cupón') }), { step: 3, padding: 4 });
    },
  },
  {
    id: 'cupons-cupom-copiado',
    page: 'cupons',
    out: 'cupom-copiado',
    url: ({ locale }) => productUrl(5001, locale),
    modules: modules(),
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openDetail(page, 'FLORESCER30');
      await page.getByRole('button', { name: t(locale, 'Copiar cupom', 'Copiar cupón') }).click();
      await page.locator('[role="alert"]').waitFor();
      await page.waitForTimeout(600);
    },
    clip: (page) => areaOf(page, [modal, '[role="alert"]'], 20),
  },
  detailShot('cupom-de-brinde', 'cupom-de-brinde', 'GANHEBRINDE'),
  detailShot('primeira-compra', 'cupom-primeira-compra', 'BEMVINDA10'),
  detailShot('frete-gratis', 'cupom-frete-gratis', 'FRETEGRATIS'),
  detailShot('categoria-com-prazo', 'cupom-categoria-com-prazo', 'VESTIDOS15'),
  {
    id: 'cupons-faixa-no-carrinho',
    page: 'cupons',
    out: 'faixa-no-carrinho',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }, { product: 5007, size: 'P' }],
    modules: modules(),
    waitFor: '[data-slot-item] strong',
    prepare: async (page, { locale }) => {
      await highlight(page, page.locator('[class*="mi-bg-[#F9F9F9]"]').first(), { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, ['.cart-totals-container'], 20),
  },
  {
    id: 'cupons-historico',
    page: 'cupons',
    out: 'aba-historico',
    url: ({ locale }) => productUrl(5001, locale),
    modules: modules({ hidden_coupon_history: false }),
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openList(page);
      const tab = page.locator(modal).getByRole('button', { name: t(locale, 'Histórico', 'Historial') });
      await tab.click();
      await page.locator(modal).getByText('PRIMAVERA20').or(page.locator(modal).getByText(t(locale, '20% de desconto', '20% de descuento'))).first().waitFor();
      await page.waitForTimeout(500);
      await highlight(page, tab, { step: 1, padding: 2 });
    },
    clip: modalBox,
  },
  {
    id: 'cupons-lista-vazia',
    page: 'cupons',
    out: 'lista-vazia',
    url: ({ locale }) => productUrl(5001, locale),
    modules: modules(),
    api: { 'POST /api/v2/coupons/list': () => [] },
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openList(page);
      await page.locator(modal).getByText(t(locale, 'Nenhum cupom disponível', 'No hay cupones disponibles')).waitFor();
    },
    clip: modalBox,
  },
  {
    id: 'cupons-abertura-automatica',
    page: 'cupons',
    out: 'abertura-automatica',
    url: '/',
    modules: modules({ coupon_list_time: 4 }),
    prepare: async (page) => {
      await neutralIcons(page);
      await page.locator(modal).waitFor({ timeout: 10000 });
      await page.waitForTimeout(700);
    },
  },
  {
    id: 'cupons-personalizado-terracota',
    page: 'cupons',
    out: 'personalizado-cor-da-loja-a-direita',
    url: ({ locale }) => productUrl(5003, locale),
    modules: modules({ primary_color: '#8A5A44', secondary_color: '#F2C9A0', text_color: '#FFFFFF', coupon_list_position: 'right', hidden_coupon_history: false }),
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openList(page);
    },
  },
  {
    id: 'cupons-personalizado-roxo',
    page: 'cupons',
    out: 'personalizado-roxo-detalhe',
    url: ({ locale }) => productUrl(5003, locale),
    modules: modules({ primary_color: '#7C3AED', secondary_color: '#34D399', text_color: '#FFFFFF', coupon_list_position: 'right' }),
    prepare: async (page, { locale }) => {
      page.__locale = locale;
      await openDetail(page, 'BEMVINDA10');
    },
    clip: modalBox,
  },
  {
    id: 'cupons-personalizado-botao-roxo',
    page: 'cupons',
    out: 'personalizado-roxo-botao-a-direita',
    url: ({ locale }) => productUrl(5003, locale),
    modules: modules({ primary_color: '#7C3AED', secondary_color: '#34D399', text_color: '#FFFFFF', coupon_list_position: 'right' }),
    waitFor: corner,
    clip: () => ({ x: 606, y: 380, width: 760, height: 440 }),
  },
  {
    id: 'cupons-celular',
    page: 'cupons',
    out: 'celular-lista-de-cupons',
    viewport: 'mobile',
    url: ({ locale }) => productUrl(5001, locale),
    modules: modules(),
    prepare: async (page, { locale }) => {
      await neutralIcons(page);
      await page.locator(corner).first().click();
      await page.locator(drawer).getByText(t(locale, 'Cupons de Desconto', 'Cupones de Descuento')).waitFor();
      await page.waitForTimeout(800);
    },
  },
];
