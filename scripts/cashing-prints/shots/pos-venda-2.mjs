// Prints da área: pos-venda-2 (as páginas de métricas do Pós-venda: Automações, Cashback, Giftback,
// Campanhas e Descadastramentos).
import { highlight, areaOf, t } from '../helpers.mjs';

const BASE = 'cashing/recursos/pos-venda';
const AUTOMACOES = `${BASE}/automacoes/metricas`;
const CASHBACK = `${BASE}/cashback/metricas`;
const GIFTBACK = `${BASE}/giftback/metricas`;
const CAMPANHAS = `${BASE}/campanhas/metricas`;
const DESCADASTROS = `${BASE}/descadastramentos/metricas`;

/** Uma janela alta: as telas de métricas são longas, e o `clip` recorta o pedaço do passo */
const TALL = { width: 1366, height: 2400 };

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Texto do rótulo em qualquer dos dois idiomas, exato */
const rx = (pt, es) => new RegExp(`^\\s*(${escape(pt)}|${escape(es)})\\s*$`);

/** O cartão (UiCard) mais interno que contém o texto */
const cardOf = (page, text) => page.locator('.rounded-card').filter({ has: page.getByText(text) }).last();

/** Tira o aviso de erro do modo de desenvolvimento e o aviso temporário de "números sendo atualizados" */
async function clean(page) {
  await page.evaluate(() => {
    document.querySelectorAll('nuxt-error-overlay').forEach((node) => node.remove());
    document.querySelectorAll('[role="status"]').forEach((node) => {
      if (/métricas estão sendo atualizados|métricas se están/i.test(node.textContent)) node.remove();
    });
  });
  await page.waitForTimeout(300);
}

/** Espera os gráficos do ApexCharts desenharem */
async function charts(page, count = 1) {
  await page.waitForFunction((min) => document.querySelectorAll('.apexcharts-svg').length >= min, count, { timeout: 40000 });
  await page.waitForTimeout(900);
}

/** A área principal (sem os menus), do topo até a altura pedida */
const mainArea = (height) => async (page) => {
  const box = await page.locator('main').first().boundingBox();
  return { x: box.x, y: 0, width: Math.min(box.width, page.viewportSize().width - box.x), height: height ?? page.viewportSize().height };
};

/** Um recorte da área principal na largura toda, de um elemento até outro */
async function mainBetween(page, top, bottom, padding = 20) {
  const box = await page.locator('main').first().boundingBox();
  const area = await areaOf(page, [top, bottom], padding);
  return { x: box.x, y: area.y, width: Math.min(box.width, page.viewportSize().width - box.x), height: area.height };
}

/* ---------- Ajustes das respostas: as métricas de cada ferramenta como a API manda ---------- */

const kpi = (key, format, current, previous) => ({ key, format, current, previous });

/** Automações: a conversão das mensagens e "como as vendas vieram", como em AutomationsReport */
const automationsReport = (result) => ({
  ...result,
  kpis: [...result.kpis, kpi('message_conversion', 'percent', 3.5, 3.2)],
  rankings: [
    {
      ...result.rankings[0],
      columns: [
        { key: 'automation', format: 'text' },
        { key: 'messages_sent', format: 'count' },
        { key: 'orders', format: 'count' },
        { key: 'message_conversion', format: 'percent' },
        { key: 'revenue', format: 'money' },
      ],
      rows: result.rankings[0].rows.map((row) => ({ ...row, message_conversion: Math.round((row.orders / row.messages_sent) * 1000) / 10 })),
    },
    {
      key: 'revenue_by_attribution',
      columns: [{ key: 'attribution', format: 'text' }, { key: 'orders', format: 'count' }, { key: 'revenue', format: 'money' }],
      rows: [
        { attribution: 'link', orders: 118, revenue: 21480.6 },
        { attribution: 'same_order', orders: 64, revenue: 10930.2 },
        { attribution: 'coupon', orders: 33, revenue: 5120.4 },
        { attribution: 'received', orders: 21, revenue: 3699.6 },
      ],
    },
  ],
});

/** Campanhas: a taxa de clique, os cliques e as vendas por mensagem, como em CampaignsReport */
const campaignsReport = (result) => ({
  ...result,
  kpis: [...result.kpis, kpi('click_rate', 'percent', 13.2, 11.8)],
  rankings: [
    {
      ...result.rankings[0],
      columns: [
        { key: 'campaign', format: 'text' },
        { key: 'messages_sent', format: 'count' },
        { key: 'clicks', format: 'count' },
        { key: 'orders', format: 'count' },
        { key: 'revenue', format: 'money' },
        { key: 'revenue_per_message', format: 'money' },
      ],
      rows: result.rankings[0].rows.map((row, index) => ({
        ...row,
        clicks: [612, 401, 227][index] ?? 100,
        revenue_per_message: Math.round((row.revenue / row.messages_sent) * 100) / 100,
      })),
    },
    {
      key: 'revenue_by_attribution',
      columns: [{ key: 'attribution', format: 'text' }, { key: 'orders', format: 'count' }, { key: 'revenue', format: 'money' }],
      rows: [
        { attribution: 'link', orders: 97, revenue: 17240.8 },
        { attribution: 'received', orders: 31, revenue: 5069.6 },
      ],
    },
  ],
});

