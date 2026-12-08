// Prints da área: pos-venda-automacoes (Automações, Giftback e Cashback).
import { highlight, areaOf, t } from '../helpers.mjs';

const AUTOMACOES = 'cashing/recursos/pos-venda/automacoes';
const GIFTBACK = 'cashing/recursos/pos-venda/giftback';
const CASHBACK = 'cashing/recursos/pos-venda/cashback';

/** A janela aberta por último (gaveta lateral ou modal) */
const dialog = (page) => page.getByRole('dialog').last();

/** O conteúdo da tela sem os menus da esquerda, da altura da janela */
async function mainArea(page) {
  const box = await page.locator('main').first().boundingBox();
  return { x: box.x, y: 0, width: Math.min(box.width, page.viewportSize().width - box.x), height: page.viewportSize().height };
}

/** Um recorte do conteúdo na largura toda, de um elemento até outro */
async function mainBetween(page, top, bottom, padding = 16) {
  const main = await mainArea(page);
  const area = await areaOf(page, [top, bottom], padding);
  return { x: main.x, y: area.y, width: main.width, height: area.height };
}

/** Abre "Cadastrar" na lista de automações e espera a gaveta "Nova automação" */
async function openPicker(page, locale) {
  await page.getByRole('button', { name: t(locale, 'Cadastrar', 'Registrar') }).first().click();
  await dialog(page).waitFor();
  await page.waitForTimeout(500);
}

/** O cartão de um modelo pronto na gaveta, pelo nome */
const templateCard = (page, name) =>
  dialog(page).getByText(name, { exact: true }).first().locator('xpath=ancestor::*[self::button or @role="radio" or @role="option"][1]');

/** Abre a etapa do fluxo pelo rótulo dela ("Enviar WhatsApp", "Dar cupom") */
async function openStep(page, eyebrow, index = 0) {
  await page.getByRole('button', { name: `Editar ${eyebrow}` }).nth(index).click();
  await dialog(page).waitFor();
  await page.waitForTimeout(700);
}

/** Escolhe o primeiro número de WhatsApp na etapa de mensagem aberta */
async function pickNumber(page, locale) {
  await dialog(page).getByText(t(locale, /^Selecione uma opção$/, /^Selecci?on[ae] una opción$/)).click();
  await page.getByRole('option').first().click();
  await page.waitForTimeout(900);
}

/** Escolhe o número nas mensagens do modelo pronto, como a pessoa faz antes de salvar */
async function pickAllNumbers(page, locale) {
  const total = await page.getByRole('button', { name: 'Editar Enviar WhatsApp' }).count();
  for (let index = 0; index < total; index += 1) {
    await openStep(page, 'Enviar WhatsApp', index);
    await pickNumber(page, locale);
    await dialog(page).getByRole('button', { name: t(locale, 'Salvar', 'Guardar'), exact: true }).click();
    await page.waitForTimeout(700);
  }
}

/** Rola a tela: o print começa mais embaixo */
const scrollBy = (pixels) => async (page) => {
  await page.mouse.move(800, 500);
  await page.mouse.wheel(0, pixels);
  await page.waitForTimeout(600);
};

