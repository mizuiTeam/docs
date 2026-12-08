// Prints da loja: avaliações de produtos (estrelas nos cards, resumo na página do produto, lista de
// avaliações, detalhe, formulário de avaliação com cupom e depoimentos no rodapé).
import { areaOf, categoryUrl, highlight, productUrl, t } from '../helpers.mjs';

const PAGE = 'avaliacoes';

/** Configuração do módulo como o painel publica (Personalizar das avaliações) */
const modules = ({ locale }) => ({
  evaluations: {
    primary_color: '#7C3AED',
    secondary_color: '#5B21B6',
    text_color: '#EDE9FE',
    evaluations_manual: true,
    evaluations_show_media: true,
    evaluations_show_characteristics: true,
    product_list_enabled: true,
    product_list_min_evaluations: 1,
    product_list_rating_summary_model: 'stars_with_count',
    product_page_enabled: true,
    product_page_min_evaluations: 0,
    product_page_rating_summary_model: 'stars_with_count',
    send_coupon: true,
    testimonials_title: t(locale, 'Quem comprou, recomenda', 'Quien compró, recomienda'),
    testimonials_description: t(locale, 'Avaliações reais de clientes da Loja Florescer', 'Opiniones reales de clientes de Loja Florescer'),
  },
});

const reviewsBlock = (page) => page.getByText(/Avaliações do produto|Evaluaciones del producto/).first();
const addButton = (page) => page.getByRole('button', { name: /Adicionar avaliação|Agregar evaluación/ }).first();
const dialog = (page) => page.locator('[role="dialog"], .mi-rounded-\\[15px\\]').last();
const nextButton = (page) => page.getByRole('button', { name: /^(Próximo|Siguiente)$/ }).last();

/**
 * Deixa o bloco de avaliações na largura da página, como nos temas em que a descrição ocupa a linha
 * inteira (no tema da loja fictícia ela fica na coluna estreita). Na loja em português, corrige
 * também a data dos cards: o `useDate` não reconhece o `pt_BR` que a Nuvemshop publica e cai nos
 * meses em espanhol (bug relatado no MANIFEST). O widget é redesenhado ao mudar de largura.
 */
async function widenReviews(page, locale, anchor = reviewsBlock(page)) {
  await anchor.waitFor();
  await page.evaluate(async (isPt) => {
    if (isPt) window.LS.langCode = 'pt';
    const description = document.querySelector('[data-store^="product-description-"]');
    const row = document.createElement('div');
    row.className = 'container';
    document.querySelector('.pdp').after(row);
    const moving = [];
    for (let node = description; node; node = node.nextElementSibling) moving.push(node);
    moving.forEach((node) => row.appendChild(node));
    const host = description.nextElementSibling;
    const frame = () => new Promise((resolve) => setTimeout(resolve, 150));
    host.style.width = '320px';
    await frame();
    host.style.width = '';
    await frame();
  }, locale === 'pt');
}

/** Vai até o bloco de avaliações da página do produto */
async function scrollToReviews(page, { locale }) {
  await widenReviews(page, locale);
  await reviewsBlock(page).evaluate((node) => node.scrollIntoView({ block: 'start' }));
  await page.evaluate(() => window.scrollBy(0, -24));
  await page.waitForTimeout(400);
}

/** Abre o formulário "Adicionar avaliação" e avança até o passo pedido */
async function fillReview(page, locale, until) {
  await scrollToReviews(page, { locale });
  await addButton(page).click();
  const modal = page.getByText(/Como você avalia esse item\?|¿Cómo evalúas este artículo\?/).first();
  await modal.waitFor();
  if (until === 'rating') return;
  await page.getByRole('button', { name: /Ótimo|Excelente/ }).first().click();
  if (until === 'rating-selected') return;
  await nextButton(page).click();
  await page.locator('textarea').fill(
    t(locale, 'Amei o vestido! O tecido é leve, o caimento é lindo e o tamanho M serviu certinho.', '¡Me encantó el vestido! La tela es liviana, la caída es hermosa y el talle M me quedó justo.'),
  );
  if (until === 'comment') return;
  await nextButton(page).click();
  if (until === 'upload') return;
  await nextButton(page).click();
  for (const label of [1, 2, 3]) {
    const row = page.locator('[role="button"][aria-label="5"]').nth(label - 1);
    await row.click();
  }
  if (until === 'characteristics') return;
  await nextButton(page).click();
  await page.getByPlaceholder(/Digite seu nome|Escribe tu nombre|Ingresa tu nombre/).fill('Mariana Almeida');
  await page.locator('input[type="email"]').last().fill('mariana.almeida@exemplo.com');
  await page.locator('input[type="tel"]').last().fill('11900001234');
  if (until === 'customer') return;
  await nextButton(page).click();
  await page.getByText(/AVALIEI10/).first().waitFor();
}

/** O cartão branco do modal de avaliação, com o botão de fechar ao lado */
const modalCard = (page) => page.locator('.mi-rounded-\\[15px\\].mi-bg-white').last().locator('xpath=..');

