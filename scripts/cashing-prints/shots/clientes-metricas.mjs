// Prints da área: clientes-metricas (Segmentações e Métricas). A lista e a ficha de clientes ficam em clientes-2.mjs.
import { highlight, t } from '../helpers.mjs';

const SEG = 'cashing/recursos/clientes/segmentacoes';
const MET = 'cashing/recursos/metricas/visao-geral';

/** A área de conteúdo, à direita dos menus (o print não precisa da barra lateral) */
async function mainArea(page, height) {
  const viewport = page.viewportSize();
  const box = await page.locator('main').first().boundingBox();
  const x = Math.max(0, Math.floor(box?.x ?? 330) - 8);
  return { x, y: 0, width: viewport.width - x, height: height ?? viewport.height };
}

/** Espera os gráficos do ApexCharts desenharem */
async function charts(page, count = 1) {
  await page.waitForFunction((min) => document.querySelectorAll('.apexcharts-svg').length >= min, count, { timeout: 15000 });
  await page.waitForTimeout(800);
}

/**
 * Abre a tela por navegação dentro do painel (o router do Vue), como quem clica no menu: ao abrir
 * uma tela de gráficos direto pelo endereço, o ApexCharts desenha antes de a tela estar na página
 * e o gráfico fica em branco.
 */
async function go(page, href, chartCount = 0) {
  await page.evaluate((target) => document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$router.push(target), href);
  await page.waitForURL((url) => url.pathname === href.split('?')[0]);
  await page.waitForLoadState('networkidle').catch(() => {});
  if (chartCount) await charts(page, chartCount);
  await hideDataNotice(page);
}

/** Tira o aviso temporário "Os números das métricas estão sendo atualizados" (some sozinho do painel) */
async function hideDataNotice(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[role="status"]').forEach((node) => {
      if (/métricas estão sendo atualizados|métricas se están actualizando|métricas se están/i.test(node.textContent)) node.remove();
    });
  });
  await page.waitForTimeout(300);
}

const button = (page, name) => page.getByRole('button', { name, exact: true }).first();

