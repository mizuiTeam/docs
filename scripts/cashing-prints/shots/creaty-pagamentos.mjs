// Prints do Creaty, aba Pagamentos da documentação (rotas /creators/... do painel).
import { highlight, areaOf, t } from '../helpers.mjs';
import { account, pixOffered, pixDefault } from '../mock/routes/creaty-pagamentos.mjs';
import { IMG, ready, button, TALL, dialog, openMore, menuArea } from './creaty-helpers.mjs';

const OUT = `${IMG}/pagamentos`;

const PAY_ALL = (locale) => t(locale, 'Pagar 6 creators', 'Pagar a 6 creadoras');

/** O "…" da linha de uma creator na lista de saldos */
const rowMenu = (page, locale, name) => page.getByRole('button', { name: t(locale, `Ações de ${name}`, `Acciones de ${name}`) }).first();

/** Abre a janela "Pagar creators" pelo botão do topo */
async function openPay(page, locale) {
  await button(page, PAY_ALL(locale)).click();
  await dialog(page).waitFor();
  await page.waitForTimeout(1200);
}

/** Escolhe a forma de pagar dentro da janela */
async function chooseMethod(page, label) {
  await methodCard(page, label).click();
  await page.waitForTimeout(500);
}

/** O cartão de uma forma de pagar (a opção inteira, para a moldura) */
const methodCard = (page, label) => dialog(page).getByRole('radio').filter({ hasText: label }).first();

/** O botão principal do rodapé da janela */
const dialogButton = (page, name) => dialog(page).getByRole('button', { name }).last();

/** A área do topo da tela com o aviso da conta de pagamentos */
async function accountArea(page, locale, title) {
  const callout = page.getByText(title, { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"rounded")][1]');
  return areaOf(page, [page.getByRole('heading', { name: t(locale, 'Pagamentos', 'Pagos') }).first(), callout], 24);
}

