// Prints da área: conversao-loja (Avise-me, Avaliações, Captura de leads, Guia de medidas e
// Provador virtual), com as telas de métricas de cada ferramenta.
import { highlight, areaOf, t } from '../helpers.mjs';
import { userMe } from '../mock/session.mjs';

const MAIN = 'main';

/** A área do conteúdo (sem o menu lateral), do topo até `bottom` (px da tela) */
export async function contentArea(page, bottom) {
  const box = await page.locator(MAIN).first().boundingBox();
  const viewport = page.viewportSize();
  return { x: box.x, y: 0, width: viewport.width - box.x, height: Math.min(bottom ?? viewport.height, viewport.height) };
}

/** Recorta do topo do conteúdo até o fim do elemento, com folga */
async function contentUntil(page, locator, padding = 24) {
  const box = await locator.boundingBox();
  return contentArea(page, Math.ceil(box.y + box.height + padding));
}

const byName = (page, role, name) => page.getByRole(role, { name, exact: true }).first();
const menuItem = (page, name) => page.getByRole('menuitem', { name, exact: true }).first();

export async function openMenu(page, label) {
  await page.getByRole('button', { name: label, exact: true }).first().click();
  await page.getByRole('menuitem').first().waitFor();
  await page.waitForTimeout(300);
}

/** As seções que abrem e fecham nos formulários (o cabeçalho é um botão com o título) */
export async function expand(page, title) {
  const header = page.getByRole('button', { name: new RegExp(`^${title}`) }).first();
  await header.scrollIntoViewIfNeeded();
  if ((await header.getAttribute('aria-expanded')) !== 'true') await header.click();
  await page.waitForTimeout(500);
  return header;
}

/** Abre a seção e a leva para o topo da tela (a prévia ao lado acompanha a rolagem) */
export async function openSection(page, title) {
  const header = await expand(page, title);
  await header.evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(600);
  return header;
}

/**
 * As métricas de uma ferramenta, abertas pelo botão "Ver métricas" da própria tela (como a pessoa
 * faz). Abrir a URL direto deixa os gráficos em branco no painel em modo de desenvolvimento.
 * O aviso temporário de "números sendo atualizados" sai do print.
 */
export async function openMetrics(page, feature) {
  await page.locator(`a[href="/metrics/conversion/${feature}"]`).first().click();
  await page.waitForURL(new RegExp(`/metrics/conversion/${feature}`));
  await page.waitForSelector('.apexcharts-svg', { timeout: 15000 });
  await page.addStyleTag({ content: 'main [role="status"] { display: none !important; }' });
  await page.waitForTimeout(1500);
}

/**
 * A sessão de demonstração vem com a assinatura "active", que o painel não reconhece como paga:
 * o cadastro do provador volta para a lista. Aqui o /user/me sai com a assinatura paga e em dia.
 */
/** As métricas até o fim do quadro do funil ("Do interesse à compra"): números, gráfico diário e funil */
export async function metricsArea(page, { locale }) {
  // O recorte vai até o card mais baixo entre o funil e o "com e sem"; sem nenhum deles, até o fim do primeiro gráfico (o dia a dia)
  const funnel = page.getByText(t(locale, 'Do interesse à compra', 'Del interés a la compra'), { exact: true }).first();
  const lift = page.getByText(new RegExp(t(locale, '^Pedidos com e sem ', '^Pedidos con y sin '))).first();
  const titles = [];
  for (const candidate of [funnel, lift]) if (await candidate.count()) titles.push(candidate);
  if (!titles.length) titles.push(page.locator(`${MAIN} .apexcharts-canvas`).first());
  let bottom = 0;
  for (const title of titles) {
    bottom = Math.max(bottom, await title.evaluate((element) => {
      let card = element;
      while (card.parentElement && getComputedStyle(card).borderTopLeftRadius === '0px') card = card.parentElement;
      return card.getBoundingClientRect().bottom;
    }));
  }
  return contentArea(page, Math.ceil(bottom + 24));
}

