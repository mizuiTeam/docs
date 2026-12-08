// Prints da área: creaty (o programa de creators: menu Creaty do painel, rotas /creators/...).
import { highlight, areaOf, openInPanel, t } from '../helpers.mjs';
import { NOW } from '../mock/data.mjs';
import { creatyMocks } from '../mock/routes/creaty.mjs';

const IMG = 'cashing/recursos/creaty';

/**
 * Deixa a tela pronta para o print: o relógio na data fixa dos prints (saudação e datas
 * coerentes com os dados), sem o aviso de erro do modo de desenvolvimento.
 */
async function ready(page, { reload = true, path } = {}) {
  if (reload) {
    // Recarrega pelo início com o relógio fixo e volta à tela navegando por dentro do painel:
    // carregar o endereço direto deixa os gráficos em branco.
    const current = new URL(page.url());
    const target = path ?? `${current.pathname}${current.search}`;
    await page.clock.setFixedTime(NOW);
    await page.goto(`${current.origin}/`);
    await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$router), null, { timeout: 60_000 });
    await openInPanel(page, target);
  }
  await page.addStyleTag({ content: 'nuxt-error-overlay { display: none !important; }' });
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], .animate-pulse'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
}

/** Uma loja que ainda não criou o programa: o onboarding responde sem programa */
async function withoutProgram(page) {
  await page.route('**/apiBase/creaty/onboarding', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ data: creatyMocks.onboarding(false) }),
  }));
}

/** Tira da tela o aviso do link antigo (só vale para quem usava o painel anterior de creators) */
async function hideLegacyNotice(page, locale) {
  const notice = page.getByText(t(locale, 'Seu link antigo continua funcionando', 'Tu enlace anterior sigue funcionando'), { exact: false }).first();
  if (await notice.count()) {
    await notice.evaluate((node) => {
      let box = node;
      while (box.parentElement && !box.parentElement.matches('main, [class*="grid"]') && box.parentElement.children.length === 1) box = box.parentElement;
      box.closest('[class*="callout"], [role="status"], [role="note"], div.mb-6')?.remove() ?? box.remove();
    });
  }
}