export const shots = [
  // ---------- Saldo e ciclo ----------
  {
    id: 'creaty-pagamentos-tela',
    path: '/creators/payouts',
    out: `${OUT}/saldo-e-ciclo/tela-de-pagamentos`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-pagamentos-saldo-da-creator',
    path: '/creators/payouts',
    viewport: TALL,
    out: `${OUT}/saldo-e-ciclo/saldo-da-creator`,
    prepare: async (page) => {
      await ready(page);
      await page.getByText('Helena Duarte', { exact: true }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(1200);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-menu-ciclo',
    path: '/creators/payouts',
    out: `${OUT}/saldo-e-ciclo/menu-configurar-ciclo`,
    prepare: async (page, { locale }) => {
      await ready(page);
      const item = await openMore(page, locale, t(locale, 'Configurar ciclo', 'Configurar ciclo'));
      await highlight(page, item, { padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, locale),
  },
  {
    id: 'creaty-pagamentos-ciclo',
    path: '/creators/settings/payouts',
    out: `${OUT}/saldo-e-ciclo/ciclo-de-pagamento`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await page.waitForLoadState('networkidle');
      const change = page.getByRole('button', { name: t(locale, 'Alterar', 'Cambiar') }).first();
      await change.waitFor();
      await page.waitForTimeout(800);
      await highlight(page, change, { padding: 3 });
    },
  },
  {
    id: 'creaty-pagamentos-ciclo-alterar',
    path: '/creators/settings/payouts',
    viewport: TALL,
    out: `${OUT}/saldo-e-ciclo/alterar-o-ciclo`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await page.getByRole('button', { name: t(locale, 'Alterar', 'Cambiar') }).first().click();
      await page.waitForTimeout(800);
    },
  },

  // ---------- Pagar por PIX ----------
  {
    id: 'creaty-pagamentos-pix-abrir-conta',
    path: '/creators/payouts',
    mock: [pixOffered, account(null)],
    out: `${OUT}/pagar-por-pix/abrir-conta-de-pagamentos`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Abrir conta de pagamentos', 'Abrir cuenta de pagos')), { padding: 4 });
    },
    clip: async (page, { locale }) => accountArea(page, locale, t(locale, 'Pague todas as creators com um QR Code', 'Paga a todas las creadoras con un código QR')),
  },
  {
    id: 'creaty-pagamentos-pix-formulario',
    path: '/creators/payouts',
    viewport: { width: 1366, height: 1400 },
    mock: [pixOffered, account(null)],
    out: `${OUT}/pagar-por-pix/dados-da-conta-de-pagamentos`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await button(page, t(locale, 'Abrir conta de pagamentos', 'Abrir cuenta de pagos')).click();
      await dialog(page).waitFor();
      await page.waitForTimeout(1000);
      await highlight(page, dialogButton(page, t(locale, 'Abrir conta', 'Abrir cuenta')), { padding: 3 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-pix-documentos',
    path: '/creators/payouts',
    mock: [pixOffered, account('pending')],
    out: `${OUT}/pagar-por-pix/enviar-documentos`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Enviar documentos', 'Enviar documentos')), { padding: 4 });
    },
    clip: async (page, { locale }) => accountArea(page, locale, t(locale, 'Envie os documentos da loja', 'Envía los documentos de la tienda')),
  },
  {
    id: 'creaty-pagamentos-pix-janela',
    path: '/creators/payouts',
    viewport: TALL,
    mock: [pixOffered, pixDefault, account('approved')],
    out: `${OUT}/pagar-por-pix/escolher-pix-pelo-creaty`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openPay(page, locale);
      await chooseMethod(page, t(locale, 'PIX pelo Creaty', 'PIX por Creaty'));
      await highlight(page, methodCard(page, t(locale, 'PIX pelo Creaty', 'PIX por Creaty')), { step: 1, padding: 3 });
      await highlight(page, dialogButton(page, t(locale, 'Gerar QR Code', 'Generar código QR')), { step: 2, padding: 3 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-pix-qr-code',
    path: '/creators/payouts',
    viewport: TALL,
    mock: [pixOffered, pixDefault, account('approved')],
    out: `${OUT}/pagar-por-pix/qr-code-do-lote`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openPay(page, locale);
      await dialogButton(page, t(locale, 'Gerar QR Code', 'Generar código QR')).click();
      await page.getByText(t(locale, 'PIX copia e cola', 'PIX copia y pega')).first().waitFor();
      await page.waitForTimeout(1200);
      // Sem tarifas nem taxa no exemplo: as linhas zeradas saem do print
      await page.evaluate((labels) => {
        for (const dt of document.querySelectorAll('[role="dialog"] dt')) {
          if (labels.includes(dt.textContent.trim())) dt.parentElement.style.display = 'none';
        }
      }, t(locale, ['Tarifas do PIX', 'Taxa do Creaty'], ['Tarifas del PIX', 'Tasa de Creaty']));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-pagar-so-ela',
    path: '/creators/payouts',
    out: `${OUT}/pagar-por-pix/pagar-so-uma-creator`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await rowMenu(page, locale, 'Helena Duarte').click();
      await page.waitForTimeout(400);
      await highlight(page, page.getByRole('menuitem', { name: t(locale, 'Pagar só ela', 'Pagar solo a ella') }).first(), { padding: 2 });
    },
    clip: async (page, { locale }) => areaOf(page, [page.getByText('Helena Duarte', { exact: true }).first(), rowMenu(page, locale, 'Helena Duarte'), page.getByRole('menu').first()], 20),
  },

  // ---------- Pagar por fora ----------
  {
    id: 'creaty-pagamentos-botao-pagar',
    path: '/creators/payouts',
    out: `${OUT}/pagar-por-fora/botao-pagar-creators`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, PAY_ALL(locale)));
    },
  },
  {
    id: 'creaty-pagamentos-planilha',
    path: '/creators/payouts',
    viewport: TALL,
    out: `${OUT}/pagar-por-fora/planilha-para-o-banco`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openPay(page, locale);
      await highlight(page, methodCard(page, t(locale, 'Planilha para o banco', 'Planilla para el banco')), { step: 1, padding: 3 });
      await highlight(page, dialogButton(page, t(locale, 'Criar lote', 'Crear lote')), { step: 2, padding: 3 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-lote-planilha',
    path: '/creators/payouts',
    viewport: TALL,
    out: `${OUT}/pagar-por-fora/exportar-planilha-e-marcar-como-pago`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openPay(page, locale);
      await dialogButton(page, t(locale, 'Criar lote', 'Crear lote')).click();
      await page.getByRole('button', { name: t(locale, 'Exportar planilha', 'Exportar planilla') }).first().waitFor();
      await page.waitForTimeout(1500);
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Exportar planilha', 'Exportar planilla') }).first(), { step: 1, padding: 3 });
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Marcar como pago', 'Marcar como pagado') }).first(), { step: 2, padding: 3 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-ja-paguei',
    path: '/creators/payouts',
    viewport: TALL,
    out: `${OUT}/pagar-por-fora/ja-paguei-por-fora`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openPay(page, locale);
      await chooseMethod(page, t(locale, 'Já paguei por fora', 'Ya pagué por fuera'));
      await highlight(page, methodCard(page, t(locale, 'Já paguei por fora', 'Ya pagué por fuera')), { step: 1, padding: 3 });
      await highlight(page, dialog(page).getByText(t(locale, 'Quando você pagou', 'Cuándo pagaste'), { exact: true }).first().locator('xpath=ancestor::div[1]'), { step: 2, padding: 4 });
      await highlight(page, dialogButton(page, t(locale, 'Registrar pagamento', 'Registrar pago')), { step: 3, padding: 3 });
    },
    clip: async (page) => dialog(page),
  },

  // ---------- Histórico de pagamentos ----------
  {
    id: 'creaty-pagamentos-historico',
    path: '/creators/payouts/history',
    out: `${OUT}/historico-de-pagamentos/lista-de-lotes`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-pagamentos-historico-lote',
    path: '/creators/payouts/history',
    viewport: TALL,
    out: `${OUT}/historico-de-pagamentos/detalhe-do-lote`,
    prepare: async (page) => {
      await ready(page);
      await page.locator('tbody tr').nth(1).click();
      await dialog(page).waitFor();
      await page.waitForTimeout(1500);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-pagamentos-fora-do-lote',
    path: '/creators/payouts',
    viewport: TALL,
    out: `${OUT}/historico-de-pagamentos/quem-fica-de-fora-do-lote`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openPay(page, locale);
      const title = dialog(page).getByText(t(locale, 'Ficam de fora deste lote', 'Quedan fuera de este lote'), { exact: true }).first();
      await highlight(page, title.locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), { padding: 4 });
    },
    clip: async (page) => dialog(page),
  },
];
