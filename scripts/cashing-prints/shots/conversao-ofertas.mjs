// Prints da área: conversao-ofertas (Cupons, Frete +, Brindes, Compre junto, Descontos).
import { highlight, areaOf, t } from '../helpers.mjs';

const MENU = 'nav, aside';
const TALL = { width: 1366, height: 1100 };

/** A área de conteúdo, sem o menu lateral: do topo `top` até `bottom` (padrão: a tela toda) */
async function contentClip(page, { top = 0, bottom } = {}) {
  const menu = await page.locator(MENU).first().boundingBox();
  const left = Math.ceil(menu.x + menu.width) + 8;
  const viewport = page.viewportSize();
  const end = bottom ?? viewport.height;
  return { x: left, y: top, width: viewport.width - left, height: end - top };
}

/** A lista da tela: do topo até o fim da tabela, sem o menu lateral */
async function listClip(page) {
  const table = await page.locator('table').first().boundingBox();
  return contentClip(page, { bottom: Math.ceil(table.y + table.height) + 16 });
}

/** O "Personalizar": do título até os botões de salvar */
async function settingsClip(page) {
  const title = await page.locator('h1').first().boundingBox();
  const buttons = await page.locator('[data-form-actions]').first().boundingBox().catch(() => null);
  const preview = await page.locator('main aside').first().boundingBox().catch(() => null);
  const ends = [buttons, preview].filter(Boolean).map((box) => box.y + box.height + 16);
  const bottom = ends.length ? Math.max(...ends) : page.viewportSize().height;
  return contentClip(page, { top: Math.max(0, title.y - 16), bottom: Math.min(page.viewportSize().height, bottom) });
}

/** O botão que abre uma seção fechada do formulário, pelo título */
const sectionTrigger = (page, title) => page.locator('button[aria-expanded]').filter({ hasText: title }).first();

/** Abre a seção do formulário e devolve o bloco dela (o título e o conteúdo) */
async function openSection(page, title) {
  const trigger = sectionTrigger(page, title);
  await trigger.scrollIntoViewIfNeeded();
  if ((await trigger.getAttribute('aria-expanded')) !== 'true') await trigger.click();
  await page.waitForTimeout(400);
  const block = trigger.locator('xpath=..');
  await block.scrollIntoViewIfNeeded();
  return block;
}

/** A coluna do formulário (sem a prévia): o primeiro bloco do grid do `form` */
const formColumn = (page) => page.locator('form > div').first();

/** O "…" de uma linha da lista, aberto */
async function openRowMenu(page, locale, name) {
  const button = page.getByRole('button', { name: t(locale, `Ações de ${name}`, `Acciones de ${name}`), exact: true });
  await button.click();
  await page.waitForTimeout(400);
  return button;
}

