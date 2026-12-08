// Prints do Creaty, aba Creators da documentação (rotas /creators/affiliates e /creators/segmentations do painel).
import { highlight, t } from '../helpers.mjs';
import { isoDaysAgo } from '../mock/data.mjs';
import { IMG, ready, TALL, moreActions, dialog, openMore, menuArea, INVITE, button } from './creaty-helpers.mjs';

const DIR = `${IMG}/creators`;

/**
 * Tira do print o logo do painel (traz o nome antigo do produto) e troca o nome antigo por Mizui
 * em qualquer texto da tela: a central de ajuda só fala em Mizui.
 */
export async function hideBrand(page) {
  await page.addStyleTag({ content: 'img[src*="logo_horizontal"] { visibility: hidden !important; }' });
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.includes('Cashing')) node.nodeValue = node.nodeValue.replaceAll('Cashing', 'Mizui');
    }
  });
}

/** Deixa a tela pronta e sem a marca antiga */
export async function prepared(page, options) {
  await ready(page, options);
  await hideBrand(page);
}

/** A área principal da tela (sem o menu da esquerda) */
export const main = (page) => page.locator('main').first();

/** Tira o aviso de "Alterações não salvas" do pé do formulário: o print mostra o formulário preenchido */
async function hideUnsaved(page, locale) {
  const note = page.getByText(t(locale, 'Alterações não salvas', 'Cambios sin guardar'), { exact: true }).first();
  if (await note.count()) await note.evaluate((node) => { node.style.visibility = 'hidden'; });
}

/** A ficha mais larga: os números do topo cabem inteiros */
const WIDE = { width: 1500, height: 1000 };

/** Da linha de abas da ficha até o pé da tela: o conteúdo da aba aberta */
async function tabArea(page) {
  const tabs = await page.getByRole('tablist').first().boundingBox();
  const area = await main(page).boundingBox();
  const viewport = page.viewportSize();
  const top = Math.max(0, tabs.y - 12);
  return { x: area.x, y: top, width: area.width, height: viewport.height - top };
}

const HELENA = { id: '4101', name: 'Helena Duarte', username: 'helenaduarte.style' };

/** As vendas da aba Vendas da ficha: só as da Helena (a simulação geral não filtra por creator) */
const helenaSales = ['GET', /^\/creaty\/sales$/, (result, ctx) => {
  if (!ctx.query.get('affiliate')) return result;
  const items = result.items.slice(0, 8).map((sale) => ({
    ...sale,
    affiliate: { ...sale.affiliate, ...HELENA, avatar: result.items[0].affiliate.avatar, tier: result.items[0].affiliate.tier },
    coupon_code: sale.coupon_code ? 'HELENADUARFLOR' : null,
  }));
  return { ...result, items, pagination: { ...result.pagination, total: 64 }, summary: { revenue_cents: 1389040, orders: 64, commission_cents: 166685, average_cents: 21704, canceled_rate: 0.03 } };
}];

/** O histórico da aba Pagamentos da ficha: dois PIX já pagos à Helena */
const helenaHistory = ['GET', /^\/creaty\/payouts\/affiliates\//, (result) => ({
  ...result,
  history: [
    ['b-1002', 3, 148530, 0, 0],
    ['b-0987', 33, 121640, 0, 20000],
  ].map(([batch, days, commission, fee, prize]) => ({
    affiliate: result.balance.affiliate,
    commission_cents: commission,
    fee_cents: fee,
    prize_cents: prize,
    total_cents: commission + fee + prize,
    status: 'paid',
    pix_key_hint: '***.456.789-**',
    e2e_id: `E1234567820261${days}0000000000000${days}`,
    failure: null,
    paid_at: isoDaysAgo(days),
    batch_id: batch,
    created_at: isoDaysAgo(days),
    method: 'pix',
  })),
})];

const contacts = 'paulaflores@exemplo.com\n@rafaelamoura';
const SEND_INVITES = (locale) => t(locale, 'Enviar convites', 'Enviar invitaciones');

