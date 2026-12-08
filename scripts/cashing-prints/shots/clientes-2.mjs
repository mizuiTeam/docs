// Prints da área: clientes-2 (Clientes, Filtros, Segmentações e Campos personalizados).
// As respostas da API vêm de mock/routes/clientes-metricas.mjs (dona dos clientes, dos campos e
// das segmentações); os ajustes só destes prints ficam em mock/routes/clientes-2.mjs.
import { highlight, areaOf, t } from '../helpers.mjs';
import { CUSTOMERS } from '../mock/data.mjs';

const CUSTOMER = 70006;
const CLI = 'cashing/recursos/clientes/clientes';
const FIL = 'cashing/recursos/clientes/filtros';
const CAMPOS = 'cashing/recursos/clientes/campos-personalizados';

const CUSTOMER_NAME = CUSTOMERS.find((customer) => customer.id === CUSTOMER).name;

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

/** Abre a ficha clicando na lista, como a pessoa faz (abrir a ficha direto não desenha o gráfico) */
async function openRecord(page) {
  await page.locator('main input[type="search"], main input').first().fill(CUSTOMER_NAME);
  await page.waitForTimeout(1200);
  await page.getByText(CUSTOMER_NAME, { exact: true }).first().click();
  await page.waitForURL(new RegExp(`/customers/${CUSTOMER}`));
}

const button = (page, name) => page.getByRole('button', { name, exact: true }).first();
const moreActions = (page, locale) => page.getByRole('button', { name: t(locale, 'Mais ações', 'Más acciones') }).first();

/** O cartão (UiCard) que tem este título */
const card = (page, title) =>
  page.locator('.rounded-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).last();

/** O painel lateral ou a janela aberta por cima da tela (sem o aviso de erro do modo de desenvolvimento) */
const dialog = (page) => page.getByRole('dialog').filter({ hasNotText: 'Element not found' }).last();

/** Abre o painel Filtros e, nele, a escolha do critério de "Mais filtros" */
async function openCriteria(page, locale) {
  await button(page, 'Filtros').click();
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: t(locale, 'Adicionar filtro', 'Agregar filtro') }).first().click();
  await page.waitForTimeout(900);
}

/** "Valor total em compras" maior que R$ 500, como a lista guarda na URL */
const SPENT_FILTER = encodeURIComponent(JSON.stringify([
  { module: 'purchase', module_type: 'total_value', operator: 'greater_than', values: { value: 500 }, type: 'and' },
]));