/** O botão Cadastrar do topo da lista (link ou botão, conforme a tela) */
const registerButton = (page, locale) => {
  const name = t(locale, 'Cadastrar', 'Registrar');
  return page.getByRole('link', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first();
};

/**
 * A janela lateral aberta, só até o último campo: a janela ocupa a altura toda da tela e, sem
 * o recorte, o print teria um vão branco embaixo
 */
async function dialogClip(page) {
  const dialog = page.getByRole('dialog').first();
  const box = await dialog.boundingBox();
  const fields = dialog.locator('input:not([type="hidden"]), textarea, p, label, [role="radio"], [role="switch"], [role="checkbox"], [role="option"], li');
  const count = await fields.count();
  let bottom = box.y + 120;
  for (let index = 0; index < count; index += 1) {
    const field = await fields.nth(index).boundingBox();
    if (field && field.height > 0) bottom = Math.max(bottom, field.y + field.height);
  }
  const viewport = page.viewportSize();
  return { x: Math.max(0, box.x - 12), y: Math.max(0, box.y - 12), width: Math.min(viewport.width, box.width + 24), height: Math.min(viewport.height - Math.max(0, box.y - 12), bottom - box.y + 40) };
}

/** O botão de ícone do topo da tela pela dica (Personalizar, Ver métricas) */
const headerIcon = (page, label) => page.getByRole('button', { name: label, exact: true }).or(page.getByRole('link', { name: label, exact: true })).first();

/** A tela de métricas de uma ferramenta: sem o aviso de recálculo e sem o overlay de erro do modo dev */
async function prepareMetrics(page) {
  await page.addStyleTag({ content: 'nuxt-error-overlay { display: none !important; }' });
  // O aviso de recálculo é temporário: fica fora do print
  await page.evaluate(() => {
    document.querySelectorAll('[role="status"]').forEach((node) => {
      if (node.querySelector('svg') && node.textContent.length > 80) node.style.display = 'none';
    });
  });
  await page.waitForTimeout(1200);
}

/** Os cards de números e o ranking de uma tela de métricas */
function metricsShots(prefix, tool, folder, rankingTitle) {
  return [
    {
      id: `${prefix}-metricas`,
      path: `/metrics/conversion/${tool}`,
      out: `cashing/recursos/vendas/${folder}/metricas/metricas`,
      viewport: TALL,
      prepare: prepareMetrics,
      clip: async (page, { locale }) => {
        const heading = page.locator('h1').first();
        const ranking = page.getByText(rankingTitle(locale), { exact: true }).first();
        await ranking.scrollIntoViewIfNeeded();
        const kpis = page.locator('main').getByText(t(locale, 'Vendas', 'Ventas'), { exact: true }).first();
        // Os números do topo e o ranking ficam em telas diferentes: o print mostra o topo
        await heading.scrollIntoViewIfNeeded();
        const card = await kpis.locator('xpath=ancestor::*[contains(@class,"rounded")][1]').boundingBox();
        // Os números do topo e o primeiro gráfico, já desenhado
        const chart = page.locator('main .apexcharts-canvas').first();
        await chart.waitFor({ state: 'visible', timeout: 15000 });
        await page.waitForTimeout(800);
        const chartCard = await chart.locator('xpath=ancestor::*[contains(@class,"rounded-card")][1]').boundingBox();
        const bottom = Math.max(card.y + card.height, chartCard ? chartCard.y + chartCard.height : 0);
        return contentClip(page, { bottom: Math.ceil(bottom) + 16 });
      },
    },
    {
      id: `${prefix}-metricas-ranking`,
      path: `/metrics/conversion/${tool}`,
      out: `cashing/recursos/vendas/${folder}/metricas/metricas-ranking`,
      viewport: TALL,
      prepare: prepareMetrics,
      clip: async (page, { locale }) => {
        const title = page.getByText(rankingTitle(locale), { exact: true }).first();
        const card = title.locator('xpath=ancestor::section[1] | ancestor::*[contains(@class,"rounded-card")][1]').last();
        await card.scrollIntoViewIfNeeded();
        return areaOf(page, [card], 12);
      },
    },
  ];
}

/* ---------- Cupons ---------- */

const COUPONS = 'cashing/recursos/vendas/cupons';

const coupons = [
  {
    id: 'cupons-lista',
    path: '/coupons',
    out: `${COUPONS}/como-funciona/lista-de-cupons`,
    viewport: TALL,
    prepare: async (page, { locale }) => highlight(page, registerButton(page, locale), { padding: 4 }),
    clip: listClip,
  },
  {
    id: 'cupons-codigo-e-desconto',
    path: '/coupons/new',
    out: `${COUPONS}/como-funciona/codigo-e-desconto`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await page.locator('input[name="code"]').fill('BEMVINDO10');
      await page.locator('input[name="value"]').fill('10');
      await page.waitForTimeout(300);
      await highlight(page, page.locator('input[name="code"]').locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, page.getByRole('radiogroup').first(), { step: 2, padding: 4 });
      await highlight(page, page.locator('input[name="value"]').locator('xpath=..'), { step: 3, padding: 4 });
    },
    clip: async (page) => {
      const card = page.locator('form > div > div').first();
      return areaOf(page, [card, page.locator('form aside')], 16);
    },
  },
  {
    id: 'cupons-brinde',
    path: '/coupons/3104',
    out: `${COUPONS}/como-funciona/cupom-com-brinde`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await highlight(page, page.locator('form').getByRole('radio', { name: new RegExp(t(locale, 'Brinde', 'Regalo')) }).first(), { step: 1, padding: 4 });
      const gifts = page.locator('form').getByText(t(locale, 'Brindes', 'Regalos'), { exact: true }).first().locator('xpath=ancestor::*[.//button][1]');
      await highlight(page, gifts, { step: 2, padding: 8 });
    },
    clip: async (page) => areaOf(page, [page.locator('form > div > div').first(), page.locator('form aside')], 16),
  },
  {
    id: 'cupons-quando-vale',
    path: '/coupons/new',
    out: `${COUPONS}/como-funciona/quando-vale`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page, { locale }) => {
      const block = await openSection(page, t(locale, 'Quando vale', 'Cuándo vale'));
      const select = block.locator('button[aria-haspopup], [role="combobox"]').first();
      await select.evaluate((node) => node.scrollIntoView({ block: 'start' }));
      await page.evaluate(() => document.querySelector('main')?.scrollBy(0, -140));
      await select.click();
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => {
      const block = sectionTrigger(page, t(locale, 'Quando vale', 'Cuándo vale')).locator('xpath=..');
      const list = page.locator('[data-reka-popper-content-wrapper]').first();
      return areaOf(page, [block, list], 16);
    },
  },
  {
    id: 'cupons-regras-de-uso',
    path: '/coupons/3101',
    out: `${COUPONS}/como-funciona/regras-de-uso`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await openSection(page, t(locale, 'Regras de uso', 'Reglas de uso'));
    },
    clip: async (page, { locale }) => areaOf(page, [sectionTrigger(page, t(locale, 'Regras de uso', 'Reglas de uso')).locator('xpath=..')], 12),
  },
  {
    id: 'cupons-onde-vale',
    path: '/coupons/3107',
    out: `${COUPONS}/como-funciona/onde-vale`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await openSection(page, t(locale, 'Onde vale', 'Dónde vale'));
    },
    clip: async (page, { locale }) => areaOf(page, [sectionTrigger(page, t(locale, 'Onde vale', 'Dónde vale')).locator('xpath=..')], 12),
  },
  {
    id: 'cupons-exibicao',
    path: '/coupons/new',
    out: `${COUPONS}/como-funciona/exibicao-na-loja`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await page.locator('input[name="code"]').fill('BEMVINDO10');
      await page.locator('input[name="value"]').fill('10');
      const block = await openSection(page, t(locale, 'Exibição na loja', 'Exhibición en la tienda'));
      await block.locator('textarea').fill(t(locale, '10% OFF na primeira compra', '10% OFF en la primera compra'));
      const save = page.getByRole('button', { name: t(locale, 'Criar cupom', 'Crear cupón'), exact: true }).first();
      await save.scrollIntoViewIfNeeded();
      await highlight(page, save, { padding: 4 });
      await block.scrollIntoViewIfNeeded();
    },
    clip: async (page, { locale }) => {
      const block = sectionTrigger(page, t(locale, 'Exibição na loja', 'Exhibición en la tienda')).locator('xpath=..');
      const save = page.getByRole('button', { name: t(locale, 'Criar cupom', 'Crear cupón'), exact: true }).first();
      return areaOf(page, [block, save], 16);
    },
  },
  {
    id: 'cupons-acoes',
    path: '/coupons',
    out: `${COUPONS}/como-funciona/acoes-do-cupom`,
    prepare: async (page, { locale }) => {
      await openRowMenu(page, locale, 'BEMVINDO10');
    },
    clip: async (page, { locale }) => {
      const row = page.getByRole('row').filter({ hasText: 'BEMVINDO10' }).first();
      const menu = page.getByRole('menu').first();
      const box = await areaOf(page, [row, menu], 16);
      const clip = await contentClip(page);
      return { ...box, x: clip.x, width: clip.width };
    },
  },
  {
    id: 'cupons-personalizar-botao',
    path: '/coupons',
    out: `${COUPONS}/personalizar/botao-personalizar`,
    prepare: async (page) => {
      await highlight(page, headerIcon(page, 'Personalizar'), { step: 1, padding: 4 });
      await highlight(page, headerIcon(page, 'Ver métricas'), { step: 2, padding: 4 });
    },
    clip: async (page) => contentClip(page, { bottom: 430 }),
  },
  {
    id: 'cupons-personalizar',
    path: '/coupons/settings',
    out: `${COUPONS}/personalizar/personalizar`,
    viewport: { width: 1366, height: 1300 },
    clip: settingsClip,
  },
  ...metricsShots('cupons', 'coupons', 'cupons', (locale) => t(locale, 'Cupons que mais venderam', 'Cupones que más vendieron')),
];


