// Prints da área: conversao-1 (Cupons, Frete +, Brindes, Compre junto e Descontos): as telas de
// personalizar e de métricas que completam os prints de conversao-ofertas.mjs.
import { highlight, areaOf, openInPanel, t } from '../helpers.mjs';

const BASE = 'cashing/recursos/vendas';
const TALL = { width: 1366, height: 1100 };

/** Tira o aviso temporário de recálculo das métricas e o overlay de erro do modo dev */
async function hideNotices(page) {
  await page.addStyleTag({ content: 'nuxt-error-overlay { display: none !important; }' });
  await page.evaluate(() => {
    document.querySelectorAll('[role="status"]').forEach((node) => {
      if (node.querySelector('svg') && node.textContent.length > 80) node.style.display = 'none';
    });
  });
  await page.waitForTimeout(300);
}

/** Espera os gráficos do ApexCharts desenharem */
async function charts(page, count = 1) {
  await page.waitForFunction((min) => document.querySelectorAll('.apexcharts-svg').length >= min, count, { timeout: 15000 });
  await page.waitForTimeout(800);
}

/** Abre a tela pelo painel e espera os gráficos desenharem (abrir direto deixa o gráfico em branco) */
async function go(page, href, count = 1) {
  await openInPanel(page, href);
  await page.waitForURL((url) => url.pathname === href);
  await charts(page, count);
  await hideNotices(page);
}

/** O card (UiCard) que contém o texto */
const cardWith = (page, text) => page.locator('main').getByText(text, { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"rounded-card")][1]');

/** A janela aberta */
const dialog = (page) => page.getByRole('dialog').first();

/** Abre uma seção recolhível (Personalizar mensagens) e devolve o bloco dela */
async function openDisclosure(page, title) {
  const trigger = page.locator('button[aria-expanded]').filter({ hasText: title }).first();
  await trigger.scrollIntoViewIfNeeded();
  if ((await trigger.getAttribute('aria-expanded')) !== 'true') await trigger.click();
  await page.waitForTimeout(500);
  const block = trigger.locator('xpath=..');
  await block.evaluate((node) => node.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(300);
  return block;
}

/** O botão "Ver métricas" do topo da tela da ferramenta, em destaque */
const metricsButtonShot = (id, path, folder) => ({
  id,
  path,
  out: `${BASE}/${folder}/metricas/botao-ver-metricas`,
  prepare: async (page) => {
    const button = page.getByRole('button', { name: 'Ver métricas', exact: true }).or(page.getByRole('link', { name: 'Ver métricas', exact: true })).first();
    await highlight(page, button, { padding: 4 });
  },
  clip: async (page) => {
    const menu = await page.locator('nav, aside').first().boundingBox();
    const left = Math.ceil(menu.x + menu.width) + 8;
    return { x: left, y: 0, width: page.viewportSize().width - left, height: 220 };
  },
});

/** "Pedidos com e sem <ferramenta>" e, quando houver, o recorte ao lado (ex.: tipo de cupom) */
const liftShot = (id, tool, folder, name, [pt, es], extra) => ({
  id,
  path: `/metrics/conversion/${tool}`,
  out: `${BASE}/${folder}/metricas/${name}`,
  viewport: { width: 1366, height: 1500 },
  prepare: async (page, { locale }) => {
    await hideNotices(page);
    await page.getByText(t(locale, `Pedidos com e sem ${pt}`, `Pedidos con y sin ${es}`), { exact: true }).first().waitFor({ timeout: 30000 });
    if (extra) await charts(page, 2);
    await page.waitForTimeout(800);
  },
  clip: async (page, { locale }) => {
    const lift = cardWith(page, t(locale, `Pedidos com e sem ${pt}`, `Pedidos con y sin ${es}`));
    await lift.scrollIntoViewIfNeeded();
    const targets = [lift];
    if (extra) targets.push(cardWith(page, extra(locale)));
    return areaOf(page, targets, 12);
  },
});

/** A janela de cores (Trocar cores), aberta pela tela Personalizar */
const colorsShot = (id, path, folder) => ({
  id,
  path,
  out: `${BASE}/${folder}/personalizar/trocar-cores`,
  viewport: TALL,
  prepare: async (page, { locale }) => {
    await page.getByRole('button', { name: t(locale, 'Trocar cores', 'Cambiar colores') }).first().click();
    await dialog(page).waitFor();
    await page.waitForTimeout(800);
  },
  clip: async (page) => areaOf(page, [dialog(page)], 0),
});

/** A janela lateral só até o último item: ela ocupa a altura toda da tela e deixaria um vão branco */
async function sheetClip(page) {
  const box = await dialog(page).boundingBox();
  const items = dialog(page).locator('[role="radio"], [role="option"], button, label, p');
  let bottom = box.y + 120;
  for (let index = 0; index < (await items.count()); index += 1) {
    const item = await items.nth(index).boundingBox();
    if (item && item.height > 0) bottom = Math.max(bottom, item.y + item.height);
  }
  return { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, bottom - box.y + 24) };
}