export const shots = [
  /* ---------- Automações ---------- */
  {
    id: 'automacoes-lista',
    path: '/automations',
    out: `${AUTOMACOES}/como-funciona/lista-de-automacoes`,
    prepare: async (page, { locale }) => highlight(page, page.getByRole('button', { name: t(locale, 'Cadastrar', 'Registrar') }).first()),
  },
  {
    id: 'automacoes-modelos',
    path: '/automations',
    out: `${AUTOMACOES}/como-funciona/escolher-modelo-pronto`,
    prepare: async (page, { locale }) => {
      await openPicker(page, locale);
      await highlight(page, templateCard(page, t(locale, 'Carrinho abandonado', 'Carrito abandonado')));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'automacoes-editor',
    path: '/automations/new?template=abandoned-cart',
    out: `${AUTOMACOES}/como-funciona/editor-com-modelo-pronto`,
    clip: mainArea,
  },
  {
    id: 'automacoes-numero',
    path: '/automations/new?template=abandoned-cart',
    out: `${AUTOMACOES}/como-funciona/escolher-numero-do-whatsapp`,
    prepare: async (page, { locale }) => {
      await openStep(page, 'Enviar WhatsApp');
      await pickNumber(page, locale);
      const field = dialog(page).locator('div').filter({ has: page.getByText('Número de WhatsApp', { exact: true }), hasText: 'Loja Florescer' }).last();
      await highlight(page, field, { padding: 8 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'automacoes-ligar',
    path: '/automations/new?template=abandoned-cart',
    out: `${AUTOMACOES}/como-funciona/ligar-e-salvar`,
    prepare: async (page, { locale }) => {
      // Com o fluxo completo, "Ligar ao salvar" já vem ligado
      await pickAllNumbers(page, locale);
      await highlight(page, page.getByRole('switch').last(), { step: 1 });
      await highlight(page, page.getByRole('button', { name: t(locale, 'Salvar automação', 'Guardar automatización') }), { step: 2 });
    },
    clip: mainArea,
  },
  {
    id: 'automacoes-etapa',
    path: '/automations/new?template=abandoned-cart',
    out: `${AUTOMACOES}/como-funciona/adicionar-etapa`,
    prepare: async (page, { locale }) => {
      await page.getByRole('button', { name: t(locale, 'Adicionar etapa aqui', 'Agregar paso aquí') }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'automacoes-configuracoes',
    path: '/automations/1201/edit',
    // Ninguém no meio do fluxo neste print: o aviso de quem está numa etapa não é o assunto
    mock: [['GET', /^\/automations\/1201\/overview$/, (result) => ({
      ...result,
      running: 0,
      steps: result.steps.map((step) => ({ ...step, waiting: 0 })),
    })]],
    out: `${AUTOMACOES}/como-funciona/configuracoes-da-automacao`,
    prepare: async (page, { locale }) => {
      await page.getByText(t(locale, 'Configurações', 'Configuración'), { exact: true }).click();
      await page.waitForTimeout(700);
    },
    clip: mainArea,
  },
  {
    id: 'automacoes-relatorio',
    path: '/automations/1201',
    out: `${AUTOMACOES}/metricas/visao-geral-da-automacao`,
    clip: mainArea,
  },
  {
    id: 'automacoes-etapas',
    path: '/automations/1201/steps',
    out: `${AUTOMACOES}/metricas/o-que-cada-etapa-fez`,
    prepare: scrollBy(520),
    clip: mainArea,
  },
  {
    id: 'automacoes-historico',
    path: '/automations/1201/history',
    out: `${AUTOMACOES}/metricas/historico-de-quem-entrou`,
    prepare: scrollBy(560),
    clip: mainArea,
  },
  {
    id: 'automacoes-linha-do-tempo',
    path: '/automations/1201/history',
    out: `${AUTOMACOES}/metricas/linha-do-tempo-do-cliente`,
    prepare: async (page) => {
      await page.getByText('Juliana Moreira', { exact: true }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(900);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'automacoes-diagnostico',
    path: '/automations/1201/history',
    out: `${AUTOMACOES}/metricas/por-que-alguem-nao-entrou`,
    prepare: async (page, { locale }) => highlight(page, page.getByRole('button', { name: t(locale, 'Por que alguém não entrou?', '¿Por qué alguien no entró?') })),
    clip: async (page) => mainBetween(page, page.getByRole('tab').first(), page.locator('tbody tr').nth(1)),
  },

  /* ---------- Giftback ---------- */
  {
    id: 'giftback-modelo',
    path: '/automations',
    out: `${GIFTBACK}/como-funciona/escolher-modelo-giftback`,
    prepare: async (page, { locale }) => {
      await openPicker(page, locale);
      await dialog(page).getByPlaceholder(t(locale, 'Buscar modelo', 'Buscar modelo'), { exact: false }).fill('giftback');
      await page.waitForTimeout(600);
      await highlight(page, templateCard(page, 'Giftback'));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'giftback-fluxo',
    // A automação Giftback já salva, com o número de WhatsApp escolhido e ninguém no meio do fluxo
    path: '/automations/1204/edit',
    mock: [['GET', /^\/automations\/1204\/overview$/, (result) => ({
      ...result,
      running: 0,
      steps: result.steps.map((step) => ({ ...step, waiting: 0 })),
    })]],
    out: `${GIFTBACK}/como-funciona/fluxo-do-giftback`,
    clip: mainArea,
  },
  {
    id: 'giftback-cupom',
    path: '/automations/new?template=giftback',
    out: `${GIFTBACK}/como-funciona/etapa-dar-cupom-giftback`,
    prepare: async (page, { locale }) => openStep(page, t(locale, 'Dar cupom', 'Dar cupón')),
    clip: async (page) => dialog(page),
  },
  {
    id: 'giftback-relatorio',
    path: '/automations/1204',
    out: `${GIFTBACK}/metricas/resultados-do-giftback`,
    prepare: scrollBy(900),
    clip: mainArea,
  },

  /* ---------- Cashback ---------- */
  {
    id: 'cashback-visao-geral',
    path: '/cashback',
    out: `${CASHBACK}/como-funciona/visao-geral-do-cashback`,
    prepare: async (page) => highlight(page, page.getByRole('switch').first()),
    clip: mainArea,
  },
  {
    id: 'cashback-moeda',
    path: '/cashback/configuration',
    out: `${CASHBACK}/como-funciona/moeda-do-cashback`,
    clip: mainArea,
  },
  {
    id: 'cashback-resgate',
    path: '/cashback/configuration',
    out: `${CASHBACK}/como-funciona/liberacao-validade-e-limites`,
    prepare: async (page, { locale }) => {
      await page.getByText(t(locale, 'Regras gerais do cupom', 'Reglas generales del cupón'), { exact: true }).click();
      await page.waitForTimeout(600);
      await scrollBy(1400)(page);
    },
    clip: mainArea,
  },
  {
    id: 'cashback-checkin',
    path: '/cashback/checkin',
    out: `${CASHBACK}/como-funciona/check-in-diario`,
    clip: mainArea,
  },
  {
    id: 'cashback-acoes',
    path: '/cashback/actions',
    out: `${CASHBACK}/como-funciona/acoes-que-dao-pontos`,
    clip: mainArea,
  },
  {
    id: 'cashback-missoes',
    path: '/cashback',
    out: `${CASHBACK}/como-funciona/lista-de-missoes`,
    prepare: async (page, { locale }) => {
      await page.getByRole('table').last().scrollIntoViewIfNeeded();
      await highlight(page, page.getByRole('row').filter({ hasText: t(locale, 'Compre R$ 300 até o fim do ano', 'Compra R$ 300 hasta fin de año') }));
    },
    clip: async (page, { locale } = {}) =>
      mainBetween(page, page.getByRole('heading', { name: t(locale, 'Missões', 'Misiones'), exact: true }), page.getByRole('table').last(), 24),
  },
  {
    id: 'cashback-missao',
    path: '/cashback/missions/502',
    out: `${CASHBACK}/como-funciona/editar-missao`,
    clip: mainArea,
  },
  {
    id: 'cashback-regras',
    path: '/cashback/rules',
    out: `${CASHBACK}/como-funciona/regras-de-uso`,
    clip: mainArea,
  },
  {
    id: 'cashback-personalizar',
    path: '/cashback/settings',
    out: `${CASHBACK}/como-funciona/personalizar-cashback`,
    clip: mainArea,
  },
  {
    id: 'cashback-extrato',
    path: '/customers/70001/cashback',
    out: `${CASHBACK}/como-funciona/extrato-do-cliente`,
    prepare: async (page, { locale }) => highlight(page, page.getByRole('button', { name: t(locale, 'Adicionar Pontos', 'Agregar Puntos') })),
    clip: mainArea,
  },
  {
    id: 'cashback-adicionar-pontos',
    path: '/customers/70001/cashback',
    out: `${CASHBACK}/como-funciona/adicionar-pontos`,
    prepare: async (page, { locale }) => {
      await page.getByRole('button', { name: t(locale, 'Adicionar Pontos', 'Agregar Puntos') }).click();
      await dialog(page).waitFor();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
];