/* ---------- Telas que se repetem nas cinco ferramentas ---------- */

/** A lista, com o Cadastrar em destaque */
const listShot = (id, path, out) => ({
  id,
  path,
  out,
  viewport: TALL,
  prepare: async (page, { locale }) => highlight(page, registerButton(page, locale), { padding: 4 }),
  clip: listClip,
});

/** O topo da lista com os botões Personalizar (1) e Ver métricas (2), quando a ferramenta tem */
const headerShot = (id, path, out, { metrics = true } = {}) => ({
  id,
  path,
  out,
  prepare: async (page) => {
    await highlight(page, headerIcon(page, 'Personalizar'), { step: 1, padding: 4 });
    if (metrics) await highlight(page, headerIcon(page, 'Ver métricas'), { step: 2, padding: 4 });
  },
  clip: async (page) => contentClip(page, { bottom: 430 }),
});

/** O "…" de uma linha aberto */
/** `names`: o nome da linha em cada idioma ([pt, es]) */
const rowMenuShot = (id, path, out, [pt, es = pt]) => ({
  id,
  path,
  out,
  prepare: async (page, { locale }) => {
    await openRowMenu(page, locale, t(locale, pt, es));
  },
  clip: async (page, { locale }) => {
    const row = page.getByRole('row').filter({ hasText: t(locale, pt, es) }).first();
    const menu = page.getByRole('menu').first();
    const box = await areaOf(page, [row, menu], 16);
    const clip = await contentClip(page);
    return { ...box, x: clip.x, width: clip.width };
  },
});

