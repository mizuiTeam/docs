// Prints da loja: programa de pontos (cashback). O comprador vê quanto ganha em cada produto, abre o
// widget, entra com o e-mail, confere o saldo, gera um cupom com os pontos e acompanha o extrato.
import { TOKEN, VALID_CODE } from '../mock/cashbacks.mjs';
import { areaOf, categoryUrl, highlight, productUrl, settle, t } from '../helpers.mjs';
import { CUSTOMERS } from '../../cashing-prints/mock/data.mjs';

// A sessão do widget (features/cashbacks/core/auth.ts): com o token, o comprador já está logado
const TOKEN_KEY = '@cashing:cashbacks:token';
const logged = { local: { [TOKEN_KEY]: TOKEN } };
const EMAIL = CUSTOMERS[0].email;

// Configuração do painel (Personalizar): cores padrão, 1 ponto por real pago, cada ponto vale R$ 0,10
const config = ({ locale }) => ({
  cashbacks: {
    enabled: true,
    coin_name: t(locale, 'Pontos', 'Puntos'),
    coin_value: 0.1,
    primary_color: '#FB4C90',
    secondary_color: '#D81D66',
    text_color: '#FEE4EE',
    widget_position: 'right',
    minimum_points_to_redeem: 10,
    minimum_days_to_redeem: 10,
  },
});

// As imagens do widget (moeda, moeda de sucesso, sacola) vêm do CDN: aqui viram desenhos locais
const COIN = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#F5B82E"/><circle cx="50" cy="50" r="38" fill="#FFD25E" stroke="#E09E12" stroke-width="4"/><path d="M50 26l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#E09E12"/></svg>`;
const BAG = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 100 100"><rect x="22" y="36" width="56" height="48" rx="6" fill="#FB4C90"/><path d="M36 36v-6a14 14 0 0 1 28 0v6" fill="none" stroke="#D81D66" stroke-width="5"/><rect x="46" y="36" width="8" height="48" fill="#FEE4EE"/></svg>`;

async function withWidgetImages(page) {
  await page.route('https://static.cashing.com.br/assets/cashbacks/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/svg+xml', body: route.request().url().includes('gift_bag') ? BAG : COIN }),
  );
  await page.reload();
  await settle(page, 800);
}

const coinButton = (page) => page.locator('button:has(img[alt="Coin"])').first();
const byText = (page, text) => page.getByText(text, { exact: true }).first();

async function openWidget(page) {
  await withWidgetImages(page);
  await coinButton(page).click();
  await settle(page, 800);
}

async function signInEmail(page, locale) {
  await openWidget(page);
  await page.getByRole('button', { name: t(locale, 'Entrar com e-mail', 'Ingresar con correo electrónico'), exact: true }).click();
  await settle(page, 600);
  await page.getByPlaceholder(t(locale, 'Digite seu e-mail', 'Ingresa tu correo')).fill(EMAIL);
}

const submitEmail = (page, locale) => page.getByRole('button', { name: t(locale, 'Entrar com e-mail', 'Ingresar con correo'), exact: true }).last();
const verifyButton = (page) => page.getByRole('button', { name: 'Validar código', exact: true }).last();

async function verifyStep(page, locale) {
  await signInEmail(page, locale);
  await submitEmail(page, locale).click();
  await settle(page, 800);
}

async function generateStep(page, locale) {
  await openWidget(page);
  await byText(page, t(locale, 'Gerar cupom', 'Generar cupón')).click();
  await settle(page, 800);
  await pointsInput(page, locale).fill('150');
  await settle(page, 300);
}

const pointsInput = (page, locale) => page.getByPlaceholder(t(locale, 'Quantos Pontos deseja aplicar?', '¿Cuántos Puntos deseas aplicar?'));
const generateButton = (page, locale) => page.getByRole('button', { name: t(locale, 'Gerar cupom', 'Generar cupón'), exact: true }).last();

// O popup abre à direita, acima do botão flutuante: o recorte pega os dois
const POPUP = { x: 970, y: 30, width: 396, height: 790 };
const popupClip = () => POPUP;

const base = { page: 'cashback', modules: config };
const badge = (page) => page.getByText(/de cashback|de reembolso/).first();

