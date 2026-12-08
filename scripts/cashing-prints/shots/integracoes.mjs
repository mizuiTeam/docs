// Prints da área: integracoes (catálogo de Aplicativos, plataformas de e-commerce, ERPs, Linear,
// canais e assistentes de IA). Saem em content/images/cashing/integracoes/<app>/.
import { highlight, areaOf, t, openInPanel } from '../helpers.mjs';
import { NOW } from '../mock/data.mjs';
import {
  LINEAR_CONNECTIONS,
  NO_TICKET_CONNECTIONS,
  authorization,
  connectedApps,
  erpSettings,
  withAppDetail,
  withApps,
} from '../mock/routes/integracoes.mjs';

const IMG = 'cashing/integracoes';
const TALL = { width: 1366, height: 1500 };
const MENU = 'nav';
const CATALOG = '/integrations';

/* ---------- Ajudas ---------- */

/**
 * O nome antigo que o painel ainda escreve vira Mizui (com o artigo no feminino: "o Cashing" vira
 * "a Mizui") e o slug "Lojaintegrada" vira o nome da plataforma. Roda no fim de cada `prepare`.
 */
async function clean(page) {
  await page.evaluate(() => {
    const ARTICLES = { o: 'a', O: 'A', do: 'da', Do: 'Da', no: 'na', No: 'Na', pelo: 'pela', Pelo: 'Pela', ao: 'à', Ao: 'À' };
    // O nome do servidor nos comandos dos apps de quem programa ("cashing") vira "mizui", o mesmo da central
    const swap = (text) => text
      .replace(/\b(o|O|do|Do|no|No|pelo|Pelo|ao|Ao) Cashing\b/g, (_, article) => `${ARTICLES[article]} Mizui`)
      .replaceAll('a Mizui pronto', 'a Mizui pronta')
      .replaceAll('Cashing', 'Mizui')
      .replace(/\bcashing\b(?!\.com)/g, 'mizui')
      .replaceAll('Lojaintegrada', 'Loja Integrada');
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const value = swap(node.nodeValue);
      if (value !== node.nodeValue) node.nodeValue = value;
    }
    for (const input of document.querySelectorAll('input, textarea')) {
      if (input.type !== 'password' && swap(input.value) !== input.value) input.value = swap(input.value);
      if (input.placeholder) input.placeholder = swap(input.placeholder);
    }
  });
}

/** Um chip do filtro de categoria */
const chip = (page, label) => page.locator('[role="group"] button').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }).first();

/** O card de um app no catálogo, pelo nome */
const card = (page, name) => page.locator('main li').filter({ has: page.getByText(name, { exact: true }) }).first().locator('a, button').first();

/** O painel lateral aberto */
const dialog = (page) => page.getByRole('dialog').last();

/** Botão do painel lateral pelo texto */
const dialogButton = (page, name) => dialog(page).getByRole('button', { name, exact: true }).first();

/** A área do conteúdo (sem o menu), do topo da tela até o fim do elemento dado */
async function contentUntil(page, locator, extra = 24) {
  const menu = await page.locator(MENU).first().boundingBox();
  const box = await locator.boundingBox();
  const x = menu.x + menu.width;
  return { x, y: 0, width: page.viewportSize().width - x, height: Math.min(page.viewportSize().height, box.y + box.height + extra) };
}

/** O fim da última seção do catálogo */
const lastSection = (page) => page.locator('main section').last();

/** Espera o painel lateral parar de deslizar: a moldura do destaque é medida com ele parado */
async function settleDialog(page) {
  await dialog(page).waitFor();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'), null, { timeout: 5000 }).catch(() => {});
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(500);
  // O olho de mostrar a senha do próprio navegador não é do painel
  await page.addStyleTag({ content: 'input::-ms-reveal, input::-ms-clear { display: none !important; }' });
}

async function openCard(page, name) {
  await card(page, name).click();
  await settleDialog(page);
}

/** Abre o filtro pelo chip, como a pessoa faz */
async function filterBy(page, label) {
  await chip(page, label).click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(500);
}

/* ---------- Plataformas de e-commerce e ERPs ---------- */

