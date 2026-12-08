// Prints do Creaty, aba Vendas da documentação (rotas /creators/sales, /creators/insights e /creators/rankings do painel).
import { highlight, t } from '../helpers.mjs';
import { IMG, TALL, moreActions, dialog, openMore, menuArea, button } from './creaty-helpers.mjs';
import { prepared, main } from './creaty-creators.mjs';

const DIR = `${IMG}/vendas`;

/** Abre a venda #28431 (Helena Duarte, cupom) */
async function openSale(page) {
  await page.getByText('#28431').first().click().catch(async () => page.getByText('28431').first().click());
  await page.waitForTimeout(1200);
}

/** Uma aba das Métricas, com a tela inteira (a aba ativa em destaque) */
const insightsTab = (tab, file, label) => ({
  id: `creaty-vendas-metricas-${tab}`,
  path: tab === 'overview' ? '/creators/insights' : `/creators/insights/${tab}`,
  viewport: { width: 1500, height: 1100 },
  out: `${DIR}/desempenho/${file}`,
  prepare: async (page, { locale }) => {
    await prepared(page);
    await page.waitForTimeout(800);
    await highlight(page, page.getByRole('tab', { name: t(locale, ...label) }).first(), { padding: 3 });
  },
  clip: async (page) => main(page),
});

export const shots = [
  // ---------- Vendas e comissões ----------
  {
    id: 'creaty-vendas-lista',
    path: '/creators/sales',
    viewport: { width: 1500, height: 900 },
    out: `${DIR}/vendas-e-comissoes/vendas-das-creators`,
    prepare: async (page) => prepared(page),
  },
  {
    id: 'creaty-vendas-filtros',
    path: '/creators/sales',
    viewport: { width: 1500, height: 900 },
    out: `${DIR}/vendas-e-comissoes/filtros-das-vendas`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      const filters = button(page, t(locale, 'Filtros', 'Filtros'));
      await filters.click();
      await page.waitForTimeout(600);
      await highlight(page, filters, { padding: 3 });
    },
  },
  {
    id: 'creaty-vendas-detalhe',
    path: '/creators/sales',
    viewport: { width: 1366, height: 900 },
    out: `${DIR}/vendas-e-comissoes/detalhe-da-venda`,
    prepare: async (page) => {
      await prepared(page);
      await openSale(page);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-vendas-cancelar',
    path: '/creators/sales',
    viewport: { width: 1366, height: 900 },
    out: `${DIR}/vendas-e-comissoes/cancelar-comissao`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await openSale(page);
      await dialog(page).getByRole('button', { name: t(locale, 'Cancelar comissão', 'Cancelar comisión') }).click();
      await page.waitForTimeout(700);
    },
    clip: async (page) => dialog(page),
  },

  // ---------- Desempenho (Métricas) ----------
  insightsTab('overview', 'visao-geral', ['Visão geral', 'Resumen']),
  insightsTab('channels', 'canais', ['Canais', 'Canales']),
  insightsTab('products', 'produtos', ['Produtos', 'Productos']),
  insightsTab('audience', 'publico', ['Público', 'Público']),
  insightsTab('acquisition', 'aquisicao', ['Aquisição', 'Adquisición']),
  insightsTab('tiers', 'niveis', ['Níveis', 'Niveles']),

  // ---------- Ranking ----------
  {
    id: 'creaty-vendas-ranking',
    path: '/creators/rankings',
    out: `${DIR}/ranking/ranking-das-creators`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await highlight(page, page.getByRole('radio', { name: t(locale, 'Receita', 'Ingresos') }).first(), { step: 1, padding: 3 });
    },
  },
  {
    id: 'creaty-vendas-ranking-menu',
    path: '/creators/rankings',
    out: `${DIR}/ranking/menu-do-ranking`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await moreActions(page, locale).click();
      await page.waitForTimeout(400);
      await highlight(page, moreActions(page, locale), { padding: 4 });
    },
    clip: async (page, { locale }) => menuArea(page, locale),
  },
  {
    id: 'creaty-vendas-ranking-imagem',
    path: '/creators/rankings',
    viewport: TALL,
    out: `${DIR}/ranking/imagem-do-ranking`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await (await openMore(page, locale, t(locale, 'Imagem para divulgar', 'Imagen para difundir'))).click();
      await page.waitForTimeout(1500);
    },
    clip: async (page) => dialog(page),
  },
];