export const shots = [
  /* ---------- Clientes ---------- */
  {
    id: 'clientes2-lista',
    path: '/customers',
    out: `${CLI}/lista-de-clientes`,
    prepare: async (page, { locale }) => highlight(page, button(page, t(locale, 'Cadastrar', 'Registrar'))),
  },
  {
    id: 'clientes2-acoes-da-linha',
    path: '/customers',
    out: `${CLI}/acoes-do-cliente`,
    prepare: async (page) => {
      await page.locator('tbody tr').first().getByRole('button').last().click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => areaOf(page, [page.locator('tbody tr').first(), page.getByRole('menu').first()], 12),
  },
  {
    id: 'clientes2-formulario',
    path: '/customers/new',
    out: `${CLI}/formulario-de-cadastro`,
    viewport: { width: 1366, height: 1340 },
    prepare: async (page, { locale }) => {
      const inputs = page.locator('main').first().locator('input');
      await inputs.nth(0).fill('Helena Duarte');
      await inputs.nth(1).fill('helena.duarte@exemplo.com');
      await page.locator('main input[type="tel"]').first().fill('11900004321');
      await page.locator('main h1').first().click();
      await highlight(page, button(page, t(locale, 'Cadastrar cliente', 'Registrar cliente')));
    },
    clip: async (page) => mainArea(page, 1340),
  },
  {
    id: 'clientes2-ficha',
    path: '/customers',
    out: `${CLI}/ficha-do-cliente`,
    viewport: { width: 1366, height: 1100 },
    prepare: async (page) => {
      await openRecord(page);
      await charts(page);
    },
    clip: async (page) => mainArea(page, 1100),
  },
  {
    id: 'clientes2-ficha-pedidos',
    path: `/customers/${CUSTOMER}/orders`,
    out: `${CLI}/ficha-aba-pedidos`,
    viewport: { width: 1366, height: 900 },
    clip: async (page) => mainArea(page, 900),
  },
  {
    id: 'clientes2-ficha-cashback',
    path: `/customers/${CUSTOMER}/cashback`,
    out: `${CLI}/ficha-aba-cashback`,
    clip: async (page) => mainArea(page),
  },
  {
    id: 'clientes2-ficha-dados',
    path: `/customers/${CUSTOMER}/data`,
    out: `${CLI}/ficha-aba-dados`,
    viewport: { width: 1366, height: 880 },
    clip: async (page) => mainArea(page, 880),
  },
  {
    id: 'clientes2-menu-acoes',
    path: '/customers',
    out: `${CLI}/menu-mais-acoes`,
    prepare: async (page, { locale }) => {
      await moreActions(page, locale).click();
      await page.waitForTimeout(500);
      await highlight(page, page.getByRole('menuitem', { name: 'Importar' }).first());
    },
    clip: async (page) => ({ ...(await mainArea(page)), height: 420 }),
  },
  {
    id: 'clientes2-importar',
    path: '/customers',
    out: `${CLI}/importar-planilha`,
    prepare: async (page, { locale }) => {
      await moreActions(page, locale).click();
      await page.getByRole('menuitem', { name: 'Importar' }).first().click();
      await page.waitForTimeout(800);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'clientes2-exportar',
    path: '/customers',
    out: `${CLI}/exportar-clientes`,
    prepare: async (page, { locale }) => {
      await moreActions(page, locale).click();
      await page.getByRole('menuitem', { name: 'Exportar' }).first().click();
      await page.waitForTimeout(800);
    },
    clip: async (page) => dialog(page),
  },
  /* ---------- Filtros ---------- */
  {
    id: 'clientes2-filtros-painel',
    path: '/customers',
    out: `${FIL}/painel-de-filtros`,
    prepare: async (page, { locale }) => {
      await button(page, 'Filtros').click();
      await page.waitForTimeout(600);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Adicionar filtro', 'Agregar filtro') }).first());
    },
    clip: async (page) => mainArea(page),
  },
  {
    id: 'clientes2-filtros-criterio',
    path: '/customers',
    out: `${FIL}/escolher-filtro`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await openCriteria(page, locale);
      const option = dialog(page).getByRole('button', { name: new RegExp(t(locale, 'Valor total em compras', 'Valor total en compras')) }).first();
      await highlight(page, option, { padding: 2 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'clientes2-filtros-valor',
    path: '/customers',
    out: `${FIL}/valor-do-filtro`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await openCriteria(page, locale);
      await dialog(page).getByText(t(locale, 'Valor total em compras (R$)', 'Valor total en compras ($)'), { exact: true }).first().click();
      await page.waitForTimeout(700);
      const value = dialog(page).locator('input:not([type="search"])').last();
      await value.fill('500');
      await dialog(page).locator('h2, h3').first().click().catch(() => {});
      await page.waitForTimeout(300);
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Aplicar filtro', 'Aplicar filtro') }).first());
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'clientes2-filtros-aplicados',
    path: `/customers?conditions=${SPENT_FILTER}`,
    out: `${FIL}/filtros-aplicados`,
    prepare: async (page, { locale }) => {
      await page.waitForTimeout(800);
      await highlight(page, page.getByText(t(locale, 'Limpar mais filtros', 'Limpiar más filtros'), { exact: true }).first().locator('xpath=..'));
    },
    clip: async (page) => ({ ...(await mainArea(page)), height: 560 }),
  },
  /* ---------- Campos personalizados ---------- */
  {
    id: 'clientes2-campos-lista',
    path: '/customers/properties',
    out: `${CAMPOS}/lista-de-campos`,
    prepare: async (page, { locale }) => highlight(page, page.getByRole('link', { name: t(locale, 'Cadastrar', 'Registrar') }).first()),
    clip: async (page) => mainArea(page, 612),
  },
  {
    id: 'clientes2-campos-novo',
    path: '/customers/properties/new',
    out: `${CAMPOS}/novo-campo`,
    viewport: { width: 1366, height: 1040 },
    prepare: async (page, { locale }) => {
      await page.locator('main input').first().fill(t(locale, 'Tamanho que veste', 'Talla que usa'));
      await page.waitForTimeout(300);
      await highlight(page, button(page, t(locale, 'Criar campo', 'Crear campo')));
    },
    clip: async (page) => mainArea(page, 1040),
  },
  {
    id: 'clientes2-campos-preencher',
    path: `/customers/${CUSTOMER}/edit`,
    out: `${CAMPOS}/preencher-no-cliente`,
    viewport: { width: 1366, height: 1500 },
    // Todos os campos preenchidos, para o print mostrar como cada tipo aparece
    mock: [['GET', /^\/customers\/70006$/, (result) => {
      const customer = result.data?.customer ?? result.customer;
      customer.properties = { ...customer.properties, numero_calcado: 37, como_conheceu: 'Instagram' };
      return result;
    }]],
    prepare: async (page, { locale }) => {
      await page.waitForTimeout(800);
      await highlight(page, button(page, t(locale, 'Salvar', 'Guardar')));
    },
    clip: async (page) => {
      // O título da seção é o mesmo nos dois idiomas
      const title = page.getByText('Campos personalizados', { exact: true }).last();
      await title.scrollIntoViewIfNeeded();
      const area = await mainArea(page);
      const top = await title.boundingBox();
      const y = Math.max(0, Math.floor(top.y) - 40);
      return { ...area, y, height: Math.min(page.viewportSize().height - y, 500) };
    },
  },
];