// Os valores de exemplo dos campos: visivelmente falsos (os de senha saem mascarados)
const PLATFORMS = [
  { folder: 'nuvemshop', name: 'Nuvemshop', chip: 'E-commerce', fields: [] },
  { folder: 'bagy', name: 'Bagy', chip: 'E-commerce', fields: [['Token de acesso', 'EXEMPLO-token-ficticio-bagy-000000']] },
  { folder: 'tray', name: 'Tray', chip: 'E-commerce', fields: [['URL da loja', 'https://www.lojaflorescer.com.br'], ['Código de autorização', 'EXEMPLO-codigo-ficticio-0000']] },
  { folder: 'yampi', name: 'Yampi', chip: 'E-commerce', fields: [] },
  { folder: 'loja-integrada', name: 'Loja Integrada', slug: 'lojaintegrada', label: 'Lojaintegrada', chip: 'E-commerce', fields: [['URL da loja', 'https://www.lojaflorescer.com.br'], ['Chave de API', 'EXEMPLO-chave-ficticia-0000']] },
  { folder: 'bling', name: 'Bling', chip: 'ERP', erp: true, fields: [] },
  { folder: 'olist', name: 'Olist', chip: 'ERP', erp: true, fields: [['Client ID', 'EXEMPLO-client-id-ficticio'], ['Client Secret', 'EXEMPLO-client-secret-ficticio']] },
];

const slugOf = (platform) => platform.slug ?? platform.folder;
const labelOf = (platform) => platform.label ?? platform.name;

function platformShots(platform) {
  const slug = slugOf(platform);
  const label = labelOf(platform);
  // Os ERPs convivem com a loja virtual: no print conectado, a Nuvemshop também está
  const on = platform.erp ? [slug, 'nuvemshop'] : [slug];
  const erpMock = platform.erp
    ? [['GET', /^\/integrations\/erp\/settings$/, (_result, { locale }) => ({ settings: erpSettings(slug, locale) })]]
    : [];
  const connectedMock = [withApps({ on }), withAppDetail({ on }), ...erpMock];

  const shots = [
    {
      id: `integracoes-${platform.folder}-card`,
      path: `${CATALOG}?filter=${platform.erp ? 'erp' : 'ecommerce'}`,
      out: `${IMG}/${platform.folder}/card-na-mizui`,
      prepare: async (page) => {
        await highlight(page, card(page, label), { padding: 4 });
        await clean(page);
      },
      clip: async (page) => contentUntil(page, lastSection(page)),
    },
    {
      id: `integracoes-${platform.folder}-conectar`,
      path: CATALOG,
      out: `${IMG}/${platform.folder}/conectar-na-mizui`,
      prepare: async (page) => {
        await openCard(page, label);
        for (const [fieldLabel, value] of platform.fields) {
          const input = dialog(page).getByLabel(fieldLabel, { exact: false }).first();
          await input.fill(value);
          await input.blur();
        }
        await clean(page);
      },
      // O painel ainda assenta depois de preencher: as molduras são desenhadas na hora do print
      clip: async (page, { locale }) => {
        let step = 1;
        for (const [fieldLabel] of platform.fields) {
          await highlight(page, dialog(page).getByLabel(fieldLabel, { exact: false }).first(), { step: step++, padding: 4 });
        }
        await highlight(page, dialogButton(page, t(locale, 'Conectar', 'Conectar')), { step: platform.fields.length ? step : undefined, padding: 3 });
        return dialog(page);
      },
    },
    {
      id: `integracoes-${platform.folder}-conectado`,
      path: CATALOG,
      out: `${IMG}/${platform.folder}/${platform.erp ? 'configuracoes-do-erp' : 'conectado-na-mizui'}`,
      viewport: platform.erp ? { width: 1366, height: 1000 } : undefined,
      mock: connectedMock,
      prepare: async (page) => {
        await openCard(page, label);
        await clean(page);
      },
      clip: async (page) => dialog(page),
    },
  ];

  if (platform.erp) {
    shots.push({
      id: `integracoes-${platform.folder}-ajustes-avancados`,
      path: CATALOG,
      out: `${IMG}/${platform.folder}/ajustes-avancados`,
      viewport: { width: 1366, height: 1480 },
      mock: connectedMock,
      prepare: async (page, { locale }) => {
        await openCard(page, label);
        await dialog(page).getByRole('button', { name: new RegExp(t(locale, 'Ajustes avançados', 'Ajustes avanzados')) }).first().click();
        await page.waitForTimeout(600);
        await clean(page);
      },
      clip: async (page) => dialog(page),
    });
  }
  return shots;
}

