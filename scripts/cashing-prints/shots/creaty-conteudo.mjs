// Prints do Creaty, aba Conteúdo da documentação (rotas /creators/... do painel).
import { highlight, areaOf, t } from '../helpers.mjs';
import { instagramStatus } from '../mock/routes/creaty-conteudo.mjs';
import { IMG, ready, button, TALL, dialog } from './creaty-helpers.mjs';

const MENCOES = `${IMG}/conteudo/mencoes-e-hashtags`;
const DIREITOS = `${IMG}/conteudo/direitos-de-uso-e-parcerias`;
const PUBLICACOES = `${IMG}/conteudo/publicacoes`;
const MODAL = { width: 1366, height: 1400 };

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

/** O Instagram da loja conectado, com as hashtags cadastradas (só nestes prints) */
async function withInstagram(page) {
  await page.route('**/apiBase/integrations/instagram', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ data: instagramStatus() }),
  }));
}

/** Abre um conteúdo da grade de Menções pelo nome de quem postou */
async function openMention(page, name) {
  await page.locator('main').getByText(name, { exact: true }).first().click();
  await dialog(page).waitFor();
  await page.waitForTimeout(600);
}

const dialogArea = async (page) => {
  const box = await dialog(page).boundingBox();
  return { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 16), width: box.width + 32, height: box.height + 32 };
};

export const shots = [
  // ---------- Menções e hashtags ----------
  {
    id: 'creaty-conteudo-mencoes',
    path: '/creators/content',
    out: `${MENCOES}/tela-mencoes`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
  },
  {
    id: 'creaty-conteudo-mencao-aberta',
    path: '/creators/content',
    viewport: MODAL,
    out: `${MENCOES}/conteudo-aberto`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await openMention(page, 'Lívia Monteiro');
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Anular conteúdo', 'Anular contenido') }).first(), { padding: 4 });
    },
    clip: dialogArea,
  },
  {
    id: 'creaty-conteudo-hashtags',
    path: '/creators/content/hashtags',
    out: `${MENCOES}/hashtags-da-marca`,
    prepare: async (page) => {
      await withInstagram(page);
      await ready(page);
      await clean(page);
    },
  },

  // ---------- Direitos de uso e parcerias ----------
  {
    id: 'creaty-conteudo-mencao-pedir',
    path: '/creators/content',
    viewport: MODAL,
    out: `${DIREITOS}/botoes-direitos-e-impulsionar`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await openMention(page, 'Lívia Monteiro');
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Pedir direitos de uso', 'Pedir derechos de uso') }).first(), { step: 1, padding: 4 });
      await highlight(page, dialog(page).getByRole('button', { name: t(locale, 'Impulsionar', 'Impulsar') }).first(), { step: 2, padding: 4 });
    },
    clip: dialogArea,
  },
  {
    id: 'creaty-conteudo-direitos',
    path: '/creators/content/mt-3/license',
    viewport: TALL,
    out: `${DIREITOS}/pedir-direitos-de-uso`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-conteudo-impulsionar',
    path: '/creators/content/mt-3/boost',
    viewport: TALL,
    out: `${DIREITOS}/impulsionar`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-conteudo-parcerias',
    path: '/creators/partnerships',
    out: `${DIREITOS}/tela-parcerias`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Nova proposta', 'Nueva propuesta')));
    },
  },
  {
    id: 'creaty-conteudo-proposta',
    path: '/creators/partnerships/new',
    viewport: TALL,
    out: `${DIREITOS}/nova-proposta`,
    prepare: async (page) => {
      await ready(page);
      await clean(page);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-conteudo-contraproposta',
    path: '/creators/partnerships/pt-1',
    out: `${DIREITOS}/contraproposta`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Aceitar contraproposta', 'Aceptar contrapropuesta')));
    },
    clip: mainArea,
  },

  // ---------- Publicações ----------
  {
    id: 'creaty-conteudo-publicacoes',
    path: '/creators/publish',
    out: `${PUBLICACOES}/tela-publicacoes`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await highlight(page, button(page, t(locale, 'Nova publicação', 'Nueva publicación')));
    },
  },
  {
    id: 'creaty-conteudo-publicacao-tipo',
    path: '/creators/publish',
    out: `${PUBLICACOES}/escolher-o-tipo`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await button(page, t(locale, 'Nova publicação', 'Nueva publicación')).click();
      await dialog(page).waitFor();
      await page.waitForTimeout(500);
    },
    clip: dialogArea,
  },
  {
    id: 'creaty-conteudo-publicacao-post',
    path: '/creators/publish/new?kind=post',
    viewport: TALL,
    out: `${PUBLICACOES}/novo-post-no-feed`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await page.locator('input[name="title"]').fill(t(locale, 'Coleção Verão no ar', 'Colección Verano disponible'));
      await page.locator('textarea').first().fill(t(locale, 'Os vestidos novos chegaram. Gere o seu link e mostre nos stories.', 'Llegaron los vestidos nuevos. Genera tu enlace y muéstralos en tus historias.'));
      await page.locator('main').click({ position: { x: 5, y: 5 } });
      await page.waitForTimeout(400);
    },
    clip: mainArea,
  },
  {
    id: 'creaty-conteudo-publicacao-aviso',
    path: '/creators/publish/new?kind=notice',
    viewport: TALL,
    out: `${PUBLICACOES}/novo-aviso`,
    prepare: async (page, { locale }) => {
      await ready(page);
      await clean(page);
      await page.locator('input[name="title"]').fill(t(locale, 'Sentimos sua falta', 'Te extrañamos'));
      await page.locator('textarea').first().fill(t(locale, 'Tem bônus de 15% na Coleção Verão. Que tal voltar a postar?', 'Hay un bono de 15% en la Colección Verano. ¿Qué tal si vuelves a publicar?'));
      await page.locator('main').click({ position: { x: 5, y: 5 } });
      await page.waitForTimeout(400);
    },
    clip: mainArea,
  },
];