/** O cartão (UiCard) que tem este título */
const card = (page, title) =>
  page.locator('.rounded-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).last();

/** Um botão pelo nome visível */
const button = (page, name) => page.locator('a, button').filter({ hasText: name }).first();

const TALL = { width: 1366, height: 1100 };

/** O botão "…" (Mais ações) do topo da tela */
const moreActions = (page, locale) => page.getByRole('button', { name: t(locale, 'Mais ações', 'Más acciones') }).first();

/** A janela aberta (modal ou painel lateral) */
const dialog = (page) => page.getByRole('dialog').last();

/** Abre o "…" do topo e devolve o item do menu */
async function openMore(page, locale, item) {
  await moreActions(page, locale).click();
  await page.waitForTimeout(400);
  return page.getByRole('menuitem', { name: item }).first();
}

/** A área do menu aberto e do botão que o abriu */
async function menuArea(page, locale) {
  return areaOf(page, [moreActions(page, locale), page.getByRole('menu').first()], 20);
}

const INVITE = (locale) => t(locale, 'Convidar', 'Invitar');


/** Os quatro blocos do formulário de criação do programa, com o título em cada idioma */
const NEW_PROGRAM = [
  ['endereco-do-programa', 'O endereço do seu programa', 'La dirección de tu programa'],
  ['cara-do-espaco', 'A cara do seu espaço', 'La cara de tu espacio'],
  ['quanto-a-creator-ganha', 'Quanto a creator ganha por venda?', '¿Cuánto gana la creadora por venta?'],
  ['como-as-creators-entram', 'Como as creators entram?', '¿Cómo entran las creadoras?'],
  ['niveis-do-programa', 'Quer premiar quem vende mais?', '¿Quieres premiar a quien vende más?'],
];

export const shots = [
  // ---------- Visão geral ----------
  {
    id: 'creaty-inicio',
    path: '/creators',
    out: `${IMG}/visao-geral/inicio-do-creaty`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await hideLegacyNotice(page, locale);
    },
  },
  {
    id: 'creaty-menu',
    path: '/creators',
    out: `${IMG}/visao-geral/menu-do-creaty`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await hideLegacyNotice(page, locale);
    },
    clip: async (page) => ({ x: 0, y: 0, width: 310, height: 820 }),
  },

  // ---------- Criar o programa ----------
  {
    id: 'creaty-criar-botao',
    path: '/creators',
    out: `${IMG}/criar-programa/botao-criar-meu-programa`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await ready(page);
      await highlight(page, button(page, t(locale, 'Criar meu programa', 'Crear mi programa')));
    },
    clip: async () => ({ x: 0, y: 0, width: 740, height: 590 }),
  },
  ...NEW_PROGRAM.map(([name, pt, es]) => ({
    id: `creaty-criar-${name}`,
    path: '/creators',
    viewport: TALL,
    out: `${IMG}/criar-programa/${name}`,
    prepare: async (page) => {
      await withoutProgram(page);
      await ready(page, { path: '/creators/new' });
      // O endereço já vem preenchido e o painel só confere se está livre quando a loja digita:
      // redigita o mesmo endereço e espera o "Disponível"
      const slug = page.locator('input[name="slug"]');
      const address = await slug.inputValue();
      await slug.fill(`${address}-`);
      await slug.fill(address);
      await slug.blur();
      await page.locator('[aria-live="polite"] .text-success-500').first().waitFor({ timeout: 10_000 });
    },
    clip: async (page, { locale }) => card(page, t(locale, pt, es)),
  })),
  {
    id: 'creaty-criar-enviar',
    path: '/creators',
    out: `${IMG}/criar-programa/botao-criar-o-programa`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await ready(page, { path: '/creators/new' });
      await highlight(page, button(page, t(locale, 'Criar o programa', 'Crear el programa')));
    },
    clip: async (page, { locale }) => {
      const target = button(page, t(locale, 'Criar o programa', 'Crear el programa'));
      const box = await target.boundingBox();
      return { x: Math.max(0, box.x - 700), y: Math.max(0, box.y - 260), width: Math.min(1366, 700 + box.width + 60), height: 340 };
    },
  },
  {
    id: 'creaty-criar-no-ar',
    path: '/creators',
    out: `${IMG}/criar-programa/programa-no-ar`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await ready(page, { path: '/creators/new' });
      // Criado, a API passa a responder com o programa
      await page.unroute('**/apiBase/creaty/onboarding');
      await button(page, t(locale, 'Criar o programa', 'Crear el programa')).click();
      await page.waitForTimeout(1500);
      await ready(page, { reload: false });
    },
  },
  // ---------- Creators ----------
  {
    id: 'creaty-creators-lista',
    path: '/creators/affiliates',
    out: `${IMG}/creators/lista-de-creators`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-creators-menu-convidar',
    path: '/creators/affiliates',
    out: `${IMG}/creators/menu-convidar`,
    prepare: async (page, { locale }) => {
      await ready(page);
      const item = await openMore(page, locale, INVITE(locale));
      await highlight(page, item, { padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, locale),
  },
  {
    id: 'creaty-creators-convite',
    path: '/creators/affiliates',
    out: `${IMG}/creators/janela-de-convite`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await (await openMore(page, locale, INVITE(locale))).click();
      await page.waitForTimeout(500);
      await dialog(page).locator('textarea').first().fill('paulaflores@exemplo.com\n@rafaelamoura');
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Enviar convites', 'Enviar invitaciones') }));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-convite-enviado',
    path: '/creators/affiliates',
    out: `${IMG}/creators/convites-enviados`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await (await openMore(page, locale, INVITE(locale))).click();
      await page.waitForTimeout(500);
      await dialog(page).locator('textarea').first().fill('paulaflores@exemplo.com\n@rafaelamoura');
      await dialog(page).getByRole('button', { name: t(locale, 'Enviar convites', 'Enviar invitaciones') }).click();
      await page.waitForTimeout(1200);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-creators-cadastrar',
    path: '/creators/affiliates/new',
    viewport: TALL,
    out: `${IMG}/creators/cadastrar-creator`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-creators-pedidos',
    path: '/creators/affiliates?status=pending',
    out: `${IMG}/creators/pedidos-para-entrar`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-creators-ficha',
    path: '/creators/affiliates/4101',
    out: `${IMG}/creators/ficha-da-creator`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-creators-ficha-menu',
    path: '/creators/affiliates/4101',
    out: `${IMG}/creators/acoes-da-ficha`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await moreActions(page, locale).click();
      await page.waitForTimeout(400);
    },
    clip: async (page, { locale }) => menuArea(page, locale),
  },
  // ---------- Criar o programa: configurações e divulgação ----------
  {
    id: 'creaty-config-espaco',
    path: '/creators/settings',
    out: `${IMG}/criar-programa/configuracoes-espaco-e-cadastro`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-config-regras',
    path: '/creators/settings/rules',
    out: `${IMG}/criar-programa/configuracoes-regras`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-divulgar',
    path: '/creators/share',
    out: `${IMG}/criar-programa/divulgar-programa`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-divulgar-links',
    path: '/creators/share',
    viewport: TALL,
    out: `${IMG}/criar-programa/links-com-origem`,
    prepare: async (page) => ready(page),
    clip: async (page, { locale }) => {
      const section = page.locator('section').filter({ has: page.getByRole('heading', { name: t(locale, 'Links com origem', 'Enlaces con origen'), exact: true }) }).last();
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      return areaOf(page, [section], 16);
    },
  },

  // ---------- Comissões e vendas ----------
  {
    id: 'creaty-vendas-lista',
    path: '/creators/sales',
    out: `${IMG}/comissoes-e-vendas/vendas-das-creators`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-vendas-detalhe',
    path: '/creators/sales',
    viewport: { width: 1366, height: 820 },
    out: `${IMG}/comissoes-e-vendas/detalhe-da-venda`,
    prepare: async (page) => {
      await ready(page);
      await page.getByText('#28431').first().click().catch(async () => page.getByText('28431').first().click());
      await page.waitForTimeout(1200);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-comissoes-regras',
    path: '/creators/program',
    out: `${IMG}/comissoes-e-vendas/regras-de-comissao`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-cupons',
    path: '/creators/coupons/all',
    out: `${IMG}/comissoes-e-vendas/cupons-das-creators`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-cupons-revisar',
    path: '/creators/coupons/review',
    out: `${IMG}/comissoes-e-vendas/cupons-para-revisar`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-ficha-cupons',
    path: '/creators/affiliates/4101/coupons',
    out: `${IMG}/comissoes-e-vendas/cupons-da-creator`,
    prepare: async (page) => ready(page),
  },

  // ---------- Pagamentos ----------
  {
    id: 'creaty-pagamentos',
    path: '/creators/payouts',
    out: `${IMG}/pagamentos/tela-de-pagamentos`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Pagar 6 creators', 'Pagar a 6 creadoras')));
    },
  },
  {
    id: 'creaty-pagamentos-janela',
    path: '/creators/payouts',
    viewport: TALL,
    out: `${IMG}/pagamentos/janela-pagar-creators`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await button(page, t(locale, 'Pagar 6 creators', 'Pagar a 6 creadoras')).click();
      await page.waitForTimeout(1200);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-ciclo',
    path: '/creators/settings/payouts',
    out: `${IMG}/pagamentos/ciclo-de-pagamento`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-pagamentos-historico',
    path: '/creators/payouts/history',
    out: `${IMG}/pagamentos/historico-de-pagamentos`,
    prepare: async (page) => ready(page),
  },

  // ---------- Campanhas, desafios e engajamento ----------
  {
    id: 'creaty-campanhas',
    path: '/creators/campaigns',
    out: `${IMG}/campanhas-e-desafios/campanhas`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Nova campanha', 'Nueva campaña')));
    },
  },
  {
    id: 'creaty-campanha-nova',
    path: '/creators/campaigns/new/edit',
    viewport: TALL,
    out: `${IMG}/campanhas-e-desafios/nova-campanha`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-campanha-detalhe',
    path: '/creators/campaigns/301',
    out: `${IMG}/campanhas-e-desafios/campanha-em-andamento`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-desafios',
    path: '/creators/challenges',
    out: `${IMG}/campanhas-e-desafios/desafios`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-desafio-novo',
    path: '/creators/challenges/new',
    viewport: TALL,
    out: `${IMG}/campanhas-e-desafios/novo-desafio`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-pontos',
    path: '/creators/points',
    out: `${IMG}/campanhas-e-desafios/pontos`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-rankings',
    path: '/creators/rankings',
    out: `${IMG}/campanhas-e-desafios/rankings`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-amostras',
    path: '/creators/samples',
    out: `${IMG}/campanhas-e-desafios/amostras`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-comunidades',
    path: '/creators/communities',
    out: `${IMG}/campanhas-e-desafios/comunidades`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-conteudo',
    path: '/creators/content',
    out: `${IMG}/campanhas-e-desafios/conteudo`,
    prepare: async (page) => ready(page),
  },
];
