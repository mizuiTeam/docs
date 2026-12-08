// Prints da área: primeiros passos (onboarding, Início, menu, busca, notificações) e planos.
// A conta padrão é a da Loja Florescer, que já paga o plano. Os prints da conta nova (onboarding)
// e do teste grátis trocam, só na própria página, as respostas do /user/me, do /onboarding e do
// /home/results (`reopen`).
import { highlight, t } from '../helpers.mjs';
import { userMe } from '../mock/session.mjs';
import { DEMO } from '../mock/data.mjs';
import { onboardingData } from '../mock/routes/primeiros-passos.mjs';
import fs from 'node:fs';
import path from 'node:path';

const MENU = 'nav';
const DAY = 24 * 3600_000;

/** "Y-m-d H:i:s" no horário de Brasília, como a API manda o vencimento do plano */
const brazilDate = (ms) => new Date(ms - 3 * 3600_000).toISOString().slice(0, 19).replace('T', ' ');

/** A dona da Loja Florescer no teste grátis: começou há `elapsed` dias e faltam `left` */
function trialUser(locale, { elapsed = 3, left = 2, onboarding } = {}) {
  const user = userMe(locale);
  const now = Date.now();
  return {
    ...user,
    plan: {
      ...user.plan,
      status: 'trial',
      next_billing_at: brazilDate(now + left * DAY - 60_000),
      onboarding_at: new Date(now - elapsed * DAY).toISOString(),
      has_card: false,
      trial: { started_at: new Date(now - elapsed * DAY).toISOString(), days: 5 },
    },
    onboarding: onboarding ?? user.onboarding,
  };
}

/** A conta recém-criada, antes de montar o painel */
function newUser(locale) {
  const user = userMe(locale);
  return { ...user, onboarding: { required: true, status: 'pending', step: 'business', products: null } };
}

const pair = (current, previous) => ({ current, previous });

/** O Início no teste grátis: o que o Cashing já trouxe em 3 dias */
function trialResults() {
  const now = Date.now();
  return {
    pending: false,
    mode: 'trial',
    from: new Date(now - 3 * DAY).toISOString().slice(0, 10),
    to: new Date(now).toISOString().slice(0, 10),
    days: 3,
    trial: { started_at: new Date(now - 3 * DAY).toISOString(), ends_at: new Date(now + 2 * DAY).toISOString(), days: 3 },
    tools: [{ front: 'conversion', feature: 'coupons' }, { front: 'after_sales', feature: 'automations' }],
    revenue: pair(4870.9, 0),
    orders: pair(27, 0),
    store_revenue: pair(18420.6, 0),
    revenue_share: pair(26.4, 0),
    store: { revenue: pair(18420.6, 0), orders: pair(112, 0), ticket: pair(164.47, 0), ticket_cashing: { with: 180.4, without: 158.9 } },
  };
}

/** Os logos das plataformas, da própria central de ajuda (o print não depende de rede) */
const LOGOS = path.resolve(import.meta.dirname, '../../../content/images/logos/plataformas');
const MIME = { jpeg: 'image/jpeg', jpg: 'image/jpeg', png: 'image/png' };
const logo = (file) => `data:${MIME[file.split('.').pop()]};base64,${fs.readFileSync(path.join(LOGOS, file)).toString('base64')}`;

/** As plataformas da tela "Conecte a sua loja" */
const PLATFORMS = [['nuvemshop', 'nuvemshop.jpeg'], ['tray', 'tray.jpg'], ['bagy', 'bagy.jpeg'], ['yampi', 'yampi.png'], ['shopify', 'shopify.png'], ['wbuy', 'wbuy.jpeg']].map(([name, file], index) => ({
  id: 101 + index,
  name,
  image: logo(file),
  category: { id: 1, name: 'E-commerce', slug: 'ecommerce', color: '#7C3AED', allows_multiple: false },
  coming_soon: false,
  active: false,
  integrations: [],
}));

/**
 * Responde, só nesta página, os caminhos dados (padrão → corpo do `data`) e abre `path` de novo:
 * a sessão e o onboarding são lidos ao carregar o painel.
 */
async function reopen(page, path, overrides) {
  for (const [pattern, body] of Object.entries(overrides)) {
    await page.route(new RegExp(`/apiBase${pattern}(\\?.*)?$`), (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ meta: { timestamp: new Date().toISOString() }, data: body }),
    }));
  }
  await page.goto(new URL(path, page.url()).href);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], .animate-pulse'), null, { timeout: 8000 }).catch(() => {});
}