export async function withPaidPlan(page, locale) {
  const user = userMe(locale);
  user.plan = { ...user.plan, status: 'paid', next_billing_at: '2030-01-01 00:00:00' };
  await page.route('**/apiBase/user/me', (route) => route.fulfill({ json: { data: user } }));
  await page.reload();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1200);
}

const IMG = 'cashing/recursos/vendas';

/* ---------- Avise-me ---------- */

const avise = [
  {
    id: 'avise-me-lista',
    path: '/warn_me',
    out: `${IMG}/avise-me/como-funciona/lista-de-produtos-esperando-aviso`,
    prepare: async (page, { locale }) => highlight(page, page.getByRole('tablist').first(), { padding: 4 }),
    clip: (page) => contentArea(page),
  },
  {
    id: 'avise-me-menu-produto',
    path: '/warn_me',
    out: `${IMG}/avise-me/como-funciona/menu-do-produto`,
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de Vestido Midi Floral', 'Acciones de Vestido Midi Floral'));
      await highlight(page, menuItem(page, t(locale, 'Ver quem pediu', 'Ver quién pidió')), { padding: 2 });
    },
    clip: async (page) => areaOf(page, [page.getByRole('menu').first(), page.getByRole('row').last()], 24),
  },
  {
    id: 'avise-me-quem-pediu',
    path: '/warn_me',
    out: `${IMG}/avise-me/como-funciona/quem-pediu-aviso`,
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de Vestido Midi Floral', 'Acciones de Vestido Midi Floral'));
      await menuItem(page, t(locale, 'Ver quem pediu', 'Ver quién pidió')).click();
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(800);
    },
    clip: (page) => page.getByRole('dialog').first(),
  },
  {
    id: 'avise-me-abrir-personalizar',
    path: '/warn_me',
    out: `${IMG}/avise-me/personalizar/abrir-personalizar`,
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Mais ações', 'Más acciones'));
      await highlight(page, menuItem(page, 'Personalizar'), { padding: 2 });
    },
    clip: async (page) => {
      const viewport = page.viewportSize();
      return { x: viewport.width - 620, y: 0, width: 620, height: 300 };
    },
  },
  {
    id: 'avise-me-personalizar-botao',
    path: '/warn_me/settings',
    out: `${IMG}/avise-me/personalizar/personalizar-botao`,
    viewport: { width: 1366, height: 1100 },
    prepare: async (page, { locale }) => highlight(page, page.getByText(t(locale, 'Cores do botão', 'Colores del botón'), { exact: true }).first().locator('..'), { padding: 6 }),
    clip: async (page, { locale }) => contentUntil(page, page.getByRole('button', { name: t(locale, 'Salvar', 'Guardar'), exact: true }).first()),
  },
  {
    id: 'avise-me-personalizar-janela',
    path: '/warn_me/settings',
    out: `${IMG}/avise-me/personalizar/personalizar-janela-do-pedido`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await byName(page, 'tab', t(locale, 'Janela', 'Ventana')).click().catch(() => {});
      await openSection(page, t(locale, 'Janela do pedido', 'Ventana del pedido'));
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avise-me-personalizar-email',
    path: '/warn_me/settings',
    out: `${IMG}/avise-me/personalizar/personalizar-email-de-aviso`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await byName(page, 'tab', t(locale, 'E-mail', 'Correo')).click().catch(() => {});
      await openSection(page, t(locale, 'E-mail de aviso', 'Correo de aviso'));
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avise-me-metricas',
    path: '/warn_me',
    out: `${IMG}/avise-me/metricas/metricas-do-avise-me`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page) => openMetrics(page, 'warn_me'),
    clip: (page, context) => metricsArea(page, context),
  },
];

/* ---------- Avaliações ---------- */

const SAVE = (locale) => t(locale, 'Salvar', 'Guardar');
/** O rótulo de um campo e o que vem com ele (o bloco do campo) */
const field = (page, label) => page.getByText(label, { exact: true }).first().locator('xpath=..');