/** Muda `expires_at` de cada cliente para contar a partir de hoje (0 a 6 dias) */
function expiringFromToday(result) {
  const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  const remap = (items) => items.map((item, index) => ({ ...item, expires_at: day(index % 7) }));
  return { ...result, data: { ...result.data, customers: remap(result.data.customers) } };
}

const AUTOMATIONS_MOCK = [['GET', /^\/stats\/after_sales\/automations$/, automationsReport]];
const CAMPAIGNS_MOCK = [['GET', /^\/stats\/after_sales\/campaigns$/, campaignsReport]];

/** A tela de métricas de uma ferramenta, pronta: gráficos desenhados e sem o aviso temporário */
async function metricsReady(page) {
  await charts(page, 1);
  await clean(page);
}

/** Do topo até o fim do bloco "O que deu certo" */
const metricsTop = async (page, { locale }) =>
  mainBetween(page, page.locator('main h1').first(), cardOf(page, rx('O que deu certo', 'Lo que funcionó')), 12);

/** Os blocos de baixo: do primeiro cartão depois do gráfico até o último ranking */
async function metricsBottom(page, first, last) {
  return mainBetween(page, first, last, 12);
}

export const shots = [
  /* ---------- Automações ---------- */
  {
    id: 'posvenda2-automacoes-botao-metricas',
    path: '/automations',
    out: `${AUTOMACOES}/botao-ver-metricas`,
    prepare: async (page) => {
      await clean(page);
      await highlight(page, page.getByRole('link', { name: 'Ver métricas' }).first());
    },
    clip: mainArea(420),
  },
  {
    id: 'posvenda2-automacoes-dia-a-dia',
    path: '/automations/1201/daily',
    out: `${AUTOMACOES}/dia-a-dia`,
    viewport: { width: 1366, height: 960 },
    prepare: async (page) => { await charts(page); await clean(page); },
    clip: mainArea(),
  },
  {
    id: 'posvenda2-automacoes-canais',
    path: '/automations/1201',
    out: `${AUTOMACOES}/numeros-por-canal`,
    viewport: TALL,
    prepare: async (page) => { await page.waitForTimeout(1200); await clean(page); },
    clip: async (page, { locale }) =>
      mainBetween(page, cardOf(page, rx('WhatsApp', 'WhatsApp')), cardOf(page, rx('Cupons', t(locale, 'Cupons', 'Cupones')))),
  },
  {
    id: 'posvenda2-automacoes-pedidos',
    path: '/automations/1201/orders',
    out: `${AUTOMACOES}/pedidos-da-automacao`,
    viewport: { width: 1366, height: 1100 },
    prepare: clean,
    clip: mainArea(),
  },
  {
    id: 'posvenda2-automacoes-metricas-topo',
    path: '/metrics/after_sales/automations',
    mock: AUTOMATIONS_MOCK,
    out: `${AUTOMACOES}/metricas-de-todas-as-automacoes`,
    viewport: TALL,
    prepare: metricsReady,
    clip: metricsTop,
  },
  {
    id: 'posvenda2-automacoes-metricas-detalhes',
    path: '/metrics/after_sales/automations',
    mock: AUTOMATIONS_MOCK,
    out: `${AUTOMACOES}/caminho-e-ranking-das-automacoes`,
    viewport: TALL,
    prepare: metricsReady,
    clip: async (page, { locale }) =>
      metricsBottom(page, cardOf(page, rx('Do interesse à compra', 'Del interés a la compra')), cardOf(page, rx('Como as vendas vieram', 'Cómo llegaron las ventas'))),
  },

  /* ---------- Cashback ---------- */
  {
    id: 'posvenda2-cashback-resumo',
    path: '/cashback',
    out: `${CASHBACK}/resumo-na-tela-do-cashback`,
    prepare: async (page) => {
      await clean(page);
      await highlight(page, page.locator('main').getByRole('link', { name: 'Ver métricas' }).last());
    },
    clip: mainArea(560),
  },
  {
    id: 'posvenda2-cashback-metricas-topo',
    path: '/metrics/after_sales/cashback',
    out: `${CASHBACK}/metricas-do-cashback`,
    viewport: TALL,
    prepare: metricsReady,
    clip: metricsTop,
  },
  {
    id: 'posvenda2-cashback-metricas-meio',
    path: '/metrics/after_sales/cashback',
    out: `${CASHBACK}/com-e-sem-cashback`,
    viewport: TALL,
    prepare: metricsReady,
    clip: async (page, { locale }) =>
      metricsBottom(page, cardOf(page, /Pedidos com e sem|Pedidos con y sin/), cardOf(page, rx('Para onde foi o cashback', 'Adónde fue el cashback'))),
  },
  {
    id: 'posvenda2-cashback-metricas-rankings',
    path: '/metrics/after_sales/cashback',
    out: `${CASHBACK}/saldo-que-vence-e-missoes`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await metricsReady(page);
      await highlight(page, page.getByRole('row').filter({ hasText: t(locale, 'Até 7 dias', 'Hasta 7 días') }).first());
    },
    clip: async (page, { locale }) =>
      metricsBottom(page, cardOf(page, rx('Saldo que vence logo', 'Saldo que vence pronto')), cardOf(page, /Missões que mais deram cashback|Misiones que más dieron cashback/)),
  },
  {
    id: 'posvenda2-cashback-lista-que-vence',
    path: '/metrics/after_sales/cashback',
    out: `${CASHBACK}/clientes-com-saldo-vencendo`,
    // As datas de vencimento contam a partir de hoje, como o painel calcula "Vence em N dias"
    mock: [['GET', /^\/stats\/after_sales\/cashback\/expiring$/, expiringFromToday]],
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await metricsReady(page);
      await page.getByRole('row').filter({ hasText: t(locale, 'Até 7 dias', 'Hasta 7 días') }).first().click();
      await page.getByRole('dialog').waitFor();
      // A janela ocupa a altura da tela: numa tela comum, o print mostra o topo da lista
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.waitForTimeout(900);
      await clean(page);
    },
    clip: async (page) => {
      const box = await page.getByRole('dialog').last().boundingBox();
      return { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, page.viewportSize().height - box.y) };
    },
  },

  /* ---------- Giftback ---------- */
  {
    id: 'posvenda2-giftback-topo',
    path: '/automations/1204',
    out: `${GIFTBACK}/numeros-do-giftback`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page) => { await page.waitForTimeout(1200); await clean(page); },
    clip: mainArea(830),
  },

  /* ---------- Campanhas ---------- */
  {
    id: 'posvenda2-campanhas-botao-metricas',
    path: '/campaigns',
    out: `${CAMPANHAS}/botao-ver-metricas`,
    prepare: async (page) => {
      await clean(page);
      await highlight(page, page.getByRole('link', { name: 'Ver métricas' }).first());
    },
    clip: mainArea(420),
  },
  {
    id: 'posvenda2-campanhas-cliques',
    path: '/campaigns/801/clicks',
    out: `${CAMPANHAS}/cliques-da-campanha`,
    viewport: { width: 1366, height: 1000 },
    prepare: clean,
    clip: mainArea(),
  },
  {
    id: 'posvenda2-campanhas-metricas-topo',
    path: '/metrics/after_sales/campaigns',
    mock: CAMPAIGNS_MOCK,
    out: `${CAMPANHAS}/metricas-de-todas-as-campanhas`,
    viewport: TALL,
    prepare: metricsReady,
    clip: metricsTop,
  },
  {
    id: 'posvenda2-campanhas-metricas-detalhes',
    path: '/metrics/after_sales/campaigns',
    mock: CAMPAIGNS_MOCK,
    out: `${CAMPANHAS}/caminho-e-ranking-das-campanhas`,
    viewport: TALL,
    prepare: metricsReady,
    clip: async (page, { locale }) =>
      metricsBottom(page, cardOf(page, rx('Do interesse à compra', 'Del interés a la compra')), cardOf(page, rx('Como as vendas vieram', 'Cómo llegaron las ventas'))),
  },

  /* ---------- Descadastramentos ---------- */
  {
    id: 'posvenda2-descadastros-resumo',
    path: '/unsubscribes',
    out: `${DESCADASTROS}/resumo-dos-descadastros`,
    prepare: clean,
    clip: mainArea(222),
  },
  {
    id: 'posvenda2-descadastros-campanha',
    path: '/campaigns/801/unsubscribes',
    out: `${DESCADASTROS}/descadastros-de-uma-campanha`,
    prepare: async (page, { locale }) => {
      await clean(page);
      await highlight(page, page.getByRole('tab', { name: /Descadastros|Bajas|Desuscripciones/ }));
    },
    clip: mainArea(),
  },
  {
    id: 'posvenda2-descadastros-taxa',
    // As taxas de descadastro e spam aparecem só nas campanhas de e-mail
    path: '/campaigns/803',
    out: `${DESCADASTROS}/taxa-de-descadastro-da-campanha`,
    viewport: { width: 1366, height: 1700 },
    prepare: async (page) => {
      await page.waitForTimeout(800);
      await clean(page);
      const card = cardOf(page, rx('Entrega', 'Entrega'));
      await card.scrollIntoViewIfNeeded();
      await highlight(page, card.getByText(/^\s*(Descadastro|Bajas)\b/).last().locator('xpath=..'));
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Entrega', 'Entrega'))], 20),
  },
];