/** O menu inteiro (a coluna dos produtos e, aberta, a dos itens) */
async function menuArea(page) {
  const box = await page.locator(MENU).first().boundingBox();
  return { x: 0, y: 0, width: Math.ceil(box.x + box.width) + 8, height: page.viewportSize().height };
}

/** Abre um produto do menu pela coluna da esquerda */
async function openSection(page, label) {
  await page.locator(`${MENU} button`).filter({ hasText: label }).first().click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(600);
}

/** O botão de uma escolha pelo nome (os textos mudam com o idioma) */
const button = (page, name) => page.getByRole('button', { name }).first();

// O fluxo de assinatura é documentado como o real. A loja fictícia assina só a Conversão (o painel
// guarda no navegador o estado dos produtos), para o checkout mostrar a diferença paga hoje.
// Os avisos de Prévia e de alterações não salvas não entram nos prints, o nome antigo que ainda
// aparece no texto da tela vira Mizui e o Pix copia e cola é um código fictício.
const CHECKOUT_MODULES = 'video';
const DEMO_ID = DEMO.ownerId;
const PIX_CODE = '00020126580014br.gov.bcb.pix0136e3f1c2a4-7b9d-4c1e-9a6f-2d8b5e0c71a35204000053039865802BR5915LOJA DEMO MIZUI6009SAO PAULO62070503***63041D3F';

async function ownOnlyConversion(page) {
  await page.evaluate((key) => {
    const available = { state: 'available', renews_at: null, trial_ends_at: null, can_trial: false };
    localStorage.setItem(key, JSON.stringify({ crm: available, creators: available, video: available }));
  }, `cashing:plan-modules:${DEMO_ID}:${DEMO_ID}`);
  await page.reload();
  await page.locator('form button[type="submit"]').first().waitFor();
}

async function hidePreview(page, locale) {
  await page.addStyleTag({ content: '[data-print-hidden] { display: none !important; }' });
  await page.evaluate(({ callouts, notes, badges, pix }) => {
    const ownText = (element) =>
      [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.nodeValue).join('').trim();
    for (const element of document.querySelectorAll('main *')) {
      const text = ownText(element);
      if (!text) continue;
      if (callouts.some((needle) => text.includes(needle))) {
        (element.closest('[class*="rounded"]') ?? element).setAttribute('data-print-hidden', '');
      } else if (notes.some((needle) => text.includes(needle))) {
        element.setAttribute('data-print-hidden', '');
      } else if (badges.includes(text)) {
        (element.closest('[class*="rounded-full"]') ?? element).setAttribute('data-print-hidden', '');
      }
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.includes('pix0136')) node.nodeValue = pix;
      else if (node.nodeValue.includes('Cashing')) node.nodeValue = node.nodeValue.replaceAll('Cashing', 'Mizui');
    }
    for (const input of document.querySelectorAll('input, textarea')) {
      if (input.value.includes('pix0136')) input.value = pix;
    }
  }, {
    callouts: t(locale, ['ainda está chegando'], ['todavía está llegando']),
    notes: t(locale, ['Na Prévia nenhum Pix', 'Alterações não salvas'], ['En la Vista previa', 'Cambios sin guardar']),
    badges: t(locale, ['Prévia'], ['Vista previa']),
    pix: PIX_CODE,
  });
}

// Recorte da área de conteúdo, à direita do menu, até o fim do elemento indicado
async function contentUntil(page, locator) {
  const menu = await page.locator(MENU).first().boundingBox();
  const box = await locator.boundingBox();
  const x = menu.x + menu.width;
  return { x, y: 0, width: page.viewportSize().width - x, height: box.y + box.height + 84 };
}


const sectionShot = (id, out, pt, es) => ({
  id,
  path: '/',
  out: `cashing/painel/${out}`,
  prepare: async (page, { locale }) => {
    await openSection(page, t(locale, pt, es));
    await page.mouse.move(900, 400);
  },
  clip: menuArea,
});