const avaliacoes = [
  {
    id: 'avaliacoes-lista',
    path: '/evaluations',
    out: `${IMG}/avaliacoes/como-funciona/lista-de-avaliacoes`,
    viewport: { width: 1920, height: 900 },
    prepare: async (page, { locale }) => highlight(page, byName(page, 'button', t(locale, 'Cadastrar', 'Registrar')), { padding: 4 }),
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-cadastrar',
    path: '/evaluations/new',
    out: `${IMG}/avaliacoes/como-funciona/cadastrar-avaliacao`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await page.getByRole('textbox').filter({ hasNot: page.locator('[type=search]') }).last().fill(t(locale, 'A saia é exatamente como na foto. Recebi muitos elogios!', 'La falda es exactamente como en la foto. ¡Recibí muchos elogios!'));
      await highlight(page, field(page, t(locale, 'O que você vai cadastrar?', '¿Qué vas a registrar?')), { step: 1, padding: 6 });
      await highlight(page, field(page, t(locale, 'Produto avaliado', 'Producto reseñado')), { step: 2, padding: 6 });
      await highlight(page, field(page, t(locale, 'Que nota a pessoa deu ao produto?', '¿Qué nota le dio la persona al producto?')), { step: 3, padding: 6 });
      await highlight(page, field(page, t(locale, 'Comentário', 'Comentario')), { step: 4, padding: 6 });
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-cadastrar-cliente',
    path: '/evaluations/new',
    out: `${IMG}/avaliacoes/como-funciona/cadastrar-avaliacao-cliente`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      const title = page.getByText(t(locale, 'Quem escreveu', 'Quién la escribió'), { exact: true }).first();
      await title.evaluate((element) => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(500);
      await highlight(page, title.locator('xpath=..'), { step: 5, padding: 4 });
      await highlight(page, byName(page, 'button', t(locale, 'Cadastrar avaliação', 'Registrar reseña')), { step: 6, padding: 4 });
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-moderar',
    path: '/evaluations',
    out: `${IMG}/avaliacoes/como-funciona/aprovar-ou-recusar`,
    // Largo o bastante para a tabela não rolar para o lado ao abrir o menu
    viewport: { width: 1920, height: 900 },
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de Bruna Vieira', 'Acciones de Bruna Vieira'));
      await highlight(page, menuItem(page, t(locale, 'Aprovar', 'Aprobar')), { padding: 2 });
    },
    clip: async (page) => {
      const area = await areaOf(page, [page.getByRole('menu').first(), page.getByRole('row').nth(1)], 16);
      const content = await contentArea(page);
      return { ...area, x: content.x, width: content.width };
    },
  },
  {
    id: 'avaliacoes-pedidos',
    path: '/evaluations/requests',
    out: `${IMG}/avaliacoes/como-funciona/pedidos-de-avaliacao`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de #10466', 'Acciones de #10466'));
      await highlight(page, menuItem(page, t(locale, 'Enviar pelo WhatsApp', 'Enviar por WhatsApp')), { padding: 2 });
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-mais-acoes',
    path: '/evaluations',
    out: `${IMG}/avaliacoes/como-funciona/menu-mais-acoes`,
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Mais ações', 'Más acciones'));
      await highlight(page, menuItem(page, t(locale, 'Configurações', 'Configuración')), { padding: 2 });
    },
    clip: async (page) => {
      const viewport = page.viewportSize();
      return { x: viewport.width - 640, y: 0, width: 640, height: 400 };
    },
  },
  {
    id: 'avaliacoes-configuracoes',
    path: '/evaluations/settings',
    out: `${IMG}/avaliacoes/personalizar/configuracoes`,
    viewport: { width: 1366, height: 1050 },
    prepare: async (page, { locale }) => highlight(page, field(page, t(locale, 'Aprovação automática', 'Aprobación automática')), { padding: 6 }),
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-configuracoes-recompensa',
    path: '/evaluations/settings',
    out: `${IMG}/avaliacoes/como-funciona/pedido-por-email-e-recompensa`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await expand(page, t(locale, 'Recompensa', 'Recompensa'));
      await openSection(page, t(locale, 'Pedido de avaliação por e-mail', 'Solicitud de reseña por correo'));
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-personalizar',
    path: '/evaluations/customizations',
    out: `${IMG}/avaliacoes/personalizar/personalizar`,
    viewport: { width: 1366, height: 1150 },
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-caracteristicas',
    path: '/evaluations/characteristics/601',
    out: `${IMG}/avaliacoes/personalizar/grupo-de-caracteristicas`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => highlight(page, byName(page, 'button', t(locale, 'Adicionar característica', 'Agregar característica')), { padding: 4 }),
    clip: (page) => contentArea(page),
  },
  {
    id: 'avaliacoes-metricas',
    path: '/evaluations',
    out: `${IMG}/avaliacoes/metricas/metricas-das-avaliacoes`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page) => openMetrics(page, 'evaluations'),
    clip: (page, context) => metricsArea(page, context),
  },
];

