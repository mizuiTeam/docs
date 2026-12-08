// Prints da loja: personal shopper (página personal-shopper). A cliente abre o assistente pela
// pílula da vitrine ou pelo botão da página do produto, pede sugestões, recebe produtos e looks,
// descobre o tamanho pelas medidas, deixa o contato e vê o pedido depois de confirmar o e-mail.
import { STORE } from '../store/catalog.mjs';
import { areaOf, categoryUrl, highlight, productUrl, settle, t } from '../helpers.mjs';
import { ORDER_QUESTION, SUGGESTIONS, drawProductImages, shopperConfig } from '../mock/personal_shopper.mjs';
import { drawIllustrations } from './measurement_guide.mjs';

const PAGE = 'personal-shopper';

// O recurso não tem personalização no loader: tudo vem do `POST /personal_shopper`
const MODULES = { personal_shopper: {} };

// O painel aberto ao carregar a página (como quem já tinha aberto nesta visita)
const OPEN = { session: { [`@cashing:personal_shopper:${STORE.id}:open`]: '1' } };

const PDP = ({ locale }) => productUrl(5001, locale);
const VITRINE = ({ locale }) => categoryUrl(locale);

const root = (page) => page.locator('.mi-ps-root');
const panel = (page) => page.getByRole('dialog');
const panelArea = (page) => areaOf(page, [panel(page)], 0);
const pill = (page) => root(page).locator('form').first();
const bubble = (page, locale) => page.getByRole('button', { name: t(locale, 'Abrir o assistente de compras', 'Abrir el asistente de compras') });
const sizeInvite = (page, locale) => page.getByRole('button', { name: t(locale, /Dúvida no tamanho/, /Dudas con la talla/) });
const composer = (page, locale) => panel(page).getByRole('textbox', { name: t(locale, 'Escreva sua mensagem', 'Escribe tu mensaje') });

/** Manda uma mensagem pelo campo do painel e espera a resposta */
async function ask(page, locale, text, until) {
  await composer(page, locale).fill(text);
  await composer(page, locale).press('Enter');
  await until.waitFor();
  await settle(page, 600);
}

async function openPanel(page) {
  await drawProductImages(page);
  await panel(page).waitFor();
  await settle(page, 400);
}

async function askForWeddingLooks(page, locale) {
  await openPanel(page);
  await panel(page).getByRole('button', { name: SUGGESTIONS[locale][0] }).click();
  await panel(page).getByRole('link', { name: t(locale, 'Ver produto', 'Ver producto') }).first().waitFor();
  await settle(page, 600);
}

async function openSizeFinder(page, locale) {
  await drawIllustrations(page);
  await sizeInvite(page, locale).click();
  await panel(page).getByText(t(locale, 'Descubra seu tamanho', 'Descubre tu talla')).waitFor();
  await settle(page, 400);
}

async function askOrder(page, locale) {
  await openPanel(page);
  await ask(page, locale, ORDER_QUESTION[locale], panel(page).getByText(t(locale, 'Confirme seu e-mail', 'Confirma tu e-mail')));
  const card = panel(page).locator('form').filter({ has: page.getByRole('textbox', { name: 'E-mail' }) });
  await card.getByRole('textbox', { name: 'E-mail' }).fill('mariana.costa@example.com');
  await panel(page).getByRole('button', { name: t(locale, 'Enviar código', 'Enviar código') }).click();
  await panel(page).getByRole('textbox', { name: t(locale, 'Código', 'Código') }).fill('482913');
  await settle(page, 300);
}

const base = {
  page: PAGE,
  modules: MODULES,
  // O widget fica num shadow root sem tamanho: cada print espera a parte que mostra
};

