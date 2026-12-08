// Prints do Creaty, aba Começar da documentação (rotas /creators/... do painel).
import { readFileSync } from 'node:fs';
import { highlight, areaOf, t } from '../helpers.mjs';
import { IMG, ready, withoutProgram, hideLegacyNotice, card, button, TALL, dialog, NEW_PROGRAM } from './creaty-helpers.mjs';

const BASE = `${IMG}/comecar`;
const ABOUT = `${BASE}/o-que-e-o-creaty`;
const CREATE = `${BASE}/criar-o-programa`;
const SHARE = `${BASE}/divulgar-o-programa`;
const APP = `${BASE}/app-da-creator`;
const SETTINGS = `${BASE}/configuracoes`;

// A logo da Mizui no lugar da logo antiga do painel, no topo do menu do produto
const MIZUI_LOGO = `data:image/svg+xml;base64,${readFileSync(new URL('../../../content/logo.svg', import.meta.url)).toString('base64')}`;

/** Deixa a tela pronta e troca a logo e o nome antigos do painel por Mizui */
async function screen(page, locale, options) {
  await ready(page, options);
  await hideLegacyNotice(page, locale);
  await page.evaluate((logo) => {
    for (const img of document.querySelectorAll('img[src*="logo_horizontal"]')) {
      img.src = logo;
      img.alt = 'Mizui';
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.includes('Cashing')) {
        node.nodeValue = node.nodeValue
          .replaceAll('do Cashing', 'da Mizui').replaceAll('no Cashing', 'na Mizui')
          .replaceAll('del Cashing', 'de Mizui').replaceAll('en el Cashing', 'en Mizui')
          .replaceAll('Cashing', 'Mizui');
      }
    }
  }, MIZUI_LOGO);
  await page.waitForTimeout(300);
}

/** Um grupo das Configurações (o cartão com título h2) */
const group = (page, title) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: title, exact: true }) }).first();

/** Um cartão pelo texto que ele mostra */
const cardWithText = (page, text) => page.locator('.rounded-card').filter({ hasText: text }).last();

/** O recorte de um elemento, rolando a tela até ele */
async function clipOf(page, locator, padding = 16) {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  return areaOf(page, [locator], padding);
}

/**
 * O recorte da janela aberta, com folga. A janela lateral ocupa a altura toda da tela: o recorte
 * para logo depois do último conteúdo dela, sem o espaço vazio embaixo.
 */
async function dialogClip(page) {
  const target = dialog(page);
  const box = await target.boundingBox();
  const contentBottom = await target.evaluate((node) => Math.max(
    ...[...node.querySelectorAll('*')]
      .filter((element) => !element.children.length || element.matches('button, input, textarea, svg, img'))
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width && rect.height)
      .map((rect) => rect.bottom),
  ));
  const viewport = page.viewportSize();
  const x = Math.max(0, box.x - 24);
  const y = Math.max(0, box.y - 24);
  const bottom = Math.min(box.y + box.height, contentBottom + 32) + 24;
  return { x, y, width: Math.min(viewport.width - x, box.width + 48), height: Math.min(viewport.height - y, bottom - y) };
}

/** Um canal de Onde divulgar */
const WHERE = (locale) => t(locale, 'Onde divulgar', 'Dónde difundir');
const channel = (page, locale, name) => card(page, WHERE(locale)).locator('button').filter({ hasText: name }).first();
const STORE_SITE = (locale) => t(locale, 'Site da loja', 'Sitio de la tienda');

