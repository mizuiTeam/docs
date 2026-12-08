// Prints da área: conversao-2 (Avise-me, Avaliações, Captura de leads, Guia de medidas e Provador
// virtual), os que completam as subpáginas "Como funciona", "Personalizar" e "Métricas" de cada
// ferramenta. Os demais prints dessas ferramentas ficam em conversao-loja.mjs.
import { highlight, t } from '../helpers.mjs';
import { contentArea, metricsArea, openMetrics, openSection, withCleanUp } from './conversao-loja.mjs';

const IMG = 'cashing/recursos/vendas';

/** O topo da tela da ferramenta, com o botão "Ver métricas" destacado */
const viewMetricsShot = (id, path, feature, out) => ({
  id,
  path,
  out,
  prepare: async (page) => highlight(page, page.locator(`a[href="/metrics/conversion/${feature}"]`).first(), { padding: 4 }),
  clip: (page) => contentArea(page, 170),
});

/** O cartão (a caixa de cantos arredondados) em volta de um texto */
async function cardBox(locator) {
  return locator.evaluate((element) => {
    let card = element;
    while (card.parentElement && getComputedStyle(card).borderTopLeftRadius === '0px') card = card.parentElement;
    const { top, bottom } = card.getBoundingClientRect();
    return { top, bottom };
  });
}

/** Os rankings do fim das métricas: do primeiro ao último cartão, na largura do conteúdo */
const rankingsShot = (id, feature, out, titles) => ({
  id,
  path: feature.tool,
  out,
  viewport: { width: 1366, height: 2600 },
  prepare: async (page) => openMetrics(page, feature.key),
  clip: async (page, { locale }) => {
    const boxes = [];
    for (const [pt, es] of titles) boxes.push(await cardBox(page.getByText(t(locale, pt, es), { exact: true }).first()));
    const content = await contentArea(page);
    const top = Math.min(...boxes.map((box) => box.top)) - 12;
    const bottom = Math.max(...boxes.map((box) => box.bottom)) + 24;
    return { x: content.x, y: Math.max(0, Math.floor(top)), width: content.width, height: Math.ceil(bottom - top) };
  },
});

/** Uma seção do Personalizar das Avaliações aberta, com a prévia ao lado */
const evaluationSection = (id, out, pt, es) => ({
  id,
  path: '/evaluations/customizations',
  out: `${IMG}/avaliacoes/personalizar/${out}`,
  viewport: { width: 1366, height: 1000 },
  prepare: async (page, { locale }) => {
    await openSection(page, t(locale, pt, es));
    await hideReviewDomain(page, locale);
  },
  clip: (page) => contentArea(page),
});

/**
 * A prévia do WhatsApp mostra o endereço do link de avaliação, com o nome antigo do produto no
 * domínio: no print, ele vira só a descrição do link.
 */
async function hideReviewDomain(page, locale) {
  await page.evaluate((label) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (/cashing\.com\.br/i.test(node.textContent)) node.textContent = node.textContent.replace(/\S*cashing\.com\.br\S*/gi, label);
    }
  }, t(locale, '(link da avaliação)', '(enlace de la reseña)'));
}

const FEATURES = {
  warnMe: { key: 'warn_me', tool: '/warn_me' },
  evaluations: { key: 'evaluations', tool: '/evaluations' },
  leads: { key: 'leads', tool: '/leads' },
  guide: { key: 'measurement_guide', tool: '/measurement_guide' },
  tryOn: { key: 'virtual_try_on', tool: '/virtual_taster' },
};