export const shots = [
  {
    ...base,
    id: 'personal-shopper-pilula-na-vitrine',
    out: 'pilula-na-vitrine',
    url: VITRINE,
    async prepare(page) {
      await pill(page).waitFor();
      await settle(page, 300);
      await highlight(page, pill(page), { step: 1, padding: 6 });
    },
    clip: (page) => areaOf(page, [pill(page)], 90),
  },
  {
    ...base,
    id: 'personal-shopper-botao-na-pagina-do-produto',
    out: 'botao-na-pagina-do-produto',
    url: PDP,
    async prepare(page, { locale }) {
      await bubble(page, locale).waitFor();
      await highlight(page, bubble(page, locale), { step: 1, padding: 6 });
    },
    clip: (page, { locale }) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form', bubble(page, locale)], 24),
  },
  {
    ...base,
    id: 'personal-shopper-convite-de-tamanho',
    out: 'convite-de-tamanho',
    url: PDP,
    async prepare(page, { locale }) {
      await sizeInvite(page, locale).waitFor();
      await highlight(page, sizeInvite(page, locale), { step: 1, padding: 4 });
    },
    clip: (page, { locale }) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form', sizeInvite(page, locale)], 24),
  },
  {
    ...base,
    id: 'personal-shopper-conversa-aberta',
    out: 'conversa-aberta',
    url: VITRINE,
    storage: OPEN,
    prepare: openPanel,
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-produtos-sugeridos',
    out: 'produtos-sugeridos',
    url: VITRINE,
    storage: OPEN,
    prepare: (page, { locale }) => askForWeddingLooks(page, locale),
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-look-montado',
    out: 'look-montado',
    url: VITRINE,
    storage: OPEN,
    async prepare(page, { locale }) {
      await askForWeddingLooks(page, locale);
      await panel(page).getByRole('button', { name: t(locale, 'Monte um look com o vestido', 'Arma un look con el vestido') }).click();
      await panel(page).getByText('Look completo').first().waitFor();
      // O ponteiro fica sobre o look depois do clique e sublinha a peça
      await page.mouse.move(10, 10);
      await settle(page, 800);
    },
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-descubra-seu-tamanho',
    out: 'descubra-seu-tamanho',
    url: PDP,
    async prepare(page, { locale }) {
      await openSizeFinder(page, locale);
      await panel(page).getByRole('button', { name: t(locale, 'Como medir?', '¿Cómo medir?') }).click();
      await panel(page).locator('form input').first().fill('91');
      await settle(page, 400);
      await highlight(page, panel(page).locator('form span:has(> input)').first(), { step: 1, padding: 4 });
      await highlight(page, panel(page).getByRole('button', { name: t(locale, 'Próximo', 'Siguiente'), exact: true }), { step: 2, padding: 4 });
    },
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-tamanho-indicado',
    out: 'tamanho-indicado',
    url: PDP,
    async prepare(page, { locale }) {
      await drawProductImages(page);
      await openSizeFinder(page, locale);
      for (const value of [91, 73, 99]) {
        const input = panel(page).locator('form input').first();
        await input.fill(String(value));
        await input.press('Enter');
        await page.waitForTimeout(250);
      }
      await panel(page).getByRole('button', { name: t(locale, 'Como faço uma troca?', '¿Cómo hago un cambio?') }).waitFor();
      await settle(page, 800);
    },
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-pedir-contato',
    out: 'pedir-contato',
    url: VITRINE,
    storage: OPEN,
    api: {
      'POST /api/personal_shopper': ({ locale }) => ({
        data: { personal_shopper: shopperConfig(locale, { lead: { timing: 'after_first_reply', fields: { name: 'optional', email: 'optional', phone: 'off' } } }) },
      }),
    },
    async prepare(page, { locale }) {
      await openPanel(page);
      await panel(page).getByRole('button', { name: SUGGESTIONS[locale][2] }).click();
      const name = panel(page).getByRole('textbox', { name: t(locale, 'Nome', 'Nombre') });
      await name.waitFor();
      await name.fill('Mariana Costa');
      await panel(page).getByRole('textbox', { name: /^E-mail/ }).fill('mariana.costa@example.com');
      await settle(page, 600);
      await highlight(page, panel(page).getByRole('button', { name: 'Continuar', exact: true }), { step: 1, padding: 4 });
    },
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-confirmar-email',
    out: 'confirmar-email',
    url: VITRINE,
    storage: OPEN,
    async prepare(page, { locale }) {
      await askOrder(page, locale);
      await highlight(page, panel(page).getByRole('button', { name: 'Confirmar', exact: true }), { step: 1, padding: 4 });
    },
    clip: panelArea,
  },
  {
    ...base,
    id: 'personal-shopper-pedido-encontrado',
    out: 'pedido-encontrado',
    url: VITRINE,
    storage: OPEN,
    async prepare(page, { locale }) {
      await askOrder(page, locale);
      await panel(page).getByRole('button', { name: 'Confirmar', exact: true }).click();
      await panel(page).getByRole('link', { name: t(locale, 'Acompanhar a entrega', 'Seguir la entrega') }).waitFor();
      await settle(page, 800);
    },
    clip: panelArea,
  },
];