/** O "Personalizar" inteiro, do título aos botões */
const settingsShot = (id, path, out, height = 1500) => ({ id, path, out, viewport: { width: 1366, height }, clip: settingsClip });

/** Uma seção do formulário aberta (`title` por idioma); `fill` prepara os campos antes */
const sectionShot = (id, path, out, title, { fill, extra, viewport = TALL } = {}) => ({
  id,
  path,
  out,
  viewport,
  prepare: async (page, context) => {
    if (fill) await fill(page, context);
    const block = await openSection(page, title(context.locale));
    if (extra) await extra(page, context, block);
    await block.scrollIntoViewIfNeeded();
  },
  clip: async (page, { locale }) => areaOf(page, [sectionTrigger(page, title(locale)).locator('xpath=..')], 12),
});

/** Um card do formulário (aberto sempre) pelo título */
const cardOf = (page, title) => page.locator('form').getByText(title, { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"rounded-card")][1]');

/** O botão de criar (ou salvar) no fim do formulário, em destaque, com o bloco de cima */
const submitShot = (id, path, out, label, { fill, above } = {}) => ({
  id,
  path,
  out,
  viewport: TALL,
  prepare: async (page, context) => {
    if (fill) await fill(page, context);
    const submit = page.getByRole('button', { name: label(context.locale), exact: true }).first();
    await submit.scrollIntoViewIfNeeded();
    await highlight(page, submit, { padding: 4 });
  },
  clip: async (page, context) => {
    const submit = page.getByRole('button', { name: label(context.locale), exact: true }).first();
    const targets = [submit];
    if (above) targets.push(await above(page, context));
    return areaOf(page, targets, 16);
  },
});