const shotsList = [
  /* ---------- Avise-me ---------- */
  {
    id: 'conversao2-avise-me-ligar',
    path: '/warn_me/settings',
    out: `${IMG}/avise-me/como-funciona/ligar-o-avise-me`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => highlight(page, page.getByText(t(locale, 'Avise-me ligado na loja', 'Avísame encendido en la tienda'), { exact: true }).first().locator('xpath=../..'), { padding: 4 }),
    clip: async (page, { locale }) => {
      const box = await cardBox(page.getByText(t(locale, 'Avise-me ligado na loja', 'Avísame encendido en la tienda'), { exact: true }).first());
      return contentArea(page, Math.ceil(box.bottom + 24));
    },
  },
  viewMetricsShot('conversao2-avise-me-ver-metricas', '/warn_me', 'warn_me', `${IMG}/avise-me/metricas/abrir-metricas`),
  rankingsShot('conversao2-avise-me-rankings', FEATURES.warnMe, `${IMG}/avise-me/metricas/produtos-canais-e-reposicao`, [
    ['Produtos em destaque', 'Productos destacados'],
    ['Esgotados com gente esperando', 'Agotados con gente esperando'],
  ]),

  /* ---------- Avaliações ---------- */
  {
    id: 'conversao2-avaliacoes-ligar',
    path: '/evaluations/settings',
    out: `${IMG}/avaliacoes/como-funciona/ligar-as-avaliacoes`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => highlight(page, page.getByText(t(locale, 'Exibir avaliações e depoimentos', 'Mostrar reseñas y testimonios'), { exact: true }).first().locator('xpath=../..'), { padding: 4 }),
    clip: async (page, { locale }) => {
      const box = await cardBox(page.getByText(t(locale, 'Exibir avaliações e depoimentos', 'Mostrar reseñas y testimonios'), { exact: true }).first());
      return contentArea(page, Math.ceil(box.bottom + 24));
    },
  },
  evaluationSection('conversao2-avaliacoes-resumo', 'resumo-de-notas', 'Resumo de notas', 'Resumen de notas'),
  evaluationSection('conversao2-avaliacoes-depoimentos', 'depoimentos', 'Depoimentos', 'Testimonios'),
  evaluationSection('conversao2-avaliacoes-email', 'email-que-pede-a-avaliacao', 'E-mail que pede a avaliação', 'Correo que pide la reseña'),
  evaluationSection('conversao2-avaliacoes-whatsapp', 'mensagem-de-whatsapp', 'WhatsApp', 'WhatsApp'),
  viewMetricsShot('conversao2-avaliacoes-ver-metricas', '/evaluations', 'evaluations', `${IMG}/avaliacoes/metricas/abrir-metricas`),
  rankingsShot('conversao2-avaliacoes-rankings', FEATURES.evaluations, `${IMG}/avaliacoes/metricas/produtos-e-canais`, [
    ['Produtos em destaque', 'Productos destacados'],
    ['Canais de pedido de avaliação', 'Canales de pedido de reseña'],
  ]),

  /* ---------- Captura de leads ---------- */
  viewMetricsShot('conversao2-leads-ver-metricas', '/leads', 'leads', `${IMG}/captura-de-leads/metricas/abrir-metricas`),
  rankingsShot('conversao2-leads-rankings', FEATURES.leads, `${IMG}/captura-de-leads/metricas/capturas-que-mais-converteram`, [
    ['Capturas que mais converteram', 'Capturas que más convirtieron'],
  ]),

  /* ---------- Guia de medidas ---------- */
  viewMetricsShot('conversao2-medidas-ver-metricas', '/measurement_guide', 'measurement_guide', `${IMG}/guia-de-medidas/metricas/abrir-metricas`),

  /* ---------- Provador virtual ---------- */
  {
    id: 'conversao2-provador-o-que-experimenta',
    path: '/virtual_taster/settings',
    out: `${IMG}/provador-virtual/personalizar/o-que-o-cliente-experimenta`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => openSection(page, t(locale, 'O que o cliente experimenta', 'Lo que el cliente prueba')),
    clip: (page) => contentArea(page),
  },
  viewMetricsShot('conversao2-provador-ver-metricas', '/virtual_taster', 'virtual_try_on', `${IMG}/provador-virtual/metricas/abrir-metricas`),
  rankingsShot('conversao2-provador-rankings', FEATURES.tryOn, `${IMG}/provador-virtual/metricas/produtos-mais-provados`, [
    ['Produtos em destaque', 'Productos destacados'],
  ]),
];

export const shots = shotsList.map(withCleanUp);
