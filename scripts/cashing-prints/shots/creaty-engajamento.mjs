// Prints do Creaty, aba Engajamento da documentação (rotas /creators/... do painel).
import { highlight, areaOf, t } from '../helpers.mjs';
import { IMG, ready, card, button, TALL, openMore, menuArea } from './creaty-helpers.mjs';

const CAMPANHAS = `${IMG}/engajamento/campanhas`;
const DESAFIOS = `${IMG}/engajamento/desafios`;
const AMOSTRAS = `${IMG}/engajamento/amostras`;
const FORM = { width: 1366, height: 1900 };

/** Tira o logo antigo do menu e troca "Cashing" por "Mizui" em qualquer texto da tela */
async function clean(page) {
  await page.addStyleTag({ content: 'img[src*="logo_horizontal"] { visibility: hidden !important; }' });
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.includes('Cashing')) node.nodeValue = node.nodeValue.replaceAll('Cashing', 'Mizui');
    }
  });
}

/** A coluna de conteúdo da tela, sem o menu da esquerda */
const mainArea = (page) => areaOf(page, ['main'], 0);

/** Um cartão do formulário de campanha (todas as partes aparecem ao editar) */
const campaignCard = (pt, es) => ({
  path: '/creators/campaigns/301/edit',
  viewport: FORM,
  prepare: async (page) => {
    await ready(page);
    await clean(page);
  },
  clip: async (page, { locale }) => card(page, t(locale, pt, es)),
});

export const shots = [
  // ---------- Campanhas ----------
  {
    id: 'creaty-engajamento-campanhas',
    path: '/creators/campaigns',
    out: `${CAMPANHAS}/tela-campanhas`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Nova campanha', 'Nueva campaña')));
    },
  },
  {
    id: 'creaty-engajamento-campanha-nova',
    path: '/creators/campaigns/new/edit',
    viewport: TALL,
    out: `${CAMPANHAS}/nome-capa-e-periodo`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await page.locator('input[name="title"]').fill(t(locale, 'Coleção Verão', 'Colección Verano'));
      await page.locator('textarea[name="description"]').fill(t(locale, 'Mostre os looks da coleção nos stories, marcando a loja. Use luz natural e fale do tecido.', 'Muestra los looks de la colección en historias, etiquetando a la tienda. Usa luz natural y habla de la tela.'));
      await page.locator('main h1').first().click();
      await page.waitForTimeout(500);
      await highlight(page, page.locator('main button').filter({ hasText: /^\s*Continuar\s*$/ }).last());
    },
    clip: mainArea,
  },
  { id: 'creaty-engajamento-campanha-quem-participa', out: `${CAMPANHAS}/quem-participa`, ...campaignCard('Quem participa', 'Quién participa') },
  { id: 'creaty-engajamento-campanha-produtos', out: `${CAMPANHAS}/produtos-e-bonus`, ...campaignCard('Produtos e bônus', 'Productos y bonos') },
  { id: 'creaty-engajamento-campanha-o-que-postar', out: `${CAMPANHAS}/o-que-postar`, ...campaignCard('O que postar', 'Qué publicar') },
  {
    id: 'creaty-engajamento-campanha-detalhe',
    path: '/creators/campaigns/301',
    out: `${CAMPANHAS}/resultado-da-campanha`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-engajamento-campanha-encerrar',
    path: '/creators/campaigns/301',
    out: `${CAMPANHAS}/encerrar-campanha`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      const item = await openMore(page, locale, t(locale, 'Encerrar campanha', 'Finalizar campaña'));
      await highlight(page, item, { padding: 2 });
    },
    clip: async (page, { locale }) => {
      const area = await menuArea(page, locale);
      return { ...area, x: area.x - 260, width: area.width + 260, height: area.height + 20 };
    },
  },

  // ---------- Desafios ----------
  {
    id: 'creaty-engajamento-desafios',
    path: '/creators/challenges',
    out: `${DESAFIOS}/tela-desafios`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Novo desafio', 'Nuevo desafío')));
    },
  },
  {
    id: 'creaty-engajamento-desafio-tipo',
    path: '/creators/challenges/new',
    viewport: TALL,
    out: `${DESAFIOS}/tipo-de-desafio`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-engajamento-desafio-detalhe',
    path: '/creators/challenges/ch-1',
    viewport: TALL,
    out: `${DESAFIOS}/ranking-ao-vivo`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-engajamento-desafio-entregar',
    path: '/creators/challenges/ch-4',
    out: `${DESAFIOS}/entregar-premios`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Entregar prêmios', 'Entregar premios')));
    },
    clip: mainArea,
  },

  // ---------- Amostras ----------
  {
    id: 'creaty-engajamento-amostras',
    path: '/creators/samples',
    out: `${AMOSTRAS}/pedidos-de-amostra`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, page.locator('main button').filter({ hasText: t(locale, 'Aprovar', 'Aprobar') }).first());
    },
  },
  {
    id: 'creaty-engajamento-amostras-ofertas',
    path: '/creators/samples/offers',
    out: `${AMOSTRAS}/ofertas`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Nova oferta', 'Nueva oferta')));
    },
  },
  {
    id: 'creaty-engajamento-amostras-oferta',
    path: '/creators/samples/offers/so-1',
    viewport: FORM,
    out: `${AMOSTRAS}/oferta-de-amostra`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-engajamento-amostras-presente-botao',
    path: '/creators/samples',
    out: `${AMOSTRAS}/botao-enviar-presente`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Enviar presente', 'Enviar regalo') }).first());
    },
    clip: async () => ({ x: 640, y: 0, width: 726, height: 260 }),
  },
  {
    id: 'creaty-engajamento-amostras-presente',
    path: '/creators/samples/gift',
    viewport: FORM,
    out: `${AMOSTRAS}/enviar-presente`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await page.locator('textarea[name="note"]').fill(t(locale, 'Esperamos que você ame! Conta pra gente o que achou.', '¡Esperamos que te encante! Cuéntanos qué te pareció.'));
      await page.locator('main h1').first().click();
      await page.waitForTimeout(400);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-engajamento-amostras-para-enviar',
    path: '/creators/samples',
    out: `${AMOSTRAS}/informar-envio`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await page.locator('main button, main [role="tab"]').filter({ hasText: t(locale, 'Para enviar', 'Para enviar') }).first().click();
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(800);
      await highlight(page, page.locator('main button').filter({ hasText: t(locale, 'Informar envio', 'Informar envío') }).first());
    },
  },
];