/* ---------- Assistentes de IA ---------- */

const AI = [
  { folder: 'claude', key: 'claude' },
  { folder: 'chatgpt', key: 'chatgpt' },
  { folder: 'codex', key: 'codex' },
  { folder: 'gemini-cli', key: 'gemini_cli' },
  { folder: 'cursor', key: 'cursor' },
  { folder: 'vscode', key: 'vscode' },
  { folder: 'grok', key: 'grok' },
];

/** O guia de um app: aberto pelo card do catálogo (`?app=` abre o mesmo painel) */
const aiGuideShot = ({ folder, key }) => ({
  id: `integracoes-${folder}-guia`,
  path: `${CATALOG}?filter=ai&app=${key}`,
  out: `${IMG}/${folder}/como-conectar`,
  viewport: { width: 1366, height: key === 'claude' ? 1160 : 860 },
  prepare: async (page) => {
    await settleDialog(page);
    await clean(page);
  },
  clip: async (page) => dialog(page),
});

/**
 * A tela de autorização da Mizui: o app pede acesso e a pessoa escolhe o que ele pode fazer. A tela
 * é longa (a lista de permissões): sai em dois prints, o topo (quem pede, em qual conta, o resumo) e
 * o fim (o botão de conectar). A janela alta evita rolar a página.
 */
const consentShots = (folder, options) => {
  const base = {
    path: '/oauth/authorize?request=EXEMPLO-pedido-ficticio',
    viewport: { width: 1366, height: 4200 },
    mock: [['GET', /^\/oauth\/authorizations$/, (_result, { locale }) => authorization(locale, options)]],
  };
  const settleForm = async (page) => {
    await page.locator('form').first().waitFor();
    await page.waitForTimeout(500);
    await clean(page);
  };
  return [
    {
      ...base,
      id: `integracoes-${folder}-autorizar`,
      out: `${IMG}/${folder}/autorizar-na-mizui`,
      prepare: settleForm,
      clip: async (page, { locale }) => {
        const form = await page.locator('form').first().boundingBox();
        const abilities = await page.locator('form').getByText(t(locale, 'Permissões', 'Permisos'), { exact: true }).first().boundingBox();
        return { x: form.x - 24, y: form.y - 24, width: form.width + 48, height: abilities.y - form.y + 260 };
      },
    },
    {
      ...base,
      id: `integracoes-${folder}-autorizar-confirmar`,
      out: `${IMG}/${folder}/autorizar-na-mizui-confirmar`,
      prepare: settleForm,
      clip: async (page, { locale }) => {
        const submit = page.locator('form button[type="submit"]').first();
        await highlight(page, submit, { padding: 3 });
        const safety = page.getByText(t(locale, 'Você mantém o controle', 'Tú mantienes el control'), { exact: true }).first();
        const area = await areaOf(page, [safety, submit], 24);
        const form = await page.locator('form').first().boundingBox();
        return { ...area, x: form.x - 24, width: form.width + 48, y: area.y - 24, height: area.height + 24 };
      },
    },
  ];
};

/* ---------- Linear nas conversas ---------- */

const MARIANA = '/conversations/9b1c0000-5e2a-4c1d-9f00-00000000100';

/** A caixa de entrada na data fixa dos prints (mesmo jeito da área conversas) */
async function openConversation(page, target) {
  await page.clock.setFixedTime(NOW);
  await page.goto(`${new URL(page.url()).origin}/`);
  await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$router), null, { timeout: 60_000 });
  await openInPanel(page, target);
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], .animate-pulse'), null, { timeout: 8000 }).catch(() => {});
  await page.addStyleTag({ content: '[role="status"][aria-live="polite"].rounded-full { display: none !important; }' });
  await page.locator('button:has(> span.relative.shrink-0)').last().click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(900);
}

