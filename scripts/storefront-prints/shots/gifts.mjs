// Prints da loja: brindes, do ponto de vista de quem compra: o convite flutuante, a trilha de
// metas, o carrinho mostrando quanto falta, a escolha do brinde (com tamanho), o brinde no carrinho,
// o brinde automático e o "compre e ganhe" de um produto.
import { areaOf, categoryUrl, highlight, productUrl, t } from '../helpers.mjs';

const page = 'brindes';
const modules = { gifts: {} };
// Duas metas por valor: R$ 299 (escolher entre bolsa e body) e R$ 499 (sandália automática)
const TIERS = { gifts: ['value_299', 'value_499_auto'] };

const WIDGET = '[data-slot-item*="gifts-widget"]';
const CART_JOURNEY = '.cart-totals-container [data-slot-item*="gifts-cart"]';

/** O painel do modal de brindes que está por cima (o fundo escuro fica de fora) */
const topModal = (page) => page.locator('[role="dialog"]:visible').last().locator(':scope > div').first();

/** O resumo do carrinho, do subtotal até a jornada de brindes */
const cartSummary = (page) => areaOf(page, ['[data-store="cart-subtotal"]', CART_JOURNEY], 20);

/** Abre a trilha pelo card de brindes do carrinho e entra na escolha da meta liberada */
async function openChoice(page, locale) {
  await page.locator(CART_JOURNEY).getByText(t(locale, 'Faltam', 'Faltan')).first().click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: t(locale, 'Escolher meu presente', 'Elegir mi regalo') }).first().click();
  await page.waitForTimeout(800);
}

/** Escolhe o body, tamanho M, e confirma o resgate */
async function claimBody(page, locale) {
  await openChoice(page, locale);
  await page.getByText(t(locale, 'Body Canelado Branco', 'Body Acanalado Blanco')).first().click();
  await page.waitForTimeout(800);
  await page.getByRole('radio', { name: 'M', exact: true }).first().click();
  await page.waitForTimeout(400);
}

