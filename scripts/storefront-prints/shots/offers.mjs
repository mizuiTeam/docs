// Prints da loja: compre junto. Na página do produto, o kit (com o produto da página e desconto) e
// as sugestões avulsas; no carrinho e no mini-carrinho, o carrossel de ofertas.
import { areaOf, highlight, openMiniCart, productUrl, settle, t } from '../helpers.mjs';
import { cartOffer, kitOffer, offer, offerProduct } from '../mock/offers.mjs';

const titles = (locale) => ({
  product_kit_title: t(locale, 'Compre junto', 'Comprar juntos'),
  product_title: t(locale, 'Quem viu este produto também levou', 'Quien vio este producto también llevó'),
  cart_title: t(locale, 'Aproveite e leve também', 'Aprovechá y llevá también'),
});

// Cores escolhidas no painel para combinar com a loja (terracota do tema)
const BRAND = ({ locale }) => ({
  offers: { ...titles(locale), primary_color: '#8a5a44', secondary_color: '#6f4634', text_color: '#ffffff', ui_theme: 'modern' },
});
// O visual clássico, com as cores padrão do painel
const CLASSIC = ({ locale }) => ({ offers: { ...titles(locale), ui_theme: 'classic' } });

/** Sugestões avulsas na página do produto: uma com variação, uma esgotada, uma de tamanho único */
const suggestions = (trigger, locale) =>
  trigger === 'cart'
    ? [cartOffer(locale)]
    : [offer({ id: 303, name: 'Quem viu também levou', discount: 5, products: [offerProduct(5007, locale), offerProduct(5006, locale), offerProduct(5012, locale)] })];

/** Kit da página do produto e, no carrinho, as sugestões avulsas */
const kitAndCart = (trigger, locale) => (trigger === 'cart' ? [cartOffer(locale)] : [kitOffer(locale)]);

/**
 * O kit soma o produto da página lendo `price_number_raw` (centavos) do `data-variants` do tema.
 * O tema da loja fictícia só publica `price_number`; aqui a página ganha o campo e recarrega, antes
 * de o widget ler o produto.
 */
async function withRawPrices(page) {
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      const product = document.getElementById('single-product');
      if (!product) return;
      const variants = JSON.parse(product.getAttribute('data-variants') || '[]');
      product.setAttribute('data-variants', JSON.stringify(variants.map((v) => ({ ...v, price_number_raw: Math.round(v.price_number * 100) }))));
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload();
  await page.locator('.CA_offers_product').waitFor();
  await settle(page, 600);
}

const modal = (page) => areaOf(page, ['[class*="mi-max-w-[400px]"]'], 16);
const pdpArea = (page) => areaOf(page, ['#product_form', '.CA_offers_product'], 24);
const buttonIn = (page, scope, pt, es, locale) => page.locator(scope).getByRole('button', { name: t(locale, pt, es) }).first();