/** A seção de tickets do painel do contato (o título "Tickets" com a contagem) */
const ticketsSection = (page) => page.locator('section').filter({ has: page.locator('h3', { hasText: /^\s*Tickets/ }) }).last();

/** O botão "Novo ticket" da seção */
const newTicket = (page, locale) => page.getByRole('button', { name: t(locale, 'Novo ticket', 'Nuevo ticket') }).first();

/* ---------- Os prints ---------- */

export const shots = [
  // Onde fica: o menu Aplicativos
  {
    id: 'integracoes-menu',
    path: '/',
    out: `${IMG}/visao-geral/menu-aplicativos`,
    viewport: { width: 1366, height: 960 },
    prepare: async (page, { locale }) => {
      const apps = page.locator(`${MENU} button`).filter({ hasText: t(locale, 'Aplicativos', 'Aplicaciones') }).first();
      await apps.click();
      await page.waitForTimeout(600);
      await page.mouse.move(900, 400);
      await highlight(page, apps, { step: 1, padding: 2 });
      await highlight(page, page.locator(MENU).getByRole('link', { name: t(locale, 'Todos os apps', 'Todas las aplicaciones') }).first(), { step: 2, padding: 2 });
    },
    clip: async (page) => {
      const box = await page.locator(MENU).first().boundingBox();
      return { x: 0, y: 0, width: Math.ceil(box.x + box.width) + 8, height: 960 };
    },
  },
  // O catálogo inteiro
  {
    id: 'integracoes-catalogo',
    path: CATALOG,
    out: `${IMG}/visao-geral/aplicativos`,
    viewport: { width: 1366, height: 2400 },
    prepare: async (page) => clean(page),
    clip: async (page) => {
      const box = await lastSection(page).boundingBox();
      return { x: 0, y: 0, width: page.viewportSize().width, height: Math.ceil(box.y + box.height + 32) };
    },
  },
  // O catálogo filtrado por cada chip
  ...[
    ['e-commerce', 'E-commerce', 'E-commerce'],
    ['erp', 'ERP', 'ERP'],
    ['marketing', 'Marketing', 'Marketing'],
    ['gestao-de-projetos', 'Gestão de Projetos', 'Gestão de Projetos'],
    ['assistentes-de-ia', 'Assistentes de IA', 'Asistentes de IA'],
  ].map(([file, pt, es]) => ({
    id: `integracoes-filtro-${file}`,
    path: CATALOG,
    out: `${IMG}/visao-geral/filtro-${file}`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page, { locale }) => {
      await filterBy(page, t(locale, pt, es));
      await highlight(page, chip(page, t(locale, pt, es)), { padding: 3 });
      await clean(page);
    },
    clip: async (page) => contentUntil(page, lastSection(page)),
  })),

  // Plataformas de e-commerce e ERPs: o card, conectar e o estado conectado
  ...PLATFORMS.flatMap(platformShots),

  // Linear: o card, conectar, gerenciar e os tickets na conversa
  {
    id: 'integracoes-linear-card',
    path: `${CATALOG}?filter=gestao`,
    out: `${IMG}/linear/card-na-mizui`,
    mock: [withApps({ off: ['linear'] })],
    prepare: async (page) => {
      await highlight(page, card(page, 'Linear'), { padding: 4 });
      await clean(page);
    },
    clip: async (page) => contentUntil(page, lastSection(page)),
  },
  {
    id: 'integracoes-linear-conectar',
    path: CATALOG,
    out: `${IMG}/linear/conectar-na-mizui`,
    mock: [withApps({ off: ['linear'] }), ['GET', /^\/tickets\/connections$/, () => NO_TICKET_CONNECTIONS]],
    prepare: async (page) => {
      await openCard(page, 'Linear');
      await highlight(page, dialog(page).getByRole('button', { name: /Linear/ }).last(), { padding: 3 });
      await clean(page);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'integracoes-linear-gerenciar',
    path: CATALOG,
    out: `${IMG}/linear/gerenciar-na-mizui`,
    mock: [['GET', /^\/tickets\/connections$/, () => LINEAR_CONNECTIONS]],
    prepare: async (page) => {
      await openCard(page, 'Linear');
      await clean(page);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'integracoes-linear-tickets-na-conversa',
    path: MARIANA,
    out: `${IMG}/linear/tickets-na-conversa`,
    mock: [['GET', /^\/tickets\/connections$/, () => LINEAR_CONNECTIONS]],
    prepare: async (page, { locale }) => {
      await openConversation(page, MARIANA);
      await highlight(page, ticketsSection(page), { padding: 2 });
      await clean(page);
    },
  },
  {
    id: 'integracoes-linear-novo-ticket',
    path: MARIANA,
    out: `${IMG}/linear/novo-ticket`,
    viewport: { width: 1366, height: 1060 },
    mock: [['GET', /^\/tickets\/connections$/, () => LINEAR_CONNECTIONS]],
    prepare: async (page, { locale }) => {
      await openConversation(page, MARIANA);
      await newTicket(page, locale).click();
      await settleDialog(page);
      const title = dialog(page).getByRole('textbox').first();
      await title.fill(t(locale, 'Troca de tamanho do Vestido Midi Floral', 'Cambio de talla del Vestido Midi Floral'));
      await title.blur();
      await clean(page);
    },
    clip: async (page, { locale }) => {
      await highlight(page, dialog(page).getByRole('textbox').first(), { step: 1, padding: 3 });
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Criar ticket', 'Crear ticket'), exact: true }), { step: 2, padding: 3 });
      return dialog(page);
    },
  },

  // Canais: o card (Gerenciar) e a tela de cada um
  ...[
    ['instagram', 'Instagram', 'Instagram'],
    ['whatsapp', 'WhatsApp', 'WhatsApp'],
    ['email', 'E-mail', 'Correo'],
  ].map(([folder, pt, es]) => ({
    id: `integracoes-${folder}-card`,
    path: `${CATALOG}?filter=marketing`,
    out: `${IMG}/${folder}/card-na-mizui`,
    prepare: async (page, { locale }) => {
      await highlight(page, card(page, t(locale, pt, es)), { padding: 4 });
      await clean(page);
    },
    clip: async (page) => contentUntil(page, lastSection(page)),
  })),
  {
    id: 'integracoes-instagram-contas',
    path: '/integrations/instagram',
    out: `${IMG}/instagram/contas-do-instagram`,
    prepare: async (page) => clean(page),
  },
  {
    id: 'integracoes-email-remetentes',
    path: '/integrations/emails',
    out: `${IMG}/email/canais-de-email`,
    prepare: async (page) => clean(page),
  },

  // Assistentes de IA: o card, o guia de cada app e a autorização
  {
    id: 'integracoes-claude-card',
    path: `${CATALOG}?filter=ai`,
    out: `${IMG}/claude/card-na-mizui`,
    mock: [['GET', /^\/user\/connected_apps$/, () => connectedApps({ connected: false })]],
    prepare: async (page) => {
      await highlight(page, card(page, 'Claude'), { padding: 4 });
      await clean(page);
    },
    clip: async (page) => contentUntil(page, lastSection(page)),
  },
  ...AI.map(aiGuideShot),
  {
    id: 'integracoes-claude-code-guia',
    path: `${CATALOG}?filter=ai&app=claude`,
    out: `${IMG}/claude-code/como-conectar`,
    viewport: { width: 1366, height: 1160 },
    prepare: async (page) => {
      await settleDialog(page);
      await clean(page);
    },
    clip: async (page, { locale }) => {
      const variant = dialog(page).getByText(t(locale, 'Usa o Claude Code?', '¿Usas Claude Code?'), { exact: true }).locator('xpath=ancestor::section[1]');
      return areaOf(page, [variant], 16);
    },
  },
  ...consentShots('claude', { app: 'claude' }),
  ...consentShots('cursor', { app: 'cursor', local: true }),
];