/** A janela de estilos (o "Trocar" do Estilo ou do Visual) */
const styleShot = (id, path, folder, label) => ({
  id,
  path,
  out: `${BASE}/${folder}/personalizar/${label}`,
  viewport: TALL,
  prepare: async (page, { locale }) => {
    await page.locator('main').getByText(t(locale, 'Trocar', 'Cambiar'), { exact: true }).first().click();
    await dialog(page).waitFor();
    await page.waitForTimeout(800);
  },
  clip: sheetClip,
});

/** Uma seção "Personalizar mensagens" aberta */
const textsShot = (id, path, folder, name, title) => ({
  id,
  path,
  out: `${BASE}/${folder}/personalizar/${name}`,
  viewport: { width: 1366, height: 1300 },
  prepare: async (page, { locale }) => {
    await openDisclosure(page, title(locale));
  },
  clip: async (page, { locale }) => {
    const block = page.locator('button[aria-expanded]').filter({ hasText: title(locale) }).first().locator('xpath=..');
    return areaOf(page, [block], 12);
  },
});

export const shots = [
  /* ---------- Cupons ---------- */
  colorsShot('conversao1-cupons-cores', '/coupons/settings', 'cupons'),
  metricsButtonShot('conversao1-cupons-botao-metricas', '/coupons', 'cupons'),
  liftShot('conversao1-cupons-com-e-sem', 'coupons', 'cupons', 'com-e-sem-cupom', ['Cupons', 'Cupones'], (locale) => t(locale, 'Vendas por tipo de cupom', 'Ventas por tipo de cupón')),

  /* ---------- Frete + ---------- */
  textsShot('conversao1-frete-mensagens', '/shipping/settings', 'frete', 'personalizar-mensagens', (locale) => t(locale, 'Personalizar mensagens', 'Personalizar mensajes')),
  {
    id: 'conversao1-frete-visao-geral',
    path: '/customers',
    out: `${BASE}/frete/metricas/frete-na-visao-geral`,
    viewport: { width: 1366, height: 1600 },
    prepare: async (page) => {
      await go(page, '/metrics', 1);
      const row = page.locator('main a[href="/shipping"]').first();
      await row.waitFor({ timeout: 30000 });
      await row.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      await highlight(page, row, { padding: 6 });
    },
    clip: async (page) => areaOf(page, [page.locator('main a[href="/shipping"]').first().locator('xpath=ancestor::*[contains(@class,"rounded-card")][1]')], 16),
  },
  {
    id: 'conversao1-frete-widget',
    path: '/metrics/dashboards/painel-segunda',
    out: `${BASE}/frete/metricas/widget-pedidos-com-frete-gratis`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await hideNotices(page);
      await charts(page, 3);
      await page.getByRole('button', { name: 'Editar', exact: true }).first().click();
      await page.waitForTimeout(600);
      await page.getByRole('button', { name: t(locale, 'Adicionar widget', 'Agregar widget'), exact: true }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(700);
      await dialog(page).locator('input').first().fill(t(locale, 'frete', 'envío'));
      await page.waitForTimeout(700);
      const option = dialog(page).getByText(t(locale, 'Pedidos com frete grátis', 'Pedidos con envío gratis')).first();
      await highlight(page, option.locator('xpath=ancestor::*[self::button or @role="option" or self::li][1]'), { padding: 4 });
    },
    clip: async (page) => areaOf(page, [dialog(page)], 12),
  },

  /* ---------- Brindes ---------- */
  styleShot('conversao1-brindes-estilo', '/gifts/settings', 'brindes', 'estilos'),
  textsShot('conversao1-brindes-mensagens', '/gifts/settings', 'brindes', 'mensagens-do-pop-up', (locale) => t(locale, 'Personalizar mensagens do pop-up', 'Personalizar mensajes del pop-up')),
  metricsButtonShot('conversao1-brindes-botao-metricas', '/gifts', 'brindes'),
  liftShot('conversao1-brindes-com-e-sem', 'gifts', 'brindes', 'com-e-sem-brinde', ['Brindes', 'Regalos']),

  /* ---------- Compre junto ---------- */
  styleShot('conversao1-compre-junto-visual', '/offers/settings', 'compre-junto', 'visuais'),
  metricsButtonShot('conversao1-compre-junto-botao-metricas', '/offers', 'compre-junto'),
  liftShot('conversao1-compre-junto-com-e-sem', 'offers', 'compre-junto', 'com-e-sem-compre-junto', ['Compre junto', 'Compra conjunta']),
  {
    id: 'conversao1-compre-junto-produtos',
    path: '/offers',
    out: `${BASE}/compre-junto/metricas/produtos-em-destaque`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page, { locale }) => {
      await go(page, '/metrics/conversion/offers', 1);
      await page.getByText(t(locale, 'Produtos em destaque', 'Productos destacados'), { exact: true }).first().waitFor({ timeout: 30000 });
      await page.waitForTimeout(800);
    },
    clip: async (page, { locale }) => {
      const card = cardWith(page, t(locale, 'Produtos em destaque', 'Productos destacados'));
      await card.scrollIntoViewIfNeeded();
      return areaOf(page, [card], 12);
    },
  },

  /* ---------- Descontos ---------- */
  metricsButtonShot('conversao1-descontos-botao-metricas', '/discounts', 'descontos'),
  liftShot('conversao1-descontos-com-e-sem', 'discounts', 'descontos', 'com-e-sem-desconto', ['Descontos', 'Descuentos']),
];
