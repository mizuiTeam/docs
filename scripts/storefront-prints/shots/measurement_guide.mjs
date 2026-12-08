// Prints da loja: tabela de medidas (página guia-de-medidas). A cliente abre o "Qual é o meu
// tamanho?" na página do produto, confere a tabela, descobre o tamanho pelas próprias medidas e
// escolhe; quando o produto não tem o tamanho dela, a loja sugere outro que tem.
import { areaOf, categoryUrl, highlight, productUrl, settle, t } from '../helpers.mjs';

const PAGE = 'guia-de-medidas';

// Personalizar: o rosa padrão do painel, o link depois das variações
const MODULES = {
  measurement_guide: {
    primary_color: '#FB4C90',
    secondary_color: '#D81D66',
    text_color: '#FEE4EE',
    align: 'left',
    hide_product_list: false,
    hide_product_page: false,
    product_position: 'after_variations',
    button_bold: true,
    icon_only: false,
  },
};

const FIND_SIZE = (locale) => t(locale, 'Qual é o meu tamanho?', '¿Cuál es mi talla?');
const DISCOVER = (locale) => t(locale, 'Descobrir tamanho', 'Descubrir talla');
const CHOOSE_M = (locale) => new RegExp(`^${t(locale, 'Escolher', 'Elegir')} M$`);

// O desenho de "como medir" que a tabela busca no CDN: uma silhueta com a fita na medida
const TAPE = { bust: 200, waist: 262, hip: 330 };
function illustration(url) {
  const key = Object.keys(TAPE).find((item) => url.includes(item));
  const tape = key
    ? `<ellipse cx="200" cy="${TAPE[key]}" rx="${key === 'waist' ? 62 : 80}" ry="14" fill="none" stroke="#FB4C90" stroke-width="6" stroke-dasharray="14 8"/>`
    : '<line x1="300" y1="150" x2="300" y2="560" stroke="#FB4C90" stroke-width="6" stroke-dasharray="14 8"/><path d="M288 150h24M288 560h24" stroke="#FB4C90" stroke-width="6"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="800" viewBox="0 0 400 800"><rect width="400" height="800" fill="#F5F5F5"/><circle cx="200" cy="90" r="42" fill="#E7D9D2"/><path d="M178 128h44v20c40 6 64 22 70 60l-8 70c-4 30-18 44-20 60l24 200H112l24-200c-2-16-16-30-20-60l-8-70c6-38 30-54 70-60z" fill="#E7D9D2"/><path d="M150 610h40v150h-40zM210 610h40v150h-40z" fill="#E7D9D2"/>${tape}</svg>`;
}

export async function drawIllustrations(page) {
  await page.route('https://static.cashing.com.br/assets/measurement_guide/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/svg+xml', body: illustration(route.request().url()) }),
  );
}

/** O painel do modal no computador (a coluna da mídia e a do conteúdo), com o "Feito com Mizui" */
const panel = (page) => page.getByRole('dialog').locator(':scope > div').first();
const modalArea = (page) => areaOf(page, [panel(page)], 20);

async function openGuide(page, locale) {
  await drawIllustrations(page);
  await page.getByRole('button', { name: FIND_SIZE(locale) }).click();
  await panel(page).getByRole('button', { name: DISCOVER(locale) }).or(panel(page).getByText('Medidas', { exact: true })).first().waitFor();
  await settle(page, 500);
}

const sizeButton = (page, label) => panel(page).getByRole('button', { name: label, exact: true });

/** Responde as perguntas do "Qual é o meu tamanho?" (busto, cintura, quadril) */
async function answer(page, locale, values) {
  await panel(page).getByRole('button', { name: DISCOVER(locale) }).click();
  for (const value of values) {
    const input = panel(page).locator('input').first();
    await input.fill(String(value));
    await input.press('Enter');
    await page.waitForTimeout(300);
  }
  await settle(page, 700);
}