export const shots = [
  {
    ...base,
    id: 'cashback-selo-na-vitrine',
    out: 'selo-ganhe-cashback-na-vitrine',
    url: ({ locale }) => categoryUrl(locale),
    prepare: async (page) => {
      await withWidgetImages(page);
      await highlight(page, badge(page), { padding: 4 });
    },
    clip: (page) => areaOf(page, [page.locator('[data-product-id]').nth(0), page.locator('[data-product-id]').nth(3)], 20),
  },
  {
    ...base,
    id: 'cashback-selo-na-pagina-do-produto',
    out: 'selo-ganhe-cashback-no-produto',
    url: ({ locale }) => productUrl(5001, locale),
    prepare: async (page) => {
      await withWidgetImages(page);
      await highlight(page, badge(page), { padding: 4 });
    },
    clip: (page) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form'], 24),
  },
  {
    ...base,
    id: 'cashback-botao-flutuante',
    out: 'botao-flutuante',
    url: '/',
    prepare: async (page) => {
      await withWidgetImages(page);
      await highlight(page, coinButton(page), { step: 1, padding: 4 });
    },
    clip: () => ({ x: 866, y: 470, width: 500, height: 350 }),
  },
  {
    ...base,
    id: 'cashback-widget-sem-login',
    out: 'widget-aberto-sem-login',
    url: '/',
    prepare: async (page, { locale }) => {
      await openWidget(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Entrar com e-mail', 'Ingresar con correo electrónico'), exact: true }), { step: 2 });
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-entrar-com-email',
    out: 'entrar-com-email',
    url: '/',
    prepare: async (page, { locale }) => {
      await signInEmail(page, locale);
      await highlight(page, submitEmail(page, locale), { step: 3 });
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-digitar-codigo',
    out: 'digitar-codigo-de-acesso',
    url: '/',
    prepare: async (page, { locale }) => {
      await verifyStep(page, locale);
      await page.getByPlaceholder(t(locale, 'Digite o código', 'Ingresa el código')).fill(VALID_CODE);
      await highlight(page, verifyButton(page), { step: 4 });
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-codigo-invalido',
    out: 'codigo-de-acesso-invalido',
    url: '/',
    prepare: async (page, { locale }) => {
      await verifyStep(page, locale);
      await page.getByPlaceholder(t(locale, 'Digite o código', 'Ingresa el código')).fill('111111');
      await verifyButton(page).click();
      await settle(page, 600);
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-saldo',
    out: 'saldo-check-in-e-missoes',
    url: '/',
    storage: logged,
    prepare: openWidget,
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-check-in',
    out: 'check-in-do-dia',
    url: '/',
    storage: logged,
    prepare: async (page) => {
      await openWidget(page);
      await highlight(page, byText(page, 'Realizar check-in'), { step: 1, padding: 10 });
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-gerar-cupom',
    out: 'gerar-cupom-com-pontos',
    url: '/',
    storage: logged,
    prepare: async (page, { locale }) => {
      await generateStep(page, locale);
      await highlight(page, pointsInput(page, locale), { step: 1 });
      await highlight(page, generateButton(page, locale), { step: 2 });
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-cupom-gerado',
    out: 'cupom-gerado',
    url: '/',
    storage: logged,
    prepare: async (page, { locale }) => {
      await generateStep(page, locale);
      await generateButton(page, locale).click();
      await settle(page, 1200);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Copiar cupom', 'Copiar cupón') }).first(), { step: 3 });
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-extrato',
    out: 'extrato-de-pontos',
    url: '/',
    storage: logged,
    prepare: async (page, { locale }) => {
      await openWidget(page);
      await byText(page, t(locale, 'Extrato de Pontos', 'Extracto de Puntos')).click();
      await settle(page, 800);
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-ganhar-mais',
    out: 'ganhar-mais-pontos',
    url: '/',
    storage: logged,
    prepare: async (page, { locale }) => {
      await openWidget(page);
      await byText(page, t(locale, 'Ganhe mais Pontos', 'Gana más Puntos')).click();
      await settle(page, 800);
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-extrato-vazio',
    out: 'extrato-vazio',
    url: '/',
    storage: logged,
    data: { balance: 0 },
    prepare: async (page, { locale }) => {
      await openWidget(page);
      await byText(page, t(locale, 'Extrato de Pontos', 'Extracto de Puntos')).click();
      await settle(page, 800);
    },
    clip: popupClip,
  },
  {
    ...base,
    id: 'cashback-carrinho',
    out: 'saldo-e-pontos-no-carrinho',
    url: '/comprar/',
    storage: logged,
    cart: [{ product: 5001, size: 'M' }, { product: 5007 }],
    prepare: async (page, { locale }) => {
      await withWidgetImages(page);
      await highlight(page, byText(page, t(locale, 'Usar agora', 'Usar ahora')), { step: 1 });
    },
    clip: (page) => areaOf(page, ['.cart-totals-container'], 16),
  },
  {
    ...base,
    id: 'cashback-carrinho-usar-agora',
    out: 'usar-saldo-no-carrinho',
    url: '/comprar/',
    storage: logged,
    cart: [{ product: 5001, size: 'M' }, { product: 5007 }],
    prepare: async (page, { locale }) => {
      await withWidgetImages(page);
      await byText(page, t(locale, 'Usar agora', 'Usar ahora')).click();
      await settle(page, 800);
    },
    // O popup abre ao lado do resumo do carrinho, sem cobrir o subtotal
    clip: () => ({ x: 500, y: 100, width: 766, height: 620 }),
  },
  {
    ...base,
    id: 'cashback-saldo-celular',
    out: 'saldo-no-celular',
    viewport: 'mobile',
    url: '/',
    storage: logged,
    prepare: openWidget,
  },
];