/* ---------- Captura de leads ---------- */

const leads = [
  {
    id: 'leads-lista',
    path: '/leads',
    out: `${IMG}/captura-de-leads/como-funciona/lista-de-capturas`,
    prepare: async (page, { locale }) => highlight(page, byName(page, 'button', t(locale, 'Cadastrar', 'Registrar')), { padding: 4 }),
    clip: (page) => contentArea(page, 720),
  },
  {
    id: 'leads-nova',
    path: '/leads/new',
    out: `${IMG}/captura-de-leads/como-funciona/nova-captura-formato`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await page.getByRole('textbox').first().fill(t(locale, 'Roleta de boas-vindas', 'Ruleta de bienvenida'));
      await page.getByRole('radio', { name: new RegExp(`^${t(locale, 'Roleta de cupons', 'Ruleta de cupones')}`) }).first().click();
      await page.waitForTimeout(800);
      await highlight(page, field(page, t(locale, 'Nome da captura', 'Nombre de la captura')), { step: 1, padding: 6 });
      await highlight(page, field(page, t(locale, 'Como o cliente ganha o cupom?', '¿Cómo gana el cliente el cupón?')), { step: 2, padding: 6 });
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'leads-cupons',
    path: '/leads/7101',
    out: `${IMG}/captura-de-leads/como-funciona/cupom-de-recompensa`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => openSection(page, t(locale, 'Cupom de recompensa', 'Cupón de recompensa')),
    clip: (page) => contentArea(page),
  },
  {
    id: 'leads-quando-aparece',
    path: '/leads/7101',
    out: `${IMG}/captura-de-leads/como-funciona/quando-aparece`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => openSection(page, t(locale, 'Quando aparece', 'Cuándo aparece')),
    clip: (page) => contentArea(page),
  },
  {
    id: 'leads-texto',
    path: '/leads/7101',
    out: `${IMG}/captura-de-leads/personalizar/texto-e-dados-do-cliente`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => openSection(page, t(locale, 'Texto e dados do cliente', 'Texto y datos del cliente')),
    clip: (page) => contentArea(page),
  },
  {
    id: 'leads-validade-cores',
    path: '/leads/7101',
    out: `${IMG}/captura-de-leads/personalizar/validade-e-cores`,
    viewport: { width: 1366, height: 1100 },
    prepare: async (page, { locale }) => {
      await expand(page, t(locale, 'Cores', 'Colores'));
      await openSection(page, t(locale, 'Validade', 'Validez'));
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'leads-menu',
    path: '/leads',
    out: `${IMG}/captura-de-leads/como-funciona/menu-da-captura`,
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de Roleta de boas-vindas', 'Acciones de Ruleta de bienvenida'));
      await highlight(page, menuItem(page, 'Editar'), { padding: 2 });
    },
    clip: async (page) => {
      const area = await areaOf(page, [page.getByRole('menu').first(), page.getByRole('row').last()], 16);
      const content = await contentArea(page);
      return { ...area, x: content.x, width: content.width };
    },
  },
  {
    id: 'leads-metricas',
    path: '/leads',
    out: `${IMG}/captura-de-leads/metricas/metricas-da-captura-de-leads`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page) => openMetrics(page, 'leads'),
    clip: (page, context) => metricsArea(page, context),
  },
];