export const shots = [
  {
    id: 'brindes-convite-flutuante',
    page,
    out: 'convite-flutuante',
    url: '/',
    modules,
    data: TIERS,
    waitFor: WIDGET,
    clip: (page) => areaOf(page, [WIDGET], 20),
  },
  {
    id: 'brindes-trilha-de-metas',
    page,
    out: 'trilha-de-metas',
    url: '/',
    modules,
    data: TIERS,
    waitFor: WIDGET,
    prepare: async (page, { locale }) => {
      await page.locator(WIDGET).getByText(t(locale, 'Ver todos os brindes', 'Ver todos los regalos')).first().click();
      await topModal(page).waitFor();
      await page.waitForTimeout(800);
    },
    clip: (page) => topModal(page),
  },
  {
    id: 'brindes-carrinho-falta-para-o-brinde',
    page,
    out: 'carrinho-falta-para-o-brinde',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    clip: cartSummary,
  },
  {
    id: 'brindes-brinde-liberado-no-carrinho',
    page,
    out: 'brinde-liberado-no-carrinho',
    url: '/comprar/',
    cart: [{ product: 5003, size: 'M', quantity: 2 }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    prepare: async (page) => {
      await page.waitForTimeout(800);
      await highlight(page, CART_JOURNEY, { step: 1 });
    },
    clip: cartSummary,
  },
  {
    id: 'brindes-recompensa-liberada',
    page,
    out: 'recompensa-liberada',
    url: '/comprar/',
    cart: [{ product: 5003, size: 'M', quantity: 2 }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    prepare: async (page, { locale }) => {
      await page.locator(CART_JOURNEY).getByText(t(locale, 'Faltam', 'Faltan')).first().click();
      await page.waitForTimeout(1000);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Escolher meu presente', 'Elegir mi regalo') }).first(), { step: 2 });
    },
    clip: (page) => topModal(page),
  },
  {
    id: 'brindes-escolher-o-brinde',
    page,
    out: 'escolher-o-brinde',
    url: '/comprar/',
    cart: [{ product: 5003, size: 'M', quantity: 2 }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    prepare: async (page, { locale }) => {
      await openChoice(page, locale);
      await highlight(page, page.getByText(t(locale, 'Body Canelado Branco', 'Body Acanalado Blanco')).first().locator('xpath=..'), { step: 3 });
    },
    clip: (page) => topModal(page),
  },
  {
    id: 'brindes-escolher-o-tamanho',
    page,
    out: 'escolher-o-tamanho',
    url: '/comprar/',
    cart: [{ product: 5003, size: 'M', quantity: 2 }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    prepare: async (page, { locale }) => {
      await claimBody(page, locale);
      await highlight(page, page.getByRole('radio', { name: 'M', exact: true }).first(), { step: 4 });
      await highlight(page, page.getByRole('button', { name: t(locale, 'Resgatar grátis', 'Canjear gratis') }).last(), { step: 5 });
    },
    clip: (page) => topModal(page),
  },
  {
    id: 'brindes-recompensa-desbloqueada',
    page,
    out: 'recompensa-desbloqueada',
    url: '/comprar/',
    cart: [{ product: 5003, size: 'M', quantity: 2 }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    prepare: async (page, { locale }) => {
      await claimBody(page, locale);
      await page.getByRole('button', { name: t(locale, 'Resgatar grátis', 'Canjear gratis') }).last().click();
      await page.waitForTimeout(3000);
    },
    clip: (page) => topModal(page),
  },
  {
    id: 'brindes-brinde-no-carrinho',
    page,
    out: 'brinde-no-carrinho',
    url: '/comprar/',
    cart: [{ product: 5003, size: 'M', quantity: 2 }],
    modules,
    data: TIERS,
    waitFor: CART_JOURNEY,
    prepare: async (page, { locale }) => {
      await claimBody(page, locale);
      await page.getByRole('button', { name: t(locale, 'Resgatar grátis', 'Canjear gratis') }).last().click();
      await page.waitForTimeout(3000);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1200);
    },
    clip: (page) => areaOf(page, ['.cart-page-list'], 20),
  },
  {
    id: 'brindes-brinde-automatico',
    page,
    out: 'brinde-automatico',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M', quantity: 2 }, { product: 5003, size: 'M' }],
    modules,
    data: { gifts: ['value_499_auto'] },
    waitFor: CART_JOURNEY,
    prepare: async (page) => {
      await topModal(page).waitFor({ timeout: 10000 });
      await page.waitForTimeout(2000);
    },
    clip: (page) => topModal(page),
  },
  {
    id: 'brindes-compre-e-ganhe-na-vitrine',
    page,
    out: 'compre-e-ganhe-na-vitrine',
    url: ({ locale }) => categoryUrl(locale),
    modules,
    data: { gifts: ['buy_dress'] },
    waitFor: '[data-slot-item*="gifts-highlight"]',
    clip: (page) => areaOf(page, ['[data-product-id="5001"]', '[data-product-id="5002"]'], 20),
  },
  {
    id: 'brindes-compre-e-ganhe-na-pagina-do-produto',
    page,
    out: 'compre-e-ganhe-na-pagina-do-produto',
    url: ({ locale }) => productUrl(5001, locale),
    modules: { gifts: { hide_widget: true } },
    data: { gifts: ['buy_dress'] },
    waitFor: '[data-slot-item*="gifts-offer"]',
    clip: (page) => areaOf(page, ['.pdp-gallery > :last-child', '.pdp-thumbs', '.pdp-info .breadcrumb', '.pdp-shipping'], 20),
  },
  {
    id: 'brindes-compre-e-ganhe-resgatar',
    page,
    out: 'compre-e-ganhe-resgatar',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules: { gifts: { hide_widget: true } },
    data: { gifts: ['buy_dress'] },
    prepare: async (page, { locale }) => {
      await topModal(page).waitFor({ timeout: 10000 });
      await page.waitForTimeout(800);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Resgatar grátis', 'Canjear gratis') }).last(), { step: 1 });
    },
    clip: (page) => topModal(page),
  },
];
