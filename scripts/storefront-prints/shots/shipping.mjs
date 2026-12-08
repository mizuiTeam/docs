// Prints da loja: frete grátis. A barra aparece no topo (header), na página do produto e no
// carrinho, e mostra quanto falta para o frete grátis (ou fixo) até o comprador chegar lá.
import { areaOf, highlight, openMiniCart, productUrl, settle, t } from '../helpers.mjs';
import { shippingRule } from '../mock/shipping.mjs';

// Cores escolhidas no painel para combinar com a loja (terracota do tema)
const COLORS = {
  shipping_menu_color: '#8a5a44',
  shipping_menu_text_color: '#ffffff',
  shipping_menu_loading_color: 'rgba(255, 255, 255, 0.22)',
  shipping_cart_primary_color: '#8a5a44',
  shipping_cart_text_color: '#2b2622',
  shipping_product_primary_color: '#8a5a44',
  shipping_product_loading_color: '#8a5a44',
};
const ALL = { shipping: { shipping_menu: true, shipping_cart: true, shipping_product: true, ...COLORS } };

/**
 * O halo do caminhão do carrinho pulsa sem parar; com a animação parada para o print ele ficaria
 * como um anel cheio por cima do texto. O print mostra o instante em que o halo já sumiu.
 */
async function stillPulse(page) {
  await page.evaluate(() => {
    for (const host of document.querySelectorAll('*')) {
      const root = host.shadowRoot;
      if (!root || root.querySelector('style[data-print-still]')) continue;
      const style = document.createElement('style');
      style.dataset.printStill = '';
      style.textContent = '.CA_shipping_cart__icon_bar::after { display: none !important; }';
      root.appendChild(style);
    }
  });
}

/** O CEP consultado no modal (o widget usa o ViaCEP): um endereço público de São Paulo */
async function mockZipLookup(page) {
  await page.route('https://viacep.com.br/**', (route) =>
    route.fulfill({ json: { cep: '01310-100', logradouro: 'Avenida Paulista', localidade: 'São Paulo', uf: 'SP' } }),
  );
}

const header = (page) => areaOf(page, ['header.head-main'], 0);
const cartSummary = async (page) => {
  await stillPulse(page);
  return areaOf(page, ['.cart-totals-container'], 16);
};

const REGIONAL = [shippingRule({ type: 'free', value: 199, region: 'only_region', locales: [{ type: 'region', value: 'Sudeste', value2: '' }] })];
const STEPS = [shippingRule({ type: 'fixed', value: 150, fixed: 9.9 }), shippingRule({ type: 'free', value: 299 })];

