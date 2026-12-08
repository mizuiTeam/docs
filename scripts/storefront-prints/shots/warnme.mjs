// Prints da loja: avise-me quando chegar (botão no tamanho esgotado e no card esgotado, o formulário,
// o aviso de campo inválido e a confirmação).
import { areaOf, categoryUrl, highlight, productUrl, t } from '../helpers.mjs';

const PAGE = 'avise-me';

/** Configuração do módulo como o painel publica (cores, ícone, WhatsApp e mensagens do formulário) */
const modules = ({ locale }) => ({
  warnme: {
    button_text: '',
    button_icon: true,
    form_request_whatsapp: true,
    form_message: t(
      locale,
      'Deixe seu contato e avisamos assim que o produto voltar ao estoque.',
      'Dejanos tu contacto y te avisamos cuando el producto vuelva a estar disponible.',
    ),
    form_finish_message: t(
      locale,
      'Pronto! Você vai receber um e-mail e uma mensagem no WhatsApp quando o produto chegar.',
      '¡Listo! Vas a recibir un correo y un mensaje de WhatsApp cuando el producto llegue.',
    ),
    color_primary: '#2B2622',
    color_secondary: '#FFFFFF',
    button_border_radius: '10px',
  },
});

// Tamanho G do Vestido Midi Floral, esgotado no catálogo (L na loja em espanhol)
const soldOutSize = (locale) => t(locale, 'G', 'L');

const productButton = (page) => page.locator('#CA_warnme_product_button');
const dialogBox = (page) => page.locator('.CA_warnme_dialog > div');

/** Escolhe o tamanho esgotado na página do produto */
async function pickSoldOutSize(page, locale) {
  await page.locator(`.variant-option[data-option="${soldOutSize(locale)}"]`).click();
  await productButton(page).and(page.locator(':not(.CA_warnme_product_button--hidden)')).waitFor();
  await page.waitForTimeout(300);
}

/** Abre o formulário pelo botão da página do produto */
async function openForm(page, locale) {
  await pickSoldOutSize(page, locale);
  await productButton(page).click();
  await dialogBox(page).waitFor();
  await page.waitForTimeout(300);
}

async function fillForm(page, { name = 'Juliana Costa', email = 'juliana.costa@exemplo.com', phone = '11900004321' } = {}) {
  await page.locator('input[name="CA_warnme_name"]').fill(name);
  await page.locator('input[name="CA_warnme_whatsapp"]').pressSequentially(phone);
  await page.locator('input[name="CA_warnme_mail"]').fill(email);
}

const productArea = (page) => areaOf(page, ['[data-store^="product-name-"]', '#product_form', productButton(page)], 24);
const dialogArea = (page) => areaOf(page, [dialogBox(page)], 28);

export const shots = [
  {
    id: `${PAGE}-botao-no-tamanho-esgotado`,
    page: PAGE,
    out: 'botao-avise-me-no-tamanho-esgotado',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, { locale }) => {
      await pickSoldOutSize(page, locale);
      await highlight(page, page.locator(`.variant-option[data-option="${soldOutSize(locale)}"]`), { step: 1, padding: 4 });
      await highlight(page, productButton(page), { step: 2, padding: 4 });
    },
    clip: productArea,
  },
  {
    id: `${PAGE}-formulario`,
    page: PAGE,
    out: 'formulario-avise-me',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, { locale }) => {
      await openForm(page, locale);
      await fillForm(page);
      await highlight(page, page.locator('#CA_warnme_form button[type="submit"]'), { step: 1, padding: 4 });
    },
    clip: dialogArea,
  },
  {
    id: `${PAGE}-campo-invalido`,
    page: PAGE,
    out: 'aviso-de-campo-invalido',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, { locale }) => {
      await openForm(page, locale);
      await fillForm(page, { name: 'Ju' });
      await page.locator('#CA_warnme_form button[type="submit"]').click();
      await page.locator('.CA_warnme_form_error').filter({ hasText: /\S/ }).waitFor();
    },
    clip: dialogArea,
  },
  {
    id: `${PAGE}-confirmacao`,
    page: PAGE,
    out: 'pedido-de-aviso-confirmado',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, { locale }) => {
      await openForm(page, locale);
      await fillForm(page);
      await page.locator('#CA_warnme_form button[type="submit"]').click();
      await page.locator('.CA_warnme_success').waitFor();
    },
    clip: dialogArea,
  },
  {
    id: `${PAGE}-card-esgotado`,
    page: PAGE,
    out: 'botao-avise-me-no-card-esgotado',
    url: ({ locale }) => categoryUrl(locale),
    modules,
    prepare: async (page) => {
      const button = page.locator('[data-product-id="5006"] #CA_warnme_button');
      await button.waitFor();
      await button.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      await highlight(page, button, { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, ['[data-product-id="5005"]', '[data-product-id="5008"]'], 20),
  },
  {
    id: `${PAGE}-formulario-pelo-card`,
    page: PAGE,
    out: 'formulario-aberto-pelo-card',
    url: ({ locale }) => categoryUrl(locale),
    modules,
    prepare: async (page) => {
      const button = page.locator('[data-product-id="5006"] #CA_warnme_button');
      await button.click();
      await dialogBox(page).waitFor();
      await page.waitForTimeout(300);
    },
    clip: dialogArea,
  },
];
