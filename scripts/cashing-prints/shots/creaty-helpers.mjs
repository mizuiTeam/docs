// Ajudantes dos prints do Creaty, usados pelos arquivos creaty-<aba>.mjs (uma aba do Creaty na documentação cada).
import { highlight, areaOf, openInPanel, t } from '../helpers.mjs';
import { NOW } from '../mock/data.mjs';
import { creatyMocks } from '../mock/routes/creaty.mjs';

export const IMG = 'cashing/recursos/creaty';

/**
 * Deixa a tela pronta para o print: o relógio na data fixa dos prints (saudação e datas
 * coerentes com os dados), sem o aviso de erro do modo de desenvolvimento.
 */
export async function ready(page, { reload = true, path } = {}) {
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
export async function withoutProgram(page) {
  await page.route('**/apiBase/creaty/onboarding', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ data: creatyMocks.onboarding(false) }),
  }));
}

/** Tira da tela o aviso do link antigo (só vale para quem usava o painel anterior de creators) */
export async function hideLegacyNotice(page, locale) {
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
export const card = (page, title) =>
  page.locator('.rounded-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).last();

/** Um botão pelo nome visível */
export const button = (page, name) => page.locator('a, button').filter({ hasText: name }).first();

export const TALL = { width: 1366, height: 1100 };

/** O botão "…" (Mais ações) do topo da tela */
export const moreActions = (page, locale) => page.getByRole('button', { name: t(locale, 'Mais ações', 'Más acciones') }).first();

/** A janela aberta (modal ou painel lateral) */
export const dialog = (page) => page.getByRole('dialog').last();

/** Abre o "…" do topo e devolve o item do menu */
export async function openMore(page, locale, item) {
  await moreActions(page, locale).click();
  await page.waitForTimeout(400);
  return page.getByRole('menuitem', { name: item }).first();
}

/** A área do menu aberto e do botão que o abriu */
export async function menuArea(page, locale) {
  return areaOf(page, [moreActions(page, locale), page.getByRole('menu').first()], 20);
}

export const INVITE = (locale) => t(locale, 'Convidar', 'Invitar');


/** Os quatro blocos do formulário de criação do programa, com o título em cada idioma */
export const NEW_PROGRAM = [
  ['endereco-do-programa', 'O endereço do seu programa', 'La dirección de tu programa'],
  ['cara-do-espaco', 'A cara do seu espaço', 'La cara de tu espacio'],
  ['quanto-a-creator-ganha', 'Quanto a creator ganha por venda?', '¿Cuánto gana la creadora por venta?'],
  ['como-as-creators-entram', 'Como as creators entram?', '¿Cómo entran las creadoras?'],
  ['niveis-do-programa', 'Quer premiar quem vende mais?', '¿Quieres premiar a quien vende más?'],
];