async function openInvite(page, locale) {
  await (await openMore(page, locale, INVITE(locale))).click();
  await page.waitForTimeout(500);
  await dialog(page).locator('textarea').first().fill(contacts);
}

/** Abre uma aba da ficha da Helena Duarte e recorta o conteúdo da aba */
const fichaTab = (tab, file) => ({
  id: `creaty-creators-ficha-${tab}`,
  path: `/creators/affiliates/4101/${tab}`,
  viewport: { width: 1500, height: 1100 },
  out: `${DIR}/lista-e-ficha/${file}`,
  mock: [helenaSales, helenaHistory],
  prepare: async (page) => prepared(page),
  clip: async (page) => tabArea(page),
});

export const shots = [
  // ---------- Convidar creators ----------
  {
    id: 'creaty-creators-convidar-menu',
    path: '/creators/affiliates',
    out: `${DIR}/convidar-creators/menu-convidar`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      const item = await openMore(page, locale, INVITE(locale));
      await highlight(page, moreActions(page, locale), { step: 1, padding: 4 });
      await highlight(page, item, { step: 2, padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, locale),
  },
  {
    id: 'creaty-creators-convidar-janela',
    path: '/creators/affiliates',
    out: `${DIR}/convidar-creators/janela-de-convite`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await openInvite(page, locale);
      await highlight(page, dialog(page).locator('textarea').first(), { step: 3 });
      await highlight(page, dialog(page).getByRole('combobox').first(), { step: 4 });
      await highlight(page, dialog(page).getByRole('button', { name: SEND_INVITES(locale) }), { step: 5 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-convidar-enviados',
    path: '/creators/affiliates',
    out: `${DIR}/convidar-creators/convites-enviados`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await openInvite(page, locale);
      await dialog(page).getByRole('button', { name: SEND_INVITES(locale) }).click();
      await page.waitForTimeout(1200);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-convidar-planilha',
    path: '/creators/affiliates',
    out: `${DIR}/convidar-creators/importar-planilha`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await (await openMore(page, locale, t(locale, 'Importar planilha', 'Importar planilla'))).click();
      await page.waitForTimeout(600);
      // Sem número: a janela já numera as duas etapas
      await highlight(page, dialog(page).locator('a, button').filter({ hasText: t(locale, 'Baixar modelo', 'Descargar modelo') }).first());
      await highlight(page, dialog(page).locator('a, button, label').filter({ hasText: t(locale, 'Escolher CSV', 'Elegir CSV') }).first());
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-convidar-cadastrar',
    path: '/creators/affiliates/new',
    viewport: TALL,
    out: `${DIR}/convidar-creators/cadastrar-creator`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await main(page).locator('input[name="name"]').first().fill('Paula Flores').catch(() => {});
      await main(page).locator('input[name="email"]').first().fill('paulaflores@exemplo.com').catch(() => {});
      await main(page).locator('input[name="instagram"]').first().fill('paulaflores').catch(() => {});
      await page.evaluate(() => document.activeElement?.blur());
      await hideUnsaved(page, locale);
      await highlight(page, main(page).getByRole('button', { name: t(locale, 'Cadastrar', 'Registrar'), exact: true }), { step: 5 });
    },
    clip: async (page) => main(page),
  },

  // ---------- Aprovar pedidos ----------
  {
    id: 'creaty-creators-pedidos',
    path: '/creators/affiliates?status=pending',
    out: `${DIR}/aprovar-pedidos/pedidos-para-entrar`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await highlight(page, page.getByRole('tab', { name: new RegExp(t(locale, 'Pedidos', 'Solicitudes')) }).first(), { step: 2 });
    },
  },
  {
    id: 'creaty-creators-aprovar',
    path: '/creators/affiliates?status=pending',
    out: `${DIR}/aprovar-pedidos/aprovar-creator`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await main(page).getByRole('button', { name: t(locale, 'Aprovar', 'Aprobar'), exact: true }).first().click();
      await page.waitForTimeout(700);
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Aprovar', 'Aprobar'), exact: true }).last(), { step: 3 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-recusar',
    path: '/creators/affiliates?status=pending',
    out: `${DIR}/aprovar-pedidos/recusar-pedido`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await main(page).getByRole('button', { name: t(locale, 'Recusar', 'Rechazar'), exact: true }).first().click();
      await page.waitForTimeout(700);
    },
    clip: async (page) => dialog(page),
  },

  // ---------- Lista e ficha ----------
  {
    id: 'creaty-creators-lista',
    path: '/creators/affiliates',
    out: `${DIR}/lista-e-ficha/lista-de-creators`,
    prepare: async (page) => prepared(page),
  },
  {
    id: 'creaty-creators-filtros',
    path: '/creators/affiliates',
    out: `${DIR}/lista-e-ficha/filtros-da-lista`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      const filters = button(page, t(locale, 'Filtros', 'Filtros'));
      await filters.click();
      await page.waitForTimeout(600);
      await highlight(page, filters, { step: 1, padding: 3 });
    },
  },
  {
    id: 'creaty-creators-acoes-em-massa',
    path: '/creators/affiliates?status=active',
    out: `${DIR}/lista-e-ficha/acoes-em-massa`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      const boxes = main(page).locator('tbody [role="checkbox"], tbody input[type="checkbox"]');
      await boxes.nth(0).click();
      await boxes.nth(1).click();
      await page.waitForTimeout(400);
      const actions = page.locator('button').filter({ hasText: t(locale, 'Ações', 'Acciones') }).first();
      await actions.click();
      await page.waitForTimeout(500);
      await highlight(page, actions, { step: 2, padding: 3 });
    },
  },
  {
    id: 'creaty-creators-ficha',
    path: '/creators/affiliates/4101',
    viewport: WIDE,
    out: `${DIR}/lista-e-ficha/ficha-da-creator`,
    prepare: async (page) => prepared(page),
  },
  fichaTab('sales', 'aba-vendas'),
  fichaTab('content', 'aba-conteudo'),
  fichaTab('payouts', 'aba-pagamentos'),
  fichaTab('coupons', 'aba-cupons'),
  fichaTab('samples', 'aba-amostras'),
  fichaTab('data', 'aba-dados'),
  {
    id: 'creaty-creators-ficha-menu',
    path: '/creators/affiliates/4101',
    out: `${DIR}/lista-e-ficha/acoes-da-ficha`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await moreActions(page, locale).click();
      await page.waitForTimeout(400);
      await highlight(page, moreActions(page, locale), { step: 1, padding: 4 });
    },
    clip: async (page, { locale }) => menuArea(page, locale),
  },
  {
    id: 'creaty-creators-ficha-pausar',
    path: '/creators/affiliates/4101',
    out: `${DIR}/lista-e-ficha/pausar-creator`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await (await openMore(page, locale, t(locale, 'Pausar', 'Pausar'))).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },

  // ---------- Segmentações ----------
  {
    id: 'creaty-creators-segmentacoes-lista',
    path: '/creators/segmentations',
    out: `${DIR}/segmentacoes/lista-de-segmentacoes`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await highlight(page, button(page, t(locale, 'Criar segmentação', 'Crear segmentación')), { step: 1 });
    },
  },
  {
    id: 'creaty-creators-segmentacoes-modelos',
    path: '/creators/segmentations',
    out: `${DIR}/segmentacoes/comecar-segmentacao`,
    prepare: async (page, { locale }) => {
      await prepared(page);
      await button(page, t(locale, 'Criar segmentação', 'Crear segmentación')).click();
      await page.waitForTimeout(700);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-segmentacoes-editor',
    path: '/creators/segmentations/303/edit',
    viewport: TALL,
    out: `${DIR}/segmentacoes/condicoes-da-segmentacao`,
    prepare: async (page) => {
      await prepared(page);
      await page.waitForTimeout(1200);
    },
    clip: async (page) => main(page),
  },
  {
    id: 'creaty-creators-segmentacoes-creators',
    path: '/creators/segmentations/301',
    out: `${DIR}/segmentacoes/creators-da-segmentacao`,
    prepare: async (page) => prepared(page),
  },
];