export const shots = [
  {
    id: `${PAGE}-estrelas-nos-cards`,
    page: PAGE,
    out: 'estrelas-nos-cards-da-vitrine',
    url: ({ locale }) => categoryUrl(locale),
    modules,
    waitFor: '[data-product-id] svg',
    prepare: async (page) => {
      await page.locator('.product-grid').evaluate((node) => node.scrollIntoView({ block: 'start' }));
      await page.evaluate(() => window.scrollBy(0, -16));
      await page.waitForTimeout(300);
      await highlight(page, page.locator('[data-product-id="5001"] .item-description'), { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, ['[data-product-id="5001"]', '[data-product-id="5004"]'], 20),
  },
  {
    id: `${PAGE}-resumo-na-pagina-do-produto`,
    page: PAGE,
    out: 'resumo-de-nota-abaixo-do-titulo',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page) => {
      const summary = page.locator('[data-store^="product-name-"] + *').first();
      await summary.waitFor();
      await highlight(page, summary, { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, ['[data-store^="product-name-"]', '[data-store^="product-price-"]'], 24),
  },
  {
    id: `${PAGE}-lista-de-avaliacoes`,
    page: PAGE,
    out: 'lista-de-avaliacoes-com-fotos',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: scrollToReviews,
    clip: async (page) => ({ ...(await areaOf(page, [reviewsBlock(page)], 0)), x: 0, width: 1366, height: 760 }),
  },
  {
    id: `${PAGE}-ver-mais-avaliacoes`,
    page: PAGE,
    out: 'botao-ver-mais-avaliacoes',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, ctx) => {
      await scrollToReviews(page, ctx);
      const more = page.getByRole('button', { name: /Ver mais|Ver más/ }).first();
      await more.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      await highlight(page, more, { step: 1 });
    },
    clip: async (page) => {
      const more = page.getByRole('button', { name: /Ver mais|Ver más/ }).first();
      const box = await more.boundingBox();
      return { x: 120, y: Math.max(0, box.y - 340), width: 1126, height: 420 };
    },
  },
  {
    id: `${PAGE}-detalhe-da-avaliacao`,
    page: PAGE,
    out: 'detalhe-de-uma-avaliacao',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, ctx) => {
      await scrollToReviews(page, ctx);
      await page.locator('.mi-cursor-pointer:has(img)').filter({ hasText: /\./ }).first().click();
      await page.getByText(/Avaliação de características|Evaluación de características/).first().waitFor();
      await page.waitForTimeout(600);
    },
  },
  {
    id: `${PAGE}-formulario-nota`,
    page: PAGE,
    out: 'formulario-passo-1-nota',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, { locale }) => {
      await fillReview(page, locale, 'rating-selected');
      await highlight(page, page.getByRole('button', { name: /Ótimo|Excelente/ }).first(), { step: 1, padding: 4 });
      await highlight(page, nextButton(page), { step: 2, padding: 4 });
    },
    clip: (page) => areaOf(page, [modalCard(page)], 24),
  },
  {
    id: `${PAGE}-formulario-comentario`,
    page: PAGE,
    out: 'formulario-passo-2-comentario',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: (page, { locale }) => fillReview(page, locale, 'comment'),
    clip: (page) => areaOf(page, [modalCard(page)], 24),
  },
  {
    id: `${PAGE}-formulario-fotos`,
    page: PAGE,
    out: 'formulario-passo-3-fotos',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: (page, { locale }) => fillReview(page, locale, 'upload'),
    clip: (page) => areaOf(page, [modalCard(page)], 24),
  },
  {
    id: `${PAGE}-formulario-caracteristicas`,
    page: PAGE,
    out: 'formulario-passo-4-caracteristicas',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: (page, { locale }) => fillReview(page, locale, 'characteristics'),
    clip: (page) => areaOf(page, [modalCard(page)], 24),
  },
  {
    id: `${PAGE}-formulario-dados`,
    page: PAGE,
    out: 'formulario-passo-5-seus-dados',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: async (page, { locale }) => {
      await fillReview(page, locale, 'customer');
      await highlight(page, nextButton(page), { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, [modalCard(page)], 24),
  },
  {
    id: `${PAGE}-cupom-de-agradecimento`,
    page: PAGE,
    out: 'avaliacao-concluida-com-cupom',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: (page, { locale }) => fillReview(page, locale, 'done'),
    clip: (page) => areaOf(page, [modalCard(page)], 24),
  },
  {
    id: `${PAGE}-sem-avaliacoes`,
    page: PAGE,
    out: 'produto-sem-avaliacoes',
    url: ({ locale }) => productUrl(5012, locale),
    modules,
    prepare: async (page, { locale }) => {
      const button = page.getByRole('button', { name: /Avaliar e ganhar desconto|Evaluar y obtener descuento/ }).first();
      await widenReviews(page, locale, button);
      await button.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      await highlight(page, button, { step: 1 });
    },
    clip: async (page) => {
      const button = page.getByRole('button', { name: /Avaliar e ganhar desconto|Evaluar y obtener descuento/ }).first();
      const box = await button.boundingBox();
      return { x: 120, y: Math.max(0, box.y - 330), width: 1126, height: 430 };
    },
  },
  {
    id: `${PAGE}-depoimentos`,
    page: PAGE,
    out: 'depoimentos-acima-do-rodape',
    url: '/',
    modules,
    prepare: async (page, { locale }) => {
      const title = page.getByText(t(locale, 'Quem comprou, recomenda', 'Quien compró, recomienda')).first();
      await title.waitFor();
      await title.evaluate((node) => node.scrollIntoView({ block: 'start' }));
      await page.evaluate(() => window.scrollBy(0, -40));
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => {
      const title = page.getByText(t(locale, 'Quem comprou, recomenda', 'Quien compró, recomienda')).first();
      const box = await title.boundingBox();
      return { x: 0, y: Math.max(0, box.y - 30), width: 1366, height: 560 };
    },
  },
  {
    id: `${PAGE}-celular`,
    page: PAGE,
    out: 'avaliacoes-no-celular',
    viewport: 'mobile',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    prepare: scrollToReviews,
  },
];