export const shots = [
  /* ---------- Segmentações ---------- */
  {
    id: 'segmentacoes-lista',
    path: '/segmentations',
    out: `${SEG}/lista-de-segmentacoes`,
    prepare: async (page, { locale }) => highlight(page, button(page, t(locale, 'Cadastrar', 'Registrar'))),
  },
  {
    id: 'segmentacoes-como-criar',
    path: '/segmentations',
    out: `${SEG}/como-montar-a-lista`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await button(page, t(locale, 'Cadastrar', 'Registrar')).click();
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(800);
      await highlight(page, page.getByRole('dialog').getByRole('button', { name: new RegExp(t(locale, 'Por critérios', 'Por criterios')) }).first(), { padding: 2 });
    },
    clip: async (page) => page.getByRole('dialog').first(),
  },
  {
    id: 'segmentacoes-escolher-criterio',
    path: '/segmentations/new',
    out: `${SEG}/escolher-criterio`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await button(page, t(locale, 'Adicionar condição', 'Agregar condición')).click();
      await page.waitForTimeout(900);
    },
    clip: async (page) => page.getByRole('dialog').first(),
  },
  {
    id: 'segmentacoes-condicoes',
    path: '/segmentations/new?template=loyal_customers',
    out: `${SEG}/condicoes-e-contagem`,
    viewport: { width: 1366, height: 1010 },
    prepare: async (page, { locale }) => {
      await page.waitForTimeout(1500);
      await highlight(page, page.getByText(/clientes entram hoje|clientes entran hoy/).first());
    },
    clip: async (page) => mainArea(page, 1010),
  },
  {
    id: 'segmentacoes-clientes',
    path: '/segmentations/801',
    out: `${SEG}/clientes-da-segmentacao`,
    clip: async (page) => mainArea(page),
  },
  {
    id: 'segmentacoes-menu',
    path: '/segmentations',
    out: `${SEG}/acoes-da-segmentacao`,
    prepare: async (page) => {
      await page.locator('tbody tr').first().getByRole('button').last().click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => ({ ...(await mainArea(page)), y: 260, height: 520 }),
  },
  /* ---------- Métricas ---------- */
  {
    id: 'metricas-visao-geral',
    path: '/customers',
    out: `${MET}/visao-geral`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page) => go(page, '/metrics', 1),
  },
  {
    id: 'metricas-indicadores',
    path: '/customers',
    out: `${MET}/indicadores-e-o-que-a-mizui-trouxe`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page) => {
      await go(page, '/metrics', 1);
      await page.evaluate(() => window.scrollTo(0, 0));
    },
    clip: async (page) => {
      const area = await mainArea(page, 1500);
      const top = await page.getByText(/^(Pedidos)$/).first().boundingBox();
      const y = Math.max(0, Math.floor(top.y) - 60);
      return { ...area, y, height: 1500 - y };
    },
  },
  {
    id: 'metricas-periodo',
    path: '/customers',
    out: `${MET}/filtro-de-periodo`,
    prepare: async (page, { locale }) => {
      await go(page, '/metrics', 1);
      await page.getByRole('button', { name: new RegExp(t(locale, 'Últimos 30 dias', 'Últimos 30 días')) }).first().click();
      await page.waitForTimeout(700);
    },
    clip: async (page) => ({ ...(await mainArea(page)), height: 720 }),
  },
  {
    id: 'metricas-conversao',
    path: '/customers',
    out: `${MET}/conversao`,
    viewport: { width: 1366, height: 1200 },
    prepare: async (page) => go(page, '/metrics/conversion', 1),
    clip: async (page) => mainArea(page, 1200),
  },
  {
    id: 'metricas-ferramenta',
    path: '/customers',
    out: `${MET}/ferramenta-cupons`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page) => go(page, '/metrics/conversion/coupons', 2),
    clip: async (page) => mainArea(page, 1300),
  },
  {
    id: 'metricas-pos-venda',
    path: '/customers',
    out: `${MET}/pos-venda`,
    viewport: { width: 1366, height: 1060 },
    prepare: async (page) => go(page, '/metrics/after_sales', 1),
    clip: async (page) => mainArea(page, 1060),
  },
  {
    id: 'metricas-rfm',
    path: '/customers',
    out: `${MET}/matriz-rfm`,
    viewport: { width: 1366, height: 880 },
    prepare: async (page) => go(page, '/rfm'),
    clip: async (page) => mainArea(page, 880),
  },
  {
    id: 'metricas-rfm-perfil',
    path: '/customers',
    out: `${MET}/matriz-rfm-quem-esta-aqui`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await go(page, '/rfm');
      await page.getByText(t(locale, 'Em risco', 'En riesgo'), { exact: true }).first().click();
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(1200);
    },
    clip: async (page) => page.getByRole('dialog').first(),
  },
  {
    id: 'metricas-novo-painel',
    path: '/customers',
    out: `${MET}/novo-painel`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await go(page, '/rfm');
      await page.getByText(t(locale, 'Novo painel', 'Nuevo panel'), { exact: true }).first().click();
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(800);
    },
    clip: async (page) => page.getByRole('dialog').first(),
  },
  {
    id: 'metricas-painel',
    path: '/customers',
    out: `${MET}/painel-personalizado`,
    viewport: { width: 1366, height: 1050 },
    prepare: async (page) => go(page, '/metrics/dashboards/painel-segunda', 3),
    clip: async (page) => mainArea(page, 1050),
  },
  {
    id: 'metricas-widget',
    path: '/customers',
    out: `${MET}/adicionar-widget`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await go(page, '/metrics/dashboards/painel-segunda', 3);
      await button(page, 'Editar').click();
      await page.waitForTimeout(600);
      await button(page, t(locale, 'Adicionar widget', 'Agregar widget')).click();
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(900);
    },
    clip: async (page) => page.getByRole('dialog').first(),
  },
  /* ---------- Métricas do atendimento (Conversas) ---------- */
  ...[
    ['metricas-atendimento', '/metrics/conversations', 'atendimento-visao-geral', 1240, 0],
    ['metricas-atendimento-ao-vivo', '/metrics/conversations/queue', 'atendimento-ao-vivo', 1000, 0],
    ['metricas-atendimento-desempenho', '/metrics/conversations/performance', 'atendimento-desempenho', 1100, 1],
    ['metricas-atendimento-equipe', '/metrics/conversations/agents', 'atendimento-equipe', 1000, 0],
    ['metricas-atendimento-assuntos', '/metrics/conversations/topics', 'atendimento-assuntos', 1000, 0],
  ].map(([id, href, name, height, chartCount]) => ({
    id,
    path: '/customers',
    out: `${MET}/${name}`,
    viewport: { width: 1366, height },
    prepare: async (page) => {
      // Os mesmos 30 dias das outras telas de Métricas (o atendimento abre nos últimos 7)
      await go(page, `${href}${href.endsWith('queue') ? '' : '?period=last_30_days'}`, chartCount);
      await page.waitForTimeout(1200);
    },
    clip: async (page) => mainArea(page, height),
  })),
];