/** O nome digitado no campo `name` (ou `title`) */
const typeName = (selector, pt, es) => async (page, { locale }) => {
  await page.locator(selector).fill(t(locale, pt, es));
  await page.waitForTimeout(300);
};

/* ---------- Frete + ---------- */

const SHIPPING = 'cashing/recursos/vendas/frete';
const shippingName = typeName('input[name="name"]', 'Frete grátis acima de R$ 199', 'Envío gratis desde R$ 199');

const shipping = [
  listShot('frete-lista', '/shipping', `${SHIPPING}/como-funciona/lista-de-regras`),
  {
    id: 'frete-regra',
    path: '/shipping/new',
    out: `${SHIPPING}/como-funciona/nome-e-tipo-de-frete`,
    viewport: TALL,
    prepare: async (page, context) => {
      await shippingName(page, context);
      await highlight(page, page.locator('input[name="name"]').locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, page.getByRole('radiogroup').first(), { step: 2, padding: 4 });
    },
    clip: async (page) => areaOf(page, [page.locator('form > div > div').first(), page.locator('form aside')], 16),
  },
  sectionShot('frete-pedido-minimo', '/shipping/new', `${SHIPPING}/como-funciona/pedido-minimo`, (locale) => t(locale, 'Pedido mínimo', 'Pedido mínimo'), {
    extra: async (page) => {
      await page.locator('input[name="min_price"]').fill('199');
      await highlight(page, page.locator('input[name="min_price"]').locator('xpath=..'), { padding: 4 });
    },
  }),
  /* "Quem recebe" só existe em contas do Brasil (idioma br) */
  { ...sectionShot('frete-estados', '/shipping/new', `${SHIPPING}/como-funciona/quem-recebe-estados`, (locale) => t(locale, 'Quem recebe', 'Quién recibe'), {
    viewport: { width: 1366, height: 1300 },
    extra: async (page, { locale }, block) => {
      await block.getByText(t(locale, 'Estados', 'Estados'), { exact: true }).first().click();
      await page.waitForTimeout(500);
      for (const state of ['SP', 'RJ', 'MG', 'ES']) {
        const option = block.getByText(state, { exact: true }).first();
        if (await option.count()) await option.click();
      }
      await page.waitForTimeout(300);
    },
  }), locales: ['pt'] },
  { ...sectionShot('frete-cep', '/shipping/new', `${SHIPPING}/como-funciona/quem-recebe-faixa-de-cep`, (locale) => t(locale, 'Quem recebe', 'Quién recibe'), {
    extra: async (page, { locale }, block) => {
      await block.getByText(t(locale, 'Faixa de CEP', 'Rango de CEP'), { exact: true }).first().click();
      await page.waitForTimeout(400);
      await page.locator('input[name="start_zipcode"]').pressSequentially('13000000');
      await page.locator('input[name="end_zipcode"]').pressSequentially('13139999');
      await page.waitForTimeout(300);
    },
  }), locales: ['pt'] },
  submitShot('frete-criar', '/shipping/new', `${SHIPPING}/como-funciona/criar-regra`, (locale) => t(locale, 'Criar regra', 'Crear regla'), {
    fill: shippingName,
    above: async (page) => page.locator('form [role="status"], form [role="note"], form .rounded-card').filter({ hasText: 'Nuvemshop' }).last(),
  }),
  rowMenuShot('frete-acoes', '/shipping', `${SHIPPING}/como-funciona/acoes-da-regra`, ['Frete R$ 9,90 no Sudeste', 'Envío R$ 9,90 en el Sudeste']),
  headerShot('frete-personalizar-botao', '/shipping', `${SHIPPING}/personalizar/botao-personalizar`, { metrics: false }),
  settingsShot('frete-personalizar', '/shipping/settings', `${SHIPPING}/personalizar/personalizar`),
];

