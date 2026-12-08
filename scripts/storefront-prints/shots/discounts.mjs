// Prints da loja: descontos (progressivo, leve X pague Y e no subtotal), do ponto de vista de quem
// compra: a etiqueta na vitrine e na foto, o bloco de faixas na página do produto, a regra e a
// barra de progresso no carrinho.
import { areaOf, categoryUrl, highlight, openMiniCart, productUrl, t } from '../helpers.mjs';

const page = 'descontos';
// Cores das etiquetas salvas no Personalizar do módulo e o bloco antes do botão Comprar
const modules = { discounts: { primary_color: '#2B2622', secondary_color: '#FFFFFF', product_page_position: 'before_buy' } };

const PRODUCT_CARD = '[data-component="discount-product-page-card"]';
const RULE_MODAL = '[class*="mi-w-[420px]"]';
// O bloco de descontos do carrinho (barra de progresso), montado antes do subtotal
const CART_TOTALS = '.cart-totals-container';

/** Recorte do resumo do carrinho: do subtotal até a barra do desconto */
const cartSummary = (page) => areaOf(page, ['[data-store="cart-subtotal"]', `${CART_TOTALS} [data-slot-item]`], 20);
// Gaveta do carrinho do cabeçalho até o "Ver regra": o subtotal da loja de exemplo não aplica o desconto
const drawerDiscount = async (page, { locale }) => {
  const head = await page.locator('#modal-cart .drawer-head').boundingBox();
  const rule = await page.locator('#modal-cart').getByText(t(locale, 'Ver regra', 'Ver regla')).first().boundingBox();
  return { x: head.x, y: head.y, width: head.width, height: rule.y + rule.height + 20 - head.y };
};

export const shots = [
  {
    id: 'descontos-etiqueta-na-vitrine',
    page,
    out: 'etiqueta-na-vitrine',
    url: ({ locale }) => categoryUrl(locale),
    modules,
    data: { discounts: ['progressive'] },
    waitFor: '[data-component="discount-tag-container"]',
    clip: (page) => areaOf(page, ['[data-product-id="5001"]', '[data-product-id="5004"]'], 20),
  },
  {
    id: 'descontos-faixas-na-pagina-do-produto',
    page,
    out: 'faixas-na-pagina-do-produto',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    data: { discounts: ['progressive'] },
    waitFor: PRODUCT_CARD,
    clip: (page) => areaOf(page, ['.pdp-gallery', '.pdp-info .breadcrumb', PRODUCT_CARD, '.js-product-variants'], 20),
  },
  {
    id: 'descontos-escolher-faixa',
    page,
    out: 'escolher-faixa',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    data: { discounts: ['progressive'] },
    waitFor: PRODUCT_CARD,
    prepare: async (page, { locale }) => {
      const tier = page.locator(`${PRODUCT_CARD} button`, { hasText: t(locale, 'Leve 3', 'Lleva 3') }).first();
      await tier.click();
      await page.waitForTimeout(400);
      await highlight(page, tier, { step: 1 });
      await highlight(page, '.js-addtocart', { step: 2 });
    },
    clip: (page) => areaOf(page, ['.pdp-info .breadcrumb', PRODUCT_CARD, '#product_form'], 20),
  },
  {
    id: 'descontos-regra-do-desconto',
    page,
    out: 'regra-do-desconto',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    data: { discounts: ['progressive'] },
    waitFor: PRODUCT_CARD,
    prepare: async (page, { locale }) => {
      await page.locator(`${PRODUCT_CARD} button`, { hasText: t(locale, 'Ver regra', 'Ver regla') }).first().click();
      await page.locator(RULE_MODAL).first().waitFor();
    },
    clip: (page) => areaOf(page, [RULE_MODAL], 24),
  },
  {
    id: 'descontos-carrinho-falta-para-o-desconto',
    page,
    out: 'carrinho-falta-para-o-desconto',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules,
    data: { discounts: ['progressive'] },
    waitFor: `${CART_TOTALS} [data-slot-item]`,
    clip: cartSummary,
  },
  {
    id: 'descontos-carrinho-desconto-conquistado',
    page,
    out: 'carrinho-desconto-conquistado',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M', quantity: 2 }, { product: 5002, size: 'M' }, { product: 5007, size: 'P' }],
    modules,
    data: { discounts: ['progressive'] },
    waitFor: `${CART_TOTALS} [data-slot-item]`,
    clip: cartSummary,
  },
  {
    id: 'descontos-carrinho-nao-acumula-com-cupom',
    page,
    out: 'carrinho-nao-acumula-com-cupom',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M', quantity: 2 }],
    modules,
    data: { discounts: ['progressive_no_coupon'] },
    waitFor: `${CART_TOTALS} [data-slot-item]`,
    prepare: async (page, { locale }) => {
      // O cupom aplicado aparece no carrinho como nos temas da Nuvemshop (`.cart-coupon-name`)
      await page.evaluate((label) => {
        window.LS.cart.coupon = { code: 'BEMVINDO10' };
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `<span>${label}</span><span class="cart-coupon-name">BEMVINDO10</span>`;
        document.querySelector('[data-store="cart-subtotal"]').after(row);
      }, t(locale, 'Cupom', 'Cupón'));
      await page.waitForTimeout(1200);
    },
    clip: cartSummary,
  },
  {
    id: 'descontos-leve-pague-na-pagina-do-produto',
    page,
    out: 'leve-pague-na-pagina-do-produto',
    url: ({ locale }) => productUrl(5004, locale),
    modules,
    data: { discounts: ['buy_x_get_y'] },
    waitFor: PRODUCT_CARD,
    clip: (page) => areaOf(page, ['.pdp-gallery', '.pdp-info .breadcrumb', PRODUCT_CARD, '#product_form'], 20),
  },
  {
    id: 'descontos-leve-pague-no-carrinho',
    page,
    out: 'leve-pague-no-carrinho',
    url: '/',
    cart: [{ product: 5004, size: 'M', quantity: 2 }],
    modules,
    data: { discounts: ['buy_x_get_y'] },
    prepare: async (page) => {
      await openMiniCart(page);
      await page.locator('#modal-cart [data-slot-item]').first().waitFor();
      await page.waitForTimeout(600);
    },
    clip: drawerDiscount,
  },
  {
    id: 'descontos-leve-pague-conquistado-no-carrinho',
    page,
    out: 'leve-pague-conquistado-no-carrinho',
    url: '/',
    cart: [{ product: 5004, size: 'M', quantity: 2 }, { product: 5008, size: 'M' }],
    modules,
    data: { discounts: ['buy_x_get_y'] },
    prepare: async (page) => {
      await openMiniCart(page);
      await page.locator('#modal-cart [data-slot-item]').first().waitFor();
      await page.waitForTimeout(600);
    },
    clip: drawerDiscount,
  },
  {
    id: 'descontos-subtotal-falta-no-carrinho',
    page,
    out: 'subtotal-falta-no-carrinho',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules,
    data: { discounts: ['subtotal'] },
    waitFor: `${CART_TOTALS} [data-slot-item]`,
    clip: cartSummary,
  },
  {
    id: 'descontos-subtotal-conquistado-no-carrinho',
    page,
    out: 'subtotal-conquistado-no-carrinho',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M', quantity: 2 }, { product: 5003, size: 'M' }],
    modules,
    data: { discounts: ['subtotal'] },
    waitFor: `${CART_TOTALS} [data-slot-item]`,
    clip: cartSummary,
  },
];