export const shots = [
  // ---------- O que é o Creaty ----------
  {
    id: 'creaty-comecar-inicio',
    path: '/creators',
    out: `${ABOUT}/inicio-do-creaty`,
    prepare: async (page, { locale }) => screen(page, locale),
  },
  {
    id: 'creaty-comecar-menu',
    path: '/creators',
    out: `${ABOUT}/menu-do-creaty`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async () => ({ x: 0, y: 0, width: 310, height: 820 }),
  },

  // ---------- Criar o programa ----------
  {
    id: 'creaty-comecar-criar-botao',
    path: '/creators',
    out: `${CREATE}/botao-criar-meu-programa`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await screen(page, locale);
      await highlight(page, button(page, t(locale, 'Criar meu programa', 'Crear mi programa')));
    },
    clip: async () => ({ x: 0, y: 0, width: 740, height: 590 }),
  },
  ...NEW_PROGRAM.map(([name, pt, es]) => ({
    id: `creaty-comecar-criar-${name}`,
    path: '/creators',
    viewport: TALL,
    out: `${CREATE}/${name}`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await screen(page, locale, { path: '/creators/new' });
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
    id: 'creaty-comecar-criar-enviar',
    path: '/creators',
    out: `${CREATE}/botao-criar-o-programa`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await screen(page, locale, { path: '/creators/new' });
      await highlight(page, button(page, t(locale, 'Criar o programa', 'Crear el programa')));
    },
    clip: async (page, { locale }) => {
      const target = button(page, t(locale, 'Criar o programa', 'Crear el programa'));
      const box = await target.boundingBox();
      return { x: Math.max(0, box.x - 700), y: Math.max(0, box.y - 260), width: Math.min(1366, 700 + box.width + 60), height: 340 };
    },
  },
  {
    id: 'creaty-comecar-criar-no-ar',
    path: '/creators',
    out: `${CREATE}/programa-no-ar`,
    prepare: async (page, { locale }) => {
      await withoutProgram(page);
      await screen(page, locale, { path: '/creators/new' });
      // Criado, a API passa a responder com o programa
      await page.unroute('**/apiBase/creaty/onboarding');
      await button(page, t(locale, 'Criar o programa', 'Crear el programa')).click();
      await page.waitForTimeout(1500);
      await screen(page, locale, { reload: false });
    },
  },
  {
    id: 'creaty-comecar-criar-primeiros-passos',
    path: '/creators',
    out: `${CREATE}/primeiros-passos`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async (page, { locale }) => clipOf(page, cardWithText(page, t(locale, 'Primeiros passos', 'Primeros pasos'))),
  },

  // ---------- Divulgar o programa ----------
  {
    id: 'creaty-comecar-divulgar-tela',
    path: '/creators/share',
    out: `${SHARE}/tela-divulgar-programa`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await highlight(page, button(page, t(locale, 'Copiar link', 'Copiar enlace')), { step: 1 });
    },
  },
  {
    id: 'creaty-comecar-divulgar-onde',
    path: '/creators/share',
    viewport: TALL,
    out: `${SHARE}/onde-divulgar`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await card(page, WHERE(locale)).scrollIntoViewIfNeeded();
      await highlight(page, channel(page, locale, 'Instagram'), { step: 2 });
    },
    clip: async (page, { locale }) => clipOf(page, card(page, WHERE(locale))),
  },
  {
    id: 'creaty-comecar-divulgar-canal',
    path: '/creators/share',
    viewport: TALL,
    out: `${SHARE}/link-e-mensagem-do-instagram`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await channel(page, locale, 'Instagram').click();
      await dialog(page).waitFor();
      await page.waitForTimeout(800);
    },
    clip: async (page) => dialogClip(page),
  },
  {
    id: 'creaty-comecar-divulgar-site',
    path: '/creators/share',
    viewport: { width: 1366, height: 1400 },
    out: `${SHARE}/banner-e-botao-para-o-site`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await channel(page, locale, STORE_SITE(locale)).click();
      await dialog(page).waitFor();
      await page.waitForTimeout(800);
    },
    clip: async (page) => dialogClip(page),
  },
  {
    id: 'creaty-comecar-divulgar-links',
    path: '/creators/share',
    viewport: TALL,
    out: `${SHARE}/links-com-origem`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      const section = page.locator('section').filter({ has: page.getByRole('heading', { name: t(locale, 'Links com origem', 'Enlaces con origen'), exact: true }) }).last();
      // Rola antes de destacar: a moldura fica fixa na tela
      await section.scrollIntoViewIfNeeded();
      await highlight(page, page.getByRole('button', { name: t(locale, 'Criar link', 'Crear enlace'), exact: true }).first(), { step: 1 });
    },
    clip: async (page, { locale }) => {
      const section = page.locator('section').filter({ has: page.getByRole('heading', { name: t(locale, 'Links com origem', 'Enlaces con origen'), exact: true }) }).last();
      return clipOf(page, section);
    },
  },
  {
    id: 'creaty-comecar-divulgar-criar-link',
    path: '/creators/share',
    viewport: TALL,
    out: `${SHARE}/criar-link-com-origem`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      const section = page.locator('section').filter({ has: page.getByRole('heading', { name: t(locale, 'Links com origem', 'Enlaces con origen'), exact: true }) }).last();
      await section.locator('button').filter({ hasText: t(locale, 'Criar link', 'Crear enlace') }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(500);
      await dialog(page).locator('input').last().fill(t(locale, 'Live de novembro', 'Live de noviembre'));
      await page.waitForTimeout(400);
    },
    clip: async (page) => dialogClip(page),
  },
  {
    id: 'creaty-comecar-divulgar-indicacao',
    path: '/creators/share',
    viewport: TALL,
    out: `${SHARE}/creators-indicam-creators`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async (page, { locale }) => clipOf(page, cardWithText(page, t(locale, 'Creators indicam creators', 'Creadoras recomiendan creadoras'))),
  },

  // ---------- App da creator ----------
  {
    id: 'creaty-comecar-app-espaco',
    path: '/creators/share',
    out: `${APP}/como-a-creator-ve-o-espaco`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async (page, { locale }) => clipOf(page, page.locator('aside').filter({ hasText: t(locale, 'Como a creator vê', 'Cómo lo ve la creadora') }).first()),
  },
  {
    id: 'creaty-comecar-app-cadastro',
    path: '/creators/settings',
    out: `${APP}/como-a-creator-ve-o-cadastro`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async (page, { locale }) => clipOf(page, page.getByRole('complementary', { name: t(locale, 'Prévia do cadastro', 'Vista previa del registro') }).first()),
  },

  // ---------- Configurações ----------
  {
    id: 'creaty-comecar-config-espaco',
    path: '/creators/settings',
    out: `${SETTINGS}/aba-espaco-e-cadastro`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await highlight(page, page.getByRole('tab', { name: t(locale, 'Espaço e cadastro', 'Espacio y registro') }), { step: 1 });
    },
  },
  {
    id: 'creaty-comecar-config-espaco-loja',
    path: '/creators/settings',
    out: `${SETTINGS}/espaco-da-loja`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await group(page, t(locale, 'O espaço da loja', 'El espacio de la tienda')).scrollIntoViewIfNeeded();
      await highlight(page, button(page, t(locale, 'Editar na Marca', 'Editar en Marca')));
    },
    clip: async (page, { locale }) => clipOf(page, group(page, t(locale, 'O espaço da loja', 'El espacio de la tienda'))),
  },
  {
    id: 'creaty-comecar-config-pedido',
    path: '/creators/settings',
    viewport: TALL,
    out: `${SETTINGS}/pedido-para-entrar`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async (page, { locale }) => clipOf(page, group(page, t(locale, 'O pedido para entrar', 'La solicitud para entrar'))),
  },
  {
    id: 'creaty-comecar-config-fechar-pedidos',
    path: '/creators/settings',
    out: `${SETTINGS}/fechar-pedidos-de-novas-creators`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await page.getByRole('switch', { name: t(locale, 'Pedidos de novas creators', 'Solicitudes de nuevas creadoras') }).first().click();
      await dialog(page).waitFor();
      await page.waitForTimeout(500);
    },
    clip: async (page) => dialogClip(page),
  },
  {
    id: 'creaty-comecar-config-regras',
    path: '/creators/settings/rules',
    out: `${SETTINGS}/aba-regras`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await highlight(page, page.getByRole('tab', { name: t(locale, 'Regras', 'Reglas') }), { step: 1 });
    },
  },
  {
    id: 'creaty-comecar-config-alterar',
    path: '/creators/settings/rules',
    viewport: TALL,
    out: `${SETTINGS}/alterar-o-prazo-do-link`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      const sale = group(page, t(locale, 'De quem é a venda', 'De quién es la venta'));
      await sale.getByRole('button', { name: new RegExp(`^${t(locale, 'Alterar prazo do link', 'Cambiar plazo del enlace')}`, 'i') }).click();
      await page.waitForTimeout(600);
    },
    clip: async (page, { locale }) => clipOf(page, group(page, t(locale, 'De quem é a venda', 'De quién es la venta'))),
  },
  {
    id: 'creaty-comecar-config-caminho',
    path: '/creators/settings/rules',
    viewport: TALL,
    out: `${SETTINGS}/caminho-de-uma-venda`,
    prepare: async (page, { locale }) => screen(page, locale),
    clip: async (page, { locale }) => clipOf(page, cardWithText(page, t(locale, 'O caminho de uma venda', 'El camino de una venta'))),
  },
  {
    id: 'creaty-comecar-config-pagamentos',
    path: '/creators/settings/payouts',
    out: `${SETTINGS}/aba-pagamentos`,
    prepare: async (page, { locale }) => {
      await screen(page, locale);
      await highlight(page, page.getByRole('tab', { name: t(locale, 'Pagamentos', 'Pagos') }), { step: 1 });
    },
  },
];