/* ---------- Brindes ---------- */

const GIFTS = 'cashing/recursos/vendas/brindes';

const gifts = [
  listShot('brindes-lista', '/gifts', `${GIFTS}/como-funciona/lista-de-regras`),
  {
    id: 'brindes-nome-e-formato',
    path: '/gifts/new',
    out: `${GIFTS}/como-funciona/nome-e-formato`,
    viewport: TALL,
    prepare: async (page, context) => {
      await typeName('input[name="name"]', 'Necessaire nas compras acima de R$ 299', 'Neceser en compras desde R$ 299')(page, context);
      await highlight(page, page.locator('input[name="name"]').locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, page.locator('form').getByRole('button', { name: new RegExp(t(context.locale, 'Trocar', 'Cambiar')) }).first(), { step: 2, padding: 4 });
      await highlight(page, page.locator('form').getByText(t(context.locale, 'Escolher brindes', 'Elegir obsequios'), { exact: true }).first().locator('xpath=ancestor::*[self::button or self::div][2]'), { step: 3, padding: 4 });
    },
    clip: async (page, { locale }) => areaOf(page, [cardOf(page, t(locale, 'Regra de brinde', 'Regla de obsequio'))], 16),
  },
  {
    id: 'brindes-formatos',
    path: '/gifts/new',
    out: `${GIFTS}/como-funciona/formatos-de-brinde`,
    prepare: async (page, { locale }) => {
      await page.locator('form').getByRole('button', { name: new RegExp(t(locale, 'Trocar', 'Cambiar')) }).first().click();
      await page.waitForTimeout(700);
    },
    clip: dialogClip,
  },
  {
    id: 'brindes-escolher-produtos',
    path: '/gifts/new',
    out: `${GIFTS}/como-funciona/escolher-produtos`,
    prepare: async (page, { locale }) => {
      await page.locator('form').getByText(t(locale, 'Escolher brindes', 'Elegir obsequios'), { exact: true }).first().click();
      await page.waitForTimeout(900);
      const dialog = page.getByRole('dialog').first();
      await dialog.getByText('Body Canelado Branco', { exact: true }).first().click();
      await page.waitForTimeout(400);
    },
    clip: async (page) => areaOf(page, [page.getByRole('dialog').first()], 16),
  },
  {
    id: 'brindes-lista-de-brindes',
    path: '/gifts/5103',
    out: `${GIFTS}/como-funciona/brindes-escolhidos`,
    viewport: TALL,
    clip: async (page, { locale }) => areaOf(page, [cardOf(page, t(locale, 'Regra de brinde', 'Regla de obsequio'))], 16),
  },
  {
    id: 'brindes-quando-ganha',
    path: '/gifts/5101',
    out: `${GIFTS}/como-funciona/quando-o-cliente-ganha`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await cardOf(page, t(locale, 'Quando o cliente ganha', 'Cuándo gana el cliente')).scrollIntoViewIfNeeded();
    },
    clip: async (page, { locale }) => areaOf(page, [cardOf(page, t(locale, 'Quando o cliente ganha', 'Cuándo gana el cliente'))], 12),
  },
  {
    id: 'brindes-ajustes',
    path: '/gifts/new',
    out: `${GIFTS}/como-funciona/ajustes-e-criar-regra`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      const submit = page.getByRole('button', { name: t(locale, 'Criar regra', 'Crear regla'), exact: true }).first();
      await submit.scrollIntoViewIfNeeded();
      await highlight(page, submit, { padding: 4 });
    },
    clip: async (page, { locale }) => {
      const title = page.locator('form').getByText(t(locale, 'Ajustes', 'Ajustes'), { exact: true }).first();
      const submit = page.getByRole('button', { name: t(locale, 'Criar regra', 'Crear regla'), exact: true }).first();
      return areaOf(page, [title, submit], 16);
    },
  },
  {
    id: 'brindes-modo',
    path: '/gifts/5101',
    out: `${GIFTS}/como-funciona/como-o-brinde-entra-no-carrinho`,
    prepare: async (page, { locale }) => {
      await page.locator('form').getByText(t(locale, 'Como o brinde entra no carrinho', 'Cómo entra el obsequio en el carrito'), { exact: true }).first().click();
      await page.waitForTimeout(800);
    },
    clip: dialogClip,
  },
  {
    id: 'brindes-limites',
    path: '/gifts/5103',
    out: `${GIFTS}/como-funciona/limites-da-campanha`,
    prepare: async (page, { locale }) => {
      await page.locator('form').getByText(t(locale, 'Limites da campanha', 'Límites de la campaña'), { exact: true }).first().click();
      await page.waitForTimeout(800);
    },
    clip: dialogClip,
  },
  rowMenuShot('brindes-acoes', '/gifts', `${GIFTS}/como-funciona/acoes-da-regra`, ['Monte seu kit de mimos', 'Arma tu kit de regalos']),
  headerShot('brindes-personalizar-botao', '/gifts', `${GIFTS}/personalizar/botao-personalizar`),
  settingsShot('brindes-personalizar', '/gifts/settings', `${GIFTS}/personalizar/personalizar`, 2400),
  ...metricsShots('brindes', 'gifts', 'brindes', (locale) => t(locale, 'Regras de brinde', 'Reglas de regalo')),
];

