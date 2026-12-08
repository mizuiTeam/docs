// Prints do Creaty, aba Programa da documentação (rotas /creators/... do painel).
import { highlight, areaOf, t } from '../helpers.mjs';
import { IMG, ready, card, button, TALL, dialog } from './creaty-helpers.mjs';

const OUT = `${IMG}/programa`;

/** O topo da tela, com o menu do Creaty aberto em Programa: listas curtas deixam o resto vazio */
const TOP = { x: 0, y: 0, width: 1366, height: 520 };

/** Abre uma janela por um botão da tela e espera ela assentar */
async function openDialog(page, name) {
  await button(page, name).click();
  await dialog(page).waitFor();
  await page.waitForTimeout(1000);
}

export const shots = [
  // ---------- Níveis e comissões ----------
  {
    id: 'creaty-programa-regras',
    path: '/creators/program',
    out: `${OUT}/niveis-e-comissoes/regras-de-comissao`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Nova regra', 'Nueva regla')), { padding: 4 });
    },
  },
  {
    id: 'creaty-programa-nova-regra',
    path: '/creators/program/rules/new',
    viewport: { width: 1366, height: 1800 },
    out: `${OUT}/niveis-e-comissoes/nova-regra`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await page.getByPlaceholder(t(locale, 'Ex.: Influenciadoras', 'Ej.: Influencers')).fill(t(locale, 'Diamante', 'Diamante'));
      await page.getByRole('radio').filter({ hasText: t(locale, 'Quem bate uma meta', 'Quien alcanza una meta') }).first().click();
      await page.waitForTimeout(800);
      // Esconde o aviso "Alterações não salvas", que só aparece porque o formulário foi preenchido para o print.
      await page.getByText(t(locale, 'Alterações não salvas', 'Cambios sin guardar'), { exact: true }).evaluateAll((els) => {
        els.forEach((el) => { el.style.visibility = 'hidden'; if (el.previousElementSibling) el.previousElementSibling.style.visibility = 'hidden'; });
      });
    },
    clip: async (page, { locale }) => areaOf(page, [
      page.getByRole('heading', { name: t(locale, 'Nova regra', 'Nueva regla'), exact: true }).first(),
      page.getByRole('button', { name: t(locale, 'Criar regra', 'Crear regla') }).last(),
    ], 24),
  },
  {
    id: 'creaty-programa-configurar-metas',
    path: '/creators/program',
    viewport: TALL,
    out: `${OUT}/niveis-e-comissoes/configurar-metas`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openDialog(page, t(locale, 'Configurar metas', 'Configurar metas'));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-programa-excecoes',
    path: '/creators/program/products',
    out: `${OUT}/niveis-e-comissoes/excecoes-por-produto`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Nova exceção', 'Nueva excepción')), { padding: 4 });
    },
    clip: TOP,
  },
  {
    id: 'creaty-programa-especiais',
    path: '/creators/program/special',
    out: `${OUT}/niveis-e-comissoes/comissoes-especiais`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Nova comissão especial', 'Nueva comisión especial')), { padding: 4 });
    },
    clip: TOP,
  },

  // ---------- Cupons e links ----------
  {
    id: 'creaty-programa-cupons-revisar',
    path: '/creators/coupons',
    out: `${OUT}/cupons-e-links/cupons-para-revisar`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Aprovar', 'Aprobar'), exact: true }).first(), { padding: 3 });
      await highlight(page, page.getByRole('button', { name: t(locale, 'Recusar', 'Rechazar'), exact: true }).first(), { padding: 3 });
    },
  },
  {
    id: 'creaty-programa-politica',
    path: '/creators/coupons',
    viewport: { width: 1366, height: 1300 },
    out: `${OUT}/cupons-e-links/politica-dos-cupons`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openDialog(page, t(locale, 'Alterar política', 'Cambiar política'));
      // O exemplo do campo vazio leva o nome de uma loja de verdade: troca por um fictício
      await page.evaluate(() => {
        for (const input of document.querySelectorAll('[role="dialog"] input[placeholder="YSY"]')) input.placeholder = 'LF';
      });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-programa-cupons-marca',
    path: '/creators/coupons/brand',
    out: `${OUT}/cupons-e-links/cupons-da-marca`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Criar cupom', 'Crear cupón')), { padding: 4 });
    },
  },
  {
    id: 'creaty-programa-novo-cupom-marca',
    path: '/creators/coupons/brand',
    viewport: TALL,
    out: `${OUT}/cupons-e-links/novo-cupom-da-marca`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openDialog(page, t(locale, 'Criar cupom', 'Crear cupón'));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-programa-todos-cupons',
    path: '/creators/coupons/all',
    out: `${OUT}/cupons-e-links/todos-os-cupons`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-programa-ficha-cupons',
    path: '/creators/affiliates/4101/coupons',
    out: `${OUT}/cupons-e-links/cupons-da-creator`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Adicionar cupom', 'Agregar cupón')), { padding: 4 });
    },
  },
  {
    id: 'creaty-programa-usar-cupom-da-loja',
    path: '/creators/affiliates/4101/coupons',
    viewport: TALL,
    out: `${OUT}/cupons-e-links/usar-um-cupom-da-loja`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await button(page, t(locale, 'Adicionar cupom', 'Agregar cupón')).click();
      await page.waitForTimeout(400);
      await page.getByRole('menuitem', { name: t(locale, 'Usar um cupom que a loja já tem', 'Usar un cupón que la tienda ya tiene') }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(1200);
      await dialog(page).getByText('BEMVINDA10', { exact: true }).first().click();
      await page.waitForTimeout(300);
      await highlight(page, dialog(page).getByText('BEMVINDA10', { exact: true }).first().locator('xpath=ancestor::*[@role="option" or @role="checkbox" or @role="radio" or self::button or self::label][1]'), { step: 1, padding: 3 });
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Usar cupom', 'Usar cupón') }).last(), { step: 2, padding: 3 });
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-programa-links',
    path: '/creators/affiliates/4101/data',
    viewport: { width: 1366, height: 1600 },
    out: `${OUT}/cupons-e-links/links-de-divulgacao`,
    prepare: async (page) => ready(page),
    clip: async (page, { locale }) => areaOf(page, [card(page, t(locale, 'Links de divulgação', 'Enlaces de difusión'))], 16),
  },

  // ---------- Pontos e temporada ----------
  {
    id: 'creaty-programa-pontos',
    path: '/creators/points',
    viewport: { width: 1366, height: 1300 },
    out: `${OUT}/pontos-e-temporada/tabela-de-pontos`,
    prepare: async (page) => ready(page),
  },
  {
    id: 'creaty-programa-temporada',
    path: '/creators/points',
    viewport: { width: 1366, height: 1600 },
    out: `${OUT}/pontos-e-temporada/temporada-e-ligas`,
    prepare: async (page) => ready(page),
    clip: async (page, { locale }) => areaOf(page, [card(page, t(locale, 'Temporada e ligas', 'Temporada y ligas'))], 16),
  },

  // ---------- Comunidades ----------
  {
    id: 'creaty-programa-comunidades',
    path: '/creators/communities',
    out: `${OUT}/comunidades/lista-de-grupos`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await highlight(page, button(page, t(locale, 'Adicionar grupo', 'Agregar grupo')), { padding: 4 });
    },
  },
  {
    id: 'creaty-programa-adicionar-grupo',
    path: '/creators/communities',
    viewport: TALL,
    out: `${OUT}/comunidades/adicionar-grupo`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await openDialog(page, t(locale, 'Adicionar grupo', 'Agregar grupo'));
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'creaty-programa-grupo',
    path: '/creators/communities',
    viewport: TALL,
    out: `${OUT}/comunidades/detalhe-do-grupo`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await page.getByText(t(locale, 'Creators Florescer', 'Creadoras Florescer'), { exact: true }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(1200);
    },
    clip: async (page) => dialog(page),
  },
];