export const shots = [
  // O Início de quem já usa (tela inteira: onde a pessoa está)
  { id: 'inicio-tela', path: '/', out: 'cashing/painel/inicio' },
  {
    id: 'inicio-menu',
    path: '/',
    out: 'cashing/painel/menu',
    prepare: async (page) => highlight(page, page.locator(`${MENU} ul`).first(), { padding: 4 }),
    clip: menuArea,
  },
  sectionShot('inicio-menu-conversao', 'menu-conversao', 'Conversão', 'Conversión'),
  sectionShot('inicio-menu-pos-venda', 'menu-pos-venda', 'Pós-venda', 'Postventa'),
  sectionShot('inicio-menu-metricas', 'menu-metricas', 'Métricas', 'Métricas'),
  {
    id: 'inicio-busca',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/busca-geral',
    prepare: async (page) => {
      await page.keyboard.press('Control+k');
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(500);
    },
    clip: async (page) => {
      const box = await page.getByRole('dialog').first().boundingBox();
      return { x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 24), width: box.width + 48, height: Math.min(page.viewportSize().height - box.y + 24, box.height + 48) };
    },
  },
  {
    id: 'inicio-notificacoes',
    path: '/notifications',
    out: 'cashing/primeiros-passos/como-comecar/notificacoes',
    prepare: async (page, { locale }) => {
      await page.locator(`${MENU} a[href="/notifications"]`).first().waitFor();
      await highlight(page, page.locator(`${MENU} a[href="/notifications"]`).first(), { padding: 2 });
      void locale;
    },
  },
  {
    id: 'inicio-conta',
    path: '/plans/usage',
    out: 'cashing/primeiros-passos/como-comecar/menu-da-conta',
    prepare: async (page) => {
      await page.mouse.move(900, 400);
      await highlight(page, page.locator(`${MENU} a[href="/profile"].rounded-full`).first(), { padding: 2 });
    },
    clip: menuArea,
  },

  // A tela de entrada, sem sessão
  {
    id: 'inicio-login',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/entrar-no-painel',
    prepare: async (page, { locale }) => {
      await page.context().clearCookies();
      await page.goto(new URL('/login', page.url()).href);
      await page.waitForLoadState('networkidle').catch(() => {});
      // Sem sessão, o idioma da tela vem da escolha PT/ES no topo
      if (locale === 'es') {
        await page.locator('button[aria-pressed]').filter({ hasText: /^\s*ES\s*$/ }).first().click();
        await page.waitForTimeout(500);
      }
      const email = page.locator('input[type="email"], input[name="email"]').first();
      await email.fill('ana@lojaflorescer.com.br');
      await page.mouse.move(10, 10);
      await highlight(page, email.locator('..'), { step: 1, padding: 4 });
      await highlight(page, button(page, /^Continuar$/), { step: 2, padding: 4 });
    },
  },

  // A conta nova: "Vamos começar"
  {
    id: 'onboarding-negocio',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/como-e-o-seu-negocio',
    prepare: async (page, { locale }) => {
      await reopen(page, '/onboarding', {
        '/user/me': newUser(locale),
        '/onboarding': onboardingData({ status: 'pending', step: 'business', business: null, connected: false }),
      });
      await page.getByRole('radio').first().click();
      await highlight(page, page.getByRole('radio').first(), { step: 1, padding: 4 });
      await highlight(page, button(page, t(locale, 'Continuar', 'Continuar')), { step: 2, padding: 4 });
    },
  },
  {
    id: 'onboarding-loja',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/conecte-a-sua-loja',
    viewport: { width: 1366, height: 1060 },
    prepare: async (page, { locale }) => {
      await reopen(page, '/onboarding/store', {
        '/user/me': newUser(locale),
        '/onboarding': onboardingData({ status: 'pending', step: 'store', connected: false }),
        '/integrations/v2': { partners: PLATFORMS },
      });
      await highlight(page, button(page, /Nuvemshop/), { step: 1, padding: 4 });
      await highlight(page, button(page, t(locale, 'Conectar depois', 'Conectar después')), { step: 2, padding: 4 });
    },
  },
  {
    id: 'onboarding-necessidades',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/o-que-voce-quer-resolver',
    fullPage: true,
    prepare: async (page, { locale }) => {
      await reopen(page, '/onboarding/needs', {
        '/user/me': newUser(locale),
        '/onboarding': onboardingData({ status: 'pending', step: 'needs', connected: true }),
      });
      for (const name of [
        t(locale, 'Mostrar avaliações dos clientes', 'Mostrar reseñas de clientes'),
        t(locale, 'Cupons e frete grátis', 'Cupones y envío gratis'),
        t(locale, 'Recuperar carrinho abandonado', 'carritos abandonados'),
      ]) {
        await page.getByRole('checkbox').filter({ hasText: name }).first().click();
      }
      await page.waitForTimeout(300);
      await page.mouse.move(10, 10);
      const submit = button(page, t(locale, 'Montar meu Cashing', 'Armar mi Cashing'));
      await highlight(page, submit, { padding: 4 });
    },
  },
  {
    id: 'onboarding-pronto',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/cashing-pronto',
    prepare: async (page, { locale }) => {
      await reopen(page, '/onboarding/done', {
        '/user/me': trialUser(locale, { elapsed: 0, left: 5 }),
        '/onboarding': onboardingData({ status: 'completed', step: 'done', done: 0 }),
      });
      await highlight(page, page.getByRole('link', { name: t(locale, 'Ver o meu passo a passo', 'Ver mi paso a paso') }).first(), { padding: 4 });
    },
  },

  // O Início no teste grátis: o passo a passo e o aviso do teste
  {
    id: 'inicio-passo-a-passo',
    path: '/',
    out: 'cashing/primeiros-passos/como-comecar/seu-passo-a-passo',
    viewport: { width: 1366, height: 1000 },
    prepare: async (page, { locale }) => {
      await reopen(page, '/', {
        '/user/me': trialUser(locale, { elapsed: 1, left: 4 }),
        '/onboarding': onboardingData({ status: 'completed', step: 'done', done: 1 }),
        '/home/results': trialResults(),
      });
      const start = page.getByRole('link', { name: t(locale, 'Começar', 'Empezar') }).or(button(page, t(locale, 'Começar', 'Empezar'))).first();
      await highlight(page, start, { padding: 4 });
    },
    clip: async (page, { locale }) => {
      const heading = await page.getByRole('heading', { name: t(locale, 'Seu passo a passo', 'Tu paso a paso') }).first().boundingBox();
      const y = Math.max(0, heading.y - 34);
      return { x: heading.x - 48, y, width: 866, height: page.viewportSize().height - y };
    },
  },
  {
    id: 'planos-aviso-teste',
    path: '/',
    out: 'cashing/planos-e-cobranca/aviso-do-teste-gratis',
    prepare: async (page, { locale }) => {
      await reopen(page, '/', {
        '/user/me': trialUser(locale, { elapsed: 3, left: 2 }),
        '/onboarding': onboardingData({ status: 'completed', step: 'done', done: 3 }),
        '/home/results': trialResults(),
      });
      await highlight(page, button(page, t(locale, 'Assinar agora', 'Suscribirme ahora')), { padding: 3 });
    },
    clip: async (page) => ({ x: 0, y: 0, width: page.viewportSize().width, height: 360 }),
  },

  // Tela de planos: os 4 produtos na ordem da jornada e a jornada completa. O aviso de Prévia (beta da
  // assinatura por produto) e o subtítulo da tela, que ainda cita o nome antigo do painel, não entram no print
  {
    id: 'planos-catalogo',
    path: '/plans',
    out: 'cashing/planos-e-cobranca/planos-por-produto',
    viewport: { width: 1366, height: 1050 },
    prepare: async (page, { locale }) => {
      await page.getByText(t(locale, 'A assinatura por produto ainda está chegando', 'La suscripción por producto')).first()
        .evaluate((element) => { element.closest('[class*="rounded"]').style.display = 'none'; });
      await page.waitForTimeout(300);
    },
    clip: async (page, { locale }) => {
      const coverage = await page.getByText(t(locale, /^Você cobre/, /^Cubres/)).first().boundingBox();
      const faq = await page.getByRole('heading', { name: t(locale, 'Perguntas frequentes', 'Preguntas frecuentes') }).first().boundingBox();
      const menu = await page.locator(MENU).first().boundingBox();
      const x = menu.x + menu.width;
      const y = Math.max(0, coverage.y - 20);
      return { x, y, width: page.viewportSize().width - x, height: faq.y - 16 - y };
    },
  },
  {
    id: 'planos-produto',
    path: '/plans',
    out: 'cashing/planos-e-cobranca/detalhe-do-produto',
    prepare: async (page, { locale }) => {
      await page.locator('button').filter({ hasText: t(locale, 'Transforme visitas em pedidos', 'Convierte visitas en pedidos') }).first().click();
      await page.getByRole('dialog').first().waitFor();
      await page.waitForTimeout(500);
    },
    clip: async (page) => {
      const box = await page.getByRole('dialog').first().boundingBox();
      return { x: box.x - 24, y: Math.max(0, box.y - 24), width: box.width + 48, height: box.height + 48 };
    },
  },

  {
    id: 'planos-produto-novo',
    path: '/plans',
    out: 'cashing/planos-e-cobranca/produto-para-adicionar',
    prepare: async (page, { locale }) => {
      await hidePreview(page, locale);
      await page.locator('button').filter({ hasText: t(locale, 'Do play direto para o carrinho', 'Del play directo al carrito') }).first().click();
      const dialog = page.getByRole('dialog').first();
      await dialog.waitFor();
      await page.waitForTimeout(500);
      await highlight(page, dialog.getByRole('button', { name: t(locale, 'Falar com o comercial', 'Hablar con ventas') }), { padding: 3 });
    },
    clip: async (page) => {
      const box = await page.getByRole('dialog').first().boundingBox();
      return { x: box.x - 24, y: Math.max(0, box.y - 24), width: box.width + 48, height: box.height + 48 };
    },
  },
  {
    id: 'planos-assinar',
    path: `/plans/checkout?modules=${CHECKOUT_MODULES}`,
    out: 'cashing/planos-e-cobranca/assinar-produtos',
    viewport: { width: 1366, height: 1500 },
    prepare: async (page, { locale }) => {
      await ownOnlyConversion(page);
      await hidePreview(page, locale);
      await page.getByText('Pix', { exact: true }).first().click();
      await page.waitForTimeout(400);
      await highlight(page, page.getByText(t(locale, 'Produtos', 'Productos'), { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), { step: 1, padding: 6 });
      await highlight(page, page.getByText(t(locale, 'Pagamento', 'Pago'), { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), { step: 2, padding: 6 });
      await highlight(page, page.locator('form button[type="submit"]').first(), { step: 3, padding: 4 });
    },
    clip: async (page, { locale }) => {
      const title = await page.getByRole('heading', { name: t(locale, 'Assinar', 'Suscribirse') }).first().boundingBox();
      const submit = await page.locator('form button[type="submit"]').first().boundingBox();
      const menu = await page.locator(MENU).first().boundingBox();
      const x = menu.x + menu.width;
      const y = Math.max(0, title.y - 24);
      return { x, y, width: page.viewportSize().width - x, height: submit.y + submit.height + 32 - y };
    },
  },
  {
    id: 'planos-pix',
    path: `/plans/checkout?modules=${CHECKOUT_MODULES}`,
    out: 'cashing/planos-e-cobranca/pagar-com-pix',
    viewport: { width: 1366, height: 1100 },
    prepare: async (page, { locale }) => {
      await ownOnlyConversion(page);
      await hidePreview(page, locale);
      await page.getByText('Pix', { exact: true }).first().click();
      await page.locator('form button[type="submit"]').first().click();
      await page.getByText(t(locale, 'Pague com Pix para concluir', 'Paga con Pix para terminar')).first().waitFor();
      await hidePreview(page, locale);
      await page.waitForTimeout(500);
    },
    clip: (page, { locale }) => contentUntil(page, button(page, t(locale, 'Trocar forma de pagamento', /forma de pago|método de pago/))),
  },
  {
    id: 'planos-concluido',
    path: `/plans/checkout?modules=${CHECKOUT_MODULES}`,
    out: 'cashing/planos-e-cobranca/assinatura-concluida',
    viewport: { width: 1366, height: 900 },
    prepare: async (page, { locale }) => {
      await ownOnlyConversion(page);
      await hidePreview(page, locale);
      await page.getByText('Pix', { exact: true }).first().click();
      await page.locator('form button[type="submit"]').first().click();
      await button(page, t(locale, 'Já paguei', 'Ya pagué')).click();
      await page.getByRole('button', { name: t(locale, 'Começar a usar', 'Empezar a usar') }).or(page.getByRole('link', { name: t(locale, 'Começar a usar', 'Empezar a usar') })).first().waitFor();
      await page.waitForTimeout(800);
    },
    clip: (page, { locale }) => contentUntil(page, page.getByText(t(locale, 'Ver meus planos', /Ver mis planes/)).first()),
  },

  // Conta pessoal › Pagamentos e Planos
  {
    id: 'planos-limites',
    path: '/plans/usage',
    out: 'cashing/planos-e-cobranca/limites-de-uso',
    prepare: async (page) => highlight(page, page.locator(`${MENU} a[href="/plans/usage"]`).first(), { padding: 2 }),
  },
  {
    id: 'planos-cobrancas',
    path: '/invoices',
    out: 'cashing/planos-e-cobranca/cobrancas',
    prepare: async (page, { locale }) => {
      await highlight(page, page.locator(`${MENU} a[href="/invoices"]`).first(), { padding: 2, step: 1 });
      await highlight(page, button(page, t(locale, 'Baixar', 'Descargar')), { padding: 3, step: 2 });
    },
  },
];