/* ---------- Guia de medidas ---------- */

const CONTINUE = (page) => byName(page, 'button', 'Continuar');

/** O cadastro de um guia de vestido feminino, até a etapa pedida (1 Peça, 2 Tabela, 3 Na loja) */
async function guideStep(page, locale, step) {
  await page.getByText(t(locale, 'Feminino', 'Femenino'), { exact: true }).first().click();
  await page.waitForTimeout(600);
  for (let current = 1; current < step; current += 1) {
    await CONTINUE(page).click();
    await page.waitForTimeout(1000);
  }
}

const medidas = [
  {
    id: 'medidas-lista',
    path: '/measurement_guide',
    out: `${IMG}/guia-de-medidas/como-funciona/lista-de-guias`,
    viewport: { width: 1920, height: 820 },
    prepare: async (page, { locale }) => highlight(page, byName(page, 'button', t(locale, 'Cadastrar', 'Registrar')), { padding: 4 }),
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-peca',
    path: '/measurement_guide/new',
    out: `${IMG}/guia-de-medidas/como-funciona/novo-guia-peca`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await guideStep(page, locale, 1);
      await highlight(page, field(page, t(locale, 'Para quem é a peça?', '¿Para quién es la prenda?')), { step: 1, padding: 6 });
      await highlight(page, field(page, t(locale, 'Tipo de peça', 'Tipo de prenda')), { step: 2, padding: 6 });
      await highlight(page, field(page, t(locale, 'Como a peça veste?', '¿Cómo queda la prenda?')), { step: 3, padding: 6 });
      await highlight(page, field(page, t(locale, 'O que a tabela mede?', '¿Qué mide la tabla?')), { step: 4, padding: 6 });
      await highlight(page, CONTINUE(page), { step: 5, padding: 4 });
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-tabela',
    path: '/measurement_guide/new',
    out: `${IMG}/guia-de-medidas/como-funciona/novo-guia-tabela`,
    viewport: { width: 1366, height: 1100 },
    prepare: async (page, { locale }) => guideStep(page, locale, 2),
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-na-loja',
    path: '/measurement_guide/new',
    out: `${IMG}/guia-de-medidas/como-funciona/novo-guia-na-loja`,
    viewport: { width: 1366, height: 1100 },
    prepare: async (page, { locale }) => guideStep(page, locale, 3),
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-editar',
    path: '/measurement_guide/8201',
    out: `${IMG}/guia-de-medidas/metricas/guia-com-resultados`,
    viewport: { width: 1366, height: 1000 },
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-dica-e-como-medir',
    path: '/measurement_guide/8201',
    out: `${IMG}/guia-de-medidas/personalizar/dica-de-caimento-e-como-medir`,
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await expand(page, t(locale, 'Como medir', 'Cómo medir'));
      await openSection(page, t(locale, 'Dica de caimento', 'Consejo de calce'));
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-personalizar',
    path: '/measurement_guide/settings',
    out: `${IMG}/guia-de-medidas/personalizar/personalizar`,
    viewport: { width: 1366, height: 1100 },
    clip: (page) => contentArea(page),
  },
  {
    id: 'medidas-menu',
    path: '/measurement_guide',
    out: `${IMG}/guia-de-medidas/como-funciona/menu-do-guia`,
    viewport: { width: 1920, height: 820 },
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de Vestidos · Feminino', 'Acciones de Vestidos · Femenino'));
      await highlight(page, menuItem(page, 'Duplicar'), { padding: 2 });
    },
    clip: async (page) => {
      const area = await areaOf(page, [page.getByRole('menu').first(), page.getByRole('row').nth(1)], 16);
      const content = await contentArea(page);
      return { ...area, x: content.x, width: content.width };
    },
  },
  {
    id: 'medidas-metricas',
    path: '/measurement_guide',
    out: `${IMG}/guia-de-medidas/metricas/metricas-do-guia-de-medidas`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page) => openMetrics(page, 'measurement_guide'),
    clip: (page, context) => metricsArea(page, context),
  },
];