export const shots = [
  // 1. O kit na página do produto
  {
    id: 'compre-junto-produto-kit',
    page: 'compre-junto',
    out: 'kit-pagina-produto',
    url: ({ locale }) => productUrl(5001, locale),
    modules: BRAND,
    data: { offers: kitAndCart },
    waitFor: '.CA_offers_product',
    prepare: async (page, { locale }) => {
      await withRawPrices(page);
      await highlight(page, buttonIn(page, '.CA_offers_product', 'Adicionar ao carrinho', 'Añadir al carrito', locale), { step: 1 });
    },
    clip: pdpArea,
  },
  {
    id: 'compre-junto-kit-modal',
    page: 'compre-junto',
    out: 'kit-escolher-variacoes',
    url: ({ locale }) => productUrl(5001, locale),
    modules: BRAND,
    data: { offers: kitAndCart },
    waitFor: '.CA_offers_product',
    prepare: async (page, { locale }) => {
      await withRawPrices(page);
      await buttonIn(page, '.CA_offers_product', 'Adicionar ao carrinho', 'Añadir al carrito', locale).click();
      await page.locator('[class*="mi-max-w-[400px]"]').waitFor();
      await settle(page, 500);
      await highlight(page, buttonIn(page, '[class*="mi-max-w-[400px]"]', 'Comprar com 10% de desconto', 'Comprar con 10% descuento', locale), { step: 2 });
    },
    clip: modal,
  },
  {
    id: 'compre-junto-kit-no-carrinho',
    page: 'compre-junto',
    out: 'kit-adicionado-mini-carrinho',
    url: ({ locale }) => productUrl(5001, locale),
    modules: BRAND,
    data: { offers: kitAndCart },
    waitFor: '.CA_offers_product',
    prepare: async (page, { locale }) => {
      await withRawPrices(page);
      await buttonIn(page, '.CA_offers_product', 'Adicionar ao carrinho', 'Añadir al carrito', locale).click();
      await page.locator('[class*="mi-max-w-[400px]"]').waitFor();
      await buttonIn(page, '[class*="mi-max-w-[400px]"]', 'Comprar com 10% de desconto', 'Comprar con 10% descuento', locale).click();
      await page.locator('[class*="mi-max-w-[400px]"]').waitFor({ state: 'detached' });
      await settle(page, 800);
      await openMiniCart(page);
      await settle(page, 1500);
    },
    clip: (page) => page.locator('.drawer-panel'),
  },

  // 2. Sugestões avulsas na página do produto
  {
    id: 'compre-junto-produto-sugestoes',
    page: 'compre-junto',
    out: 'sugestoes-pagina-produto',
    url: ({ locale }) => productUrl(5001, locale),
    modules: BRAND,
    data: { offers: suggestions },
    waitFor: '.CA_offers_product',
    prepare: (page, { locale }) => highlight(page, buttonIn(page, '.CA_offers_product', 'Escolher a variação', 'Elegir la variante', locale), { step: 1 }),
    clip: pdpArea,
  },
  {
    id: 'compre-junto-variacao-modal',
    page: 'compre-junto',
    out: 'sugestao-escolher-tamanho',
    url: ({ locale }) => productUrl(5001, locale),
    modules: BRAND,
    data: { offers: suggestions },
    waitFor: '.CA_offers_product',
    prepare: async (page, { locale }) => {
      await buttonIn(page, '.CA_offers_product', 'Escolher a variação', 'Elegir la variante', locale).click();
      const dialog = page.locator('[class*="mi-max-w-[400px]"]');
      await dialog.waitFor();
      await dialog.getByRole('button', { name: 'M', exact: true }).click();
      await settle(page, 300);
      await highlight(page, dialog.getByRole('button', { name: 'M', exact: true }), { step: 2 });
      await highlight(page, buttonIn(page, '[class*="mi-max-w-[400px]"]', 'Adicionar ao carrinho', 'Añadir al carrito', locale), { step: 3 });
    },
    clip: modal,
  },

  // 3. No carrinho: o carrossel de ofertas
  {
    id: 'compre-junto-carrinho',
    page: 'compre-junto',
    out: 'ofertas-no-carrinho',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules: BRAND,
    data: { offers: kitAndCart },
    waitFor: '.mi-embla',
    prepare: (page, { locale }) => highlight(page, buttonIn(page, '.cart-totals-container', 'Adicionar ao carrinho', 'Añadir al carrito', locale), { step: 1 }),
    clip: (page) => areaOf(page, ['.cart-totals-container'], 16),
  },
  {
    id: 'compre-junto-carrinho-adicionada',
    page: 'compre-junto',
    out: 'oferta-adicionada-com-desconto',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules: BRAND,
    data: { offers: kitAndCart },
    waitFor: '.mi-embla',
    prepare: async (page, { locale }) => {
      await buttonIn(page, '.cart-totals-container', 'Adicionar ao carrinho', 'Añadir al carrito', locale).click();
      await page.locator('.cart-item[data-store="cart-item-5012"]').waitFor();
      await settle(page, 1500);
    },
    clip: (page) => areaOf(page, ['.cart-page-list', '.cart-totals-container'], 16),
  },
  {
    id: 'compre-junto-mini-carrinho',
    page: 'compre-junto',
    out: 'ofertas-no-mini-carrinho',
    url: ({ locale }) => productUrl(5003, locale),
    cart: [{ product: 5001, size: 'M' }],
    modules: BRAND,
    data: { offers: (trigger, locale) => (trigger === 'cart' ? [cartOffer(locale)] : []) },
    prepare: async (page) => {
      await openMiniCart(page);
      await page.locator('#modal-cart .mi-embla').waitFor();
      await settle(page, 600);
    },
    clip: (page) => page.locator('.drawer-panel'),
  },

  // 4. Personalizar: o visual clássico, com as cores padrão do painel
  {
    id: 'compre-junto-classico-produto',
    page: 'compre-junto',
    out: 'visual-classico-pagina-produto',
    url: ({ locale }) => productUrl(5001, locale),
    modules: CLASSIC,
    data: { offers: kitAndCart },
    waitFor: '.CA_offers_product',
    prepare: withRawPrices,
    clip: pdpArea,
  },
  {
    id: 'compre-junto-classico-carrinho',
    page: 'compre-junto',
    out: 'visual-classico-carrinho',
    url: '/comprar/',
    cart: [{ product: 5001, size: 'M' }],
    modules: CLASSIC,
    data: { offers: kitAndCart },
    waitFor: '.cart-totals-container h4',
    clip: (page) => areaOf(page, ['.cart-totals-container'], 16),
  },

  // 5. Celular: as ofertas no mini-carrinho
  {
    id: 'compre-junto-celular-mini-carrinho',
    page: 'compre-junto',
    out: 'ofertas-mini-carrinho-celular',
    viewport: 'mobile',
    url: ({ locale }) => productUrl(5003, locale),
    cart: [{ product: 5001, size: 'M' }],
    modules: BRAND,
    data: { offers: (trigger, locale) => (trigger === 'cart' ? [cartOffer(locale)] : []) },
    prepare: async (page) => {
      await openMiniCart(page);
      await page.locator('#modal-cart .mi-embla').waitFor();
      await settle(page, 600);
    },
  },
];