// O tema troca o botão do tamanho quando o select muda (como a variação do tema da Nuvemshop)
async function syncThemeSizeButtons(page) {
  await page.evaluate(() => {
    document.querySelector('.js-variation-option')?.addEventListener('change', (event) => {
      const button = document.querySelector(`.variant-option[data-option="${event.target.value}"]`);
      if (button && !button.classList.contains('is-selected')) button.click();
    });
  });
}

const PDP = ({ locale }) => productUrl(5001, locale);
const PRODUCT_AREA = (page) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form'], 24);

export const shots = [
  {
    id: `${PAGE}-link-na-pagina-do-produto`,
    page: PAGE,
    out: 'link-na-pagina-do-produto',
    url: PDP,
    modules: MODULES,
    waitFor: ({ locale }) => `text=${FIND_SIZE(locale)}`,
    prepare: async (page, { locale }) => {
      await highlight(page, page.getByRole('button', { name: FIND_SIZE(locale) }), { step: 1 });
    },
    clip: PRODUCT_AREA,
  },
  {
    id: `${PAGE}-tabela-de-medidas`,
    page: PAGE,
    out: 'tabela-de-medidas',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openGuide(page, locale);
      await sizeButton(page, 'M').click();
      await settle(page, 300);
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-como-medir`,
    page: PAGE,
    out: 'como-medir',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openGuide(page, locale);
      await sizeButton(page, 'M').click();
      await panel(page).getByRole('button', { name: /^Busto/ }).click();
      await settle(page, 500);
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-pergunta-da-medida`,
    page: PAGE,
    out: 'pergunta-da-medida',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openGuide(page, locale);
      await panel(page).getByRole('button', { name: DISCOVER(locale) }).click();
      await settle(page, 400);
      const input = panel(page).locator('input').first();
      await input.fill('91');
      // A moldura rosa do campo (com o "cm"), não só o input dentro dela
      await highlight(page, panel(page).locator('*:has(> input)').first(), { step: 1, padding: 4 });
      await highlight(page, panel(page).getByRole('button', { name: 'Continuar' }), { step: 2 });
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-tamanho-indicado`,
    page: PAGE,
    out: 'tamanho-indicado',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openGuide(page, locale);
      await answer(page, locale, [91, 73, 99]);
      await highlight(page, panel(page).getByRole('button', { name: CHOOSE_M(locale) }), { step: 1 });
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-tamanho-escolhido-no-produto`,
    page: PAGE,
    out: 'tamanho-escolhido-no-produto',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await syncThemeSizeButtons(page);
      await openGuide(page, locale);
      await answer(page, locale, [91, 73, 99]);
      await panel(page).getByRole('button', { name: CHOOSE_M(locale) }).click();
      await settle(page, 600);
      await highlight(page, page.locator('.variant-option.is-selected'), { step: 1 });
      await highlight(page, page.getByRole('button', { name: FIND_SIZE(locale) }), { step: 2 });
    },
    clip: PRODUCT_AREA,
  },
  {
    id: `${PAGE}-produto-no-seu-tamanho`,
    page: PAGE,
    out: 'produto-no-seu-tamanho',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openGuide(page, locale);
      await answer(page, locale, [102, 84, 110]);
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-tabela-de-calcados`,
    page: PAGE,
    out: 'tabela-de-calcados',
    url: ({ locale }) => productUrl(5011, locale),
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openGuide(page, locale);
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-tamanho-na-listagem`,
    page: PAGE,
    out: 'tamanho-na-listagem',
    url: ({ locale }) => categoryUrl(locale),
    modules: MODULES,
    storage: { local: { '@cashing:measurement_guides:size:clothing': 'M' } },
    waitFor: ({ locale }) => `text=${t(locale, 'Disponível no tamanho', 'Disponible en talla')}`,
    prepare: async (page, { locale }) => {
      await highlight(page, page.getByRole('button', { name: new RegExp(t(locale, 'Disponível no tamanho', 'Disponible en talla')) }).first(), { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, ['[data-product-id="5001"]', '[data-product-id="5004"]'], 20),
  },
];