export const shots = [
  // 1. Carrinho vazio: a barra do topo anuncia a condição
  { id: 'frete-topo-carrinho-vazio', page: 'frete', out: 'barra-topo-carrinho-vazio', url: '/', modules: ALL, waitFor: '.CA_shipping_header', clip: header },

  // 2. Com produto no carrinho: o topo mostra quanto falta
  { id: 'frete-topo-falta', page: 'frete', out: 'barra-topo-quanto-falta', url: ({ locale }) => productUrl(5001, locale), cart: [{ product: 5003 }], modules: ALL, waitFor: '.CA_shipping_header', clip: header },

  // 3. Na página do produto: a barra de progresso abaixo do preço
  {
    id: 'frete-produto-falta',
    page: 'frete',
    out: 'barra-pagina-produto',
    url: ({ locale }) => productUrl(5001, locale),
    cart: [{ product: 5003 }],
    modules: ALL,
    waitFor: '.CA_shipping_product',
    prepare: (page) => highlight(page, '.CA_shipping_product', { padding: 8 }),
    clip: (page) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form'], 24),
  },

  // 4. No carrinho: a barra com o caminhão no ponto do progresso
  { id: 'frete-carrinho-falta', page: 'frete', out: 'barra-carrinho-quanto-falta', url: '/comprar/', cart: [{ product: 5001, size: 'M' }], modules: ALL, waitFor: '.CA_shipping_cart', clip: cartSummary },

  // 5. O comprador adiciona mais um produto e passa do valor mínimo
  {
    id: 'frete-produto-comprar',
    page: 'frete',
    out: 'adicionar-produto-para-ganhar',
    url: ({ locale }) => productUrl(5001, locale),
    cart: [{ product: 5003 }],
    modules: ALL,
    waitFor: '.CA_shipping_product',
    prepare: (page) => highlight(page, '#product_form .js-addtocart', { step: 1 }),
    clip: (page) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form'], 24),
  },
  {
    id: 'frete-mini-carrinho-atingido',
    page: 'frete',
    out: 'frete-gratis-conquistado-mini-carrinho',
    url: ({ locale }) => productUrl(5001, locale),
    cart: [{ product: 5003 }],
    modules: ALL,
    waitFor: '.CA_shipping_product',
    prepare: async (page) => {
      await page.locator('#product_form .js-addtocart').click();
      await page.locator('#modal-cart.is-open').waitFor();
      await settle(page, 1200);
      await stillPulse(page);
    },
  },

  // 6. Carrinho que já passou do mínimo
  { id: 'frete-carrinho-atingido', page: 'frete', out: 'barra-carrinho-frete-gratis', url: '/comprar/', cart: [{ product: 5001, size: 'M' }, { product: 5003 }], modules: ALL, waitFor: '.CA_shipping_cart', clip: cartSummary },
  { id: 'frete-topo-atingido', page: 'frete', out: 'barra-topo-frete-gratis', url: '/comprar/', cart: [{ product: 5001, size: 'M' }, { product: 5003 }], modules: ALL, waitFor: '.CA_shipping_header', clip: header },

  // 7. Faixas: frete fixo de R$ 9,90 a partir de R$ 150 e grátis a partir de R$ 299
  { id: 'frete-carrinho-fixo', page: 'frete', out: 'barra-carrinho-frete-fixo', url: '/comprar/', cart: [{ product: 5009 }], modules: ALL, data: { shippingRules: STEPS }, waitFor: '.CA_shipping_cart', clip: cartSummary },
  { id: 'frete-carrinho-proxima-faixa', page: 'frete', out: 'barra-carrinho-proxima-faixa', url: '/comprar/', cart: [{ product: 5001, size: 'M' }], modules: ALL, data: { shippingRules: STEPS }, waitFor: '.CA_shipping_cart', clip: cartSummary },

  // 8. Regra por região: sem CEP, a barra convida a informar o CEP
  {
    id: 'frete-regiao-sem-cep',
    page: 'frete',
    out: 'barra-topo-informe-cep',
    url: '/',
    modules: ALL,
    data: { shippingRules: REGIONAL },
    waitFor: '.CA_shipping_header',
    prepare: (page) => highlight(page, '.CA_shipping_header__info', { step: 1, padding: 4 }),
    clip: header,
  },
  {
    id: 'frete-regiao-modal-cep',
    page: 'frete',
    out: 'modal-informar-cep',
    url: '/',
    modules: ALL,
    data: { shippingRules: REGIONAL },
    waitFor: '.CA_shipping_header',
    prepare: async (page) => {
      await page.locator('.CA_shipping_header').click();
      await page.locator('input[name="CA_zipcode"]').fill('01310100');
      await highlight(page, '.CA_shipping_dialog button[type="submit"]', { step: 2 });
    },
    clip: (page) => areaOf(page, ['.CA_shipping_dialog > div'], 16),
  },
  {
    id: 'frete-regiao-resultado',
    page: 'frete',
    out: 'modal-cep-condicao-encontrada',
    url: '/',
    modules: ALL,
    data: { shippingRules: REGIONAL },
    waitFor: '.CA_shipping_header',
    prepare: async (page) => {
      await mockZipLookup(page);
      await page.locator('.CA_shipping_header').click();
      await page.locator('input[name="CA_zipcode"]').fill('01310100');
      await page.locator('.CA_shipping_dialog button[type="submit"]').click();
      await page.locator('.CA_shipping_dialog b').first().waitFor();
    },
    clip: (page) => areaOf(page, ['.CA_shipping_dialog > div'], 16),
  },
  {
    id: 'frete-regiao-com-cep',
    page: 'frete',
    out: 'barra-topo-regiao-do-cep',
    url: ({ locale }) => productUrl(5001, locale),
    cart: [{ product: 5009 }],
    modules: ALL,
    data: { shippingRules: REGIONAL },
    storage: { local: { '@cashing:shipping:zipcode': JSON.stringify({ zipcode: '01310100', uf: 'SP', localidade: 'São Paulo' }) } },
    waitFor: '.CA_shipping_header',
    clip: header,
  },

  // 9. Personalizar: barra abaixo do menu, outra cor e frase escrita pelo lojista
  {
    id: 'frete-personalizado',
    page: 'frete',
    out: 'barra-personalizada-abaixo-do-menu',
    url: ({ locale }) => productUrl(5001, locale),
    cart: [{ product: 5003 }],
    modules: ({ locale }) => ({
      shipping: {
        ...ALL.shipping,
        shipping_menu_position: 'below',
        shipping_menu_color: '#1f6f5c',
        shipping_menu_loading_color: '#2f8f77',
        shipping_text_need_more_free: t(locale, 'Faltam só {{valor_restante}} para o seu frete grátis', 'Solo faltan {{valor_restante}} para tu envío gratis'),
      },
    }),
    waitFor: '.CA_shipping_header',
    clip: (page) => areaOf(page, ['header.head-main', '.CA_shipping_header'], 0),
  },

  // 10. Celular: a barra no mini-carrinho
  {
    id: 'frete-celular-mini-carrinho',
    page: 'frete',
    out: 'barra-mini-carrinho-celular',
    viewport: 'mobile',
    url: ({ locale }) => productUrl(5001, locale),
    cart: [{ product: 5001, size: 'M' }],
    modules: ALL,
    waitFor: '.CA_shipping_header',
    prepare: async (page) => {
      await openMiniCart(page);
      await stillPulse(page);
    },
  },
];