/* ---------- Compre junto ---------- */

const OFFERS = 'cashing/recursos/vendas/compre-junto';

const offers = [
  listShot('compre-junto-lista', '/offers', `${OFFERS}/como-funciona/lista-de-ofertas`),
  {
    id: 'compre-junto-essencial',
    path: '/offers/new',
    out: `${OFFERS}/como-funciona/nome-e-onde-aparece`,
    viewport: TALL,
    prepare: async (page, context) => {
      await typeName('input[name="name"]', 'Look completo: vestido + sandália', 'Look completo: vestido + sandalia')(page, context);
      await page.locator('input[name="description"]').fill(t(context.locale, 'Complete o look com 10% OFF', 'Completa el look con 10% OFF'));
      await highlight(page, page.locator('input[name="name"]').locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, page.getByRole('radiogroup').first(), { step: 2, padding: 4 });
      await highlight(page, page.locator('input[name="description"]').locator('xpath=..'), { step: 3, padding: 4 });
    },
    // Só o card "O essencial": sem produtos escolhidos, a prévia ainda está vazia
    clip: async (page, { locale }) => areaOf(page, [cardOf(page, t(locale, 'O essencial', 'Lo esencial'))], 16),
  },
  {
    id: 'compre-junto-produtos',
    path: '/offers/6101',
    out: `${OFFERS}/como-funciona/produtos-sugeridos`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page, { locale }) => {
      await cardOf(page, t(locale, 'Produtos sugeridos', 'Productos sugeridos')).scrollIntoViewIfNeeded();
    },
    clip: async (page, { locale }) => areaOf(page, [cardOf(page, t(locale, 'Produtos sugeridos', 'Productos sugeridos')), page.locator('form aside')], 12),
  },
  {
    id: 'compre-junto-automatico',
    path: '/offers/6103',
    out: `${OFFERS}/como-funciona/recomendacao-automatica`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page, { locale }) => {
      await cardOf(page, t(locale, 'Produtos sugeridos', 'Productos sugeridos')).scrollIntoViewIfNeeded();
    },
    clip: async (page, { locale }) => areaOf(page, [cardOf(page, t(locale, 'Produtos sugeridos', 'Productos sugeridos'))], 12),
  },
  sectionShot('compre-junto-onde-vale', '/offers/6101', `${OFFERS}/como-funciona/onde-vale`, (locale) => t(locale, 'Onde vale', 'Dónde vale')),
  submitShot('compre-junto-criar', '/offers/new', `${OFFERS}/como-funciona/criar-compre-junto`, (locale) => t(locale, 'Criar compre junto', 'Crear compra conjunta'), {
    above: async (page, { locale }) => sectionTrigger(page, t(locale, 'Validade', 'Validez')).locator('xpath=..'),
  }),
  rowMenuShot('compre-junto-acoes', '/offers', `${OFFERS}/como-funciona/acoes-da-oferta`, ['Acessórios no carrinho', 'Accesorios en el carrito']),
  headerShot('compre-junto-personalizar-botao', '/offers', `${OFFERS}/personalizar/botao-personalizar`),
  settingsShot('compre-junto-personalizar', '/offers/settings', `${OFFERS}/personalizar/personalizar`),
  ...metricsShots('compre-junto', 'offers', 'compre-junto', (locale) => t(locale, 'Ofertas que mais venderam', 'Ofertas que más vendieron')),
];