/* ---------- Provador virtual ---------- */

const provador = [
  {
    id: 'provador-lista',
    path: '/virtual_taster',
    out: `${IMG}/provador-virtual/como-funciona/lista-de-provadores`,
    prepare: async (page, { locale }) => highlight(page, byName(page, 'button', t(locale, 'Cadastrar', 'Registrar')), { padding: 4 }),
    clip: (page) => contentArea(page),
  },
  {
    id: 'provador-novo',
    path: '/virtual_taster',
    out: `${IMG}/provador-virtual/como-funciona/novo-provador`,
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await withPaidPlan(page, locale);
      await byName(page, 'button', t(locale, 'Cadastrar', 'Registrar')).click();
      await page.waitForURL(/\/virtual_taster\/new/);
      await page.waitForTimeout(1500);
      await highlight(page, field(page, t(locale, 'Nome', 'Nombre')), { step: 1, padding: 6 });
      await highlight(page, field(page, t(locale, 'Categoria', 'Categoría')), { step: 2, padding: 6 });
      await highlight(page, field(page, t(locale, 'Mostrar em', 'Mostrar en')), { step: 3, padding: 6 });
    },
    clip: (page) => contentArea(page),
  },
  {
    id: 'provador-editar',
    path: '/virtual_taster/6301',
    out: `${IMG}/provador-virtual/como-funciona/provador-com-produtos`,
    viewport: { width: 1366, height: 1000 },
    clip: (page) => contentArea(page),
  },
  {
    id: 'provador-personalizar',
    path: '/virtual_taster/settings',
    out: `${IMG}/provador-virtual/personalizar/personalizar`,
    viewport: { width: 1366, height: 1300 },
    clip: (page) => contentArea(page),
  },
  {
    id: 'provador-menu',
    path: '/virtual_taster',
    out: `${IMG}/provador-virtual/como-funciona/menu-do-provador`,
    prepare: async (page, { locale }) => {
      await openMenu(page, t(locale, 'Ações de Vestidos da coleção verão', 'Acciones de Vestidos de la colección verano'));
      await highlight(page, menuItem(page, 'Editar'), { padding: 2 });
    },
    clip: async (page) => {
      const area = await areaOf(page, [page.getByRole('menu').first(), page.getByRole('row').last()], 16);
      const content = await contentArea(page);
      return { ...area, x: content.x, width: content.width };
    },
  },
  {
    id: 'provador-metricas',
    path: '/virtual_taster',
    out: `${IMG}/provador-virtual/metricas/metricas-do-provador-virtual`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page) => openMetrics(page, 'virtual_try_on'),
    clip: (page, context) => metricsArea(page, context),
  },
];

/**
 * O aviso de erro do modo de desenvolvimento do painel ("Element not found" dos gráficos) às vezes
 * aparece no canto da tela: ele não existe para quem usa o painel e sai de todos os prints.
 * O "Alterações não salvas" do rodapé dos formulários é passageiro e também sai (o espaço fica).
 */
async function hideDevErrors(page) {
  await page.addStyleTag({
    content: 'nuxt-error-overlay, [data-nuxt-dev-error] { display: none !important; } p[role="status"]:has(> .bg-warning-400) { visibility: hidden !important; }',
  });
}

export const withCleanUp = (shot) => ({
  ...shot,
  prepare: async (page, context) => {
    await hideDevErrors(page);
    if (shot.prepare) await shot.prepare(page, context);
    await page.waitForTimeout(200);
    await hideDevErrors(page);
  },
});

export const shots = [...avise, ...avaliacoes, ...leads, ...medidas, ...provador].map(withCleanUp);