/* ---------- Descontos ---------- */

const DISCOUNTS = 'cashing/recursos/vendas/descontos';

const discounts = [
  listShot('descontos-lista', '/discounts', `${DISCOUNTS}/como-funciona/lista-de-descontos`),
  {
    id: 'descontos-faixas',
    path: '/discounts/new',
    out: `${DISCOUNTS}/como-funciona/nome-tipo-e-faixas`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page, { locale }) => {
      await page.locator('input[name="title"]').fill(t(locale, 'Leve mais, pague menos', 'Lleva más, paga menos'));
      const tiers = [['2', '5'], ['3', '10'], ['5', '15']];
      for (const [index, [quantity, value]] of tiers.entries()) {
        if (index > 0) {
          await page.locator('form').getByRole('button', { name: t(locale, 'Adicionar faixa', 'Agregar tramo') }).first().click();
          await page.waitForTimeout(300);
        }
        await page.locator(`input[name="discounts[${index}].quantity"]`).fill(quantity);
        await page.locator(`input[name="discounts[${index}].value"]`).fill(value);
      }
      await page.waitForTimeout(400);
      await highlight(page, page.locator('input[name="title"]').locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, page.getByRole('radiogroup').first(), { step: 2, padding: 4 });
      await highlight(page, page.locator('form').getByText(t(locale, 'Faixas de desconto', 'Tramos de descuento'), { exact: true }).first(), { step: 3, padding: 4 });
    },
    clip: async (page) => areaOf(page, [page.locator('form > div > div').first(), page.locator('form aside')], 16),
  },
  {
    id: 'descontos-leve-pague',
    path: '/discounts/7103',
    out: `${DISCOUNTS}/como-funciona/leve-x-pague-y`,
    viewport: { width: 1366, height: 1300 },
    clip: async (page) => areaOf(page, [page.locator('form > div > div').first(), page.locator('form aside')], 16),
  },
  sectionShot('descontos-quando-vale', '/discounts/7104', `${DISCOUNTS}/como-funciona/quando-vale`, (locale) => t(locale, 'Quando vale', 'Cuándo vale')),
  sectionShot('descontos-combinar', '/discounts/7101', `${DISCOUNTS}/como-funciona/junto-com-outras-promocoes`, (locale) => t(locale, 'Junto com outras promoções', 'Junto con otras promociones')),
  sectionShot('descontos-na-loja', '/discounts/7101', `${DISCOUNTS}/personalizar/na-loja`, (locale) => t(locale, 'Na loja', 'En la tienda'), { viewport: { width: 1366, height: 1300 } }),
  rowMenuShot('descontos-acoes', '/discounts', `${DISCOUNTS}/como-funciona/acoes-do-desconto`, ['Leve mais, pague menos', 'Lleva más, paga menos']),
  headerShot('descontos-personalizar-botao', '/discounts', `${DISCOUNTS}/personalizar/botao-personalizar`),
  settingsShot('descontos-personalizar', '/discounts/settings', `${DISCOUNTS}/personalizar/personalizar`),
  ...metricsShots('descontos', 'discounts', 'descontos', (locale) => t(locale, 'Descontos que mais venderam', 'Descuentos que más vendieron')),
];

export const shots = [...coupons, ...shipping, ...gifts, ...offers, ...discounts];
