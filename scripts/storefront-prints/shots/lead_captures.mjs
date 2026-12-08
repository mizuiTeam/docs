// Prints da loja: captura de leads com cupom (popup com formulário e cupom revelado, aba lateral
// fixa e roleta de cupons).
import { areaOf, highlight, productUrl } from '../helpers.mjs';

const PAGE = 'captura-de-leads';

const modules = { lead_captures: { theme: 'light' } };

// As ilustrações do widget (static.cashing.com.br/assets/lead_captures), desenhadas aqui para o print
// não depender da rede: carta com presente, fundo do painel, mãozinha, ticket e etiquetas.
const svg = (body, w = 120, h = 120) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const ASSETS = {
  'gift_letter.png': svg('<rect x="14" y="34" width="92" height="64" rx="8" fill="#F3E3D8"/><path d="M14 40l46 32 46-32" fill="none" stroke="#8A5A44" stroke-width="4"/><rect x="44" y="14" width="32" height="30" rx="4" fill="#8A5A44"/><rect x="57" y="14" width="6" height="30" fill="#F3E3D8"/><circle cx="60" cy="14" r="7" fill="#C98F72"/>'),
  'popup_background.png': svg('<rect width="580" height="420" fill="#FFFDFA"/><circle cx="520" cy="40" r="90" fill="#F3E3D8" opacity=".6"/><circle cx="40" cy="400" r="70" fill="#EAD9E6" opacity=".5"/>', 580, 420),
  'pointer.png': svg('<path d="M44 20c0-5 8-5 8 0v34l4-2c0-5 8-5 8 0v4c0-5 8-5 8 0v4c0-5 8-5 8 0v26c0 14-10 24-24 24h-4c-10 0-16-6-22-14L22 76c-3-4 3-9 7-6l15 12V20z" fill="#fff" stroke="#2B2622" stroke-width="4" stroke-linejoin="round"/>'),
  'coupon_ticket.png': svg('<path d="M10 4h170a10 10 0 0 0 10 10v34a14 14 0 0 0 0 29v34a10 10 0 0 0-10 10H10a10 10 0 0 0-10-10V77a14 14 0 0 0 0-29V14A10 10 0 0 0 10 4z" fill="#000"/>', 190, 125),
  'percent_tag.png': svg('<circle cx="60" cy="60" r="50" fill="#8A5A44"/><text x="60" y="76" font-family="Arial" font-size="48" font-weight="700" text-anchor="middle" fill="#fff">%</text>'),
  'star.png': svg('<path d="M60 10l15 32 35 4-26 24 7 35-31-18-31 18 7-35L10 46l35-4z" fill="#F5B83D"/>'),
  'closed_gift.png': svg('<rect x="20" y="50" width="80" height="60" rx="6" fill="#8A5A44"/><rect x="14" y="36" width="92" height="18" rx="4" fill="#C98F72"/><rect x="56" y="36" width="8" height="74" fill="#F3E3D8"/>'),
  'opened_gift.png': svg('<rect x="20" y="56" width="80" height="54" rx="6" fill="#8A5A44"/><rect x="10" y="20" width="92" height="18" rx="4" fill="#C98F72" transform="rotate(-14 56 29)"/><rect x="56" y="56" width="8" height="54" fill="#F3E3D8"/>'),
  'gift_bag.png': svg('<path d="M24 40h72l-6 70H30z" fill="#8A5A44"/><path d="M44 40V30a16 16 0 0 1 32 0v10" fill="none" stroke="#2B2622" stroke-width="5"/>'),
  'megaphone.png': svg('<path d="M20 50h20l50-24v68L40 70H20z" fill="#C98F72"/>'),
  'love.png': svg('<path d="M60 100L18 58a24 24 0 0 1 42-30 24 24 0 0 1 42 30z" fill="#E36B8D"/>'),
};

/** Serve as ilustrações locais. Registrado antes de a captura abrir (ela espera 4 s) */
async function serveAssets(page) {
  await page.route('https://static.cashing.com.br/assets/lead_captures/**', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop();
    // O bilhete é usado como mask-image, que exige CORS
    return route.fulfill({ status: 200, contentType: 'image/svg+xml', headers: { 'Access-Control-Allow-Origin': '*' }, body: ASSETS[name] ?? svg('') });
  });
}

const nameInput = (page) => page.getByPlaceholder(/Digite seu nome|Escribe tu nombre/).first();
const emailInput = (page) => page.getByPlaceholder(/Digite seu e-mail|Escribe tu e-mail/).first();
const phoneInput = (page) => page.getByPlaceholder(/Digite seu telefone|Escribe tu teléfono/).first();

async function fillLead(page) {
  await nameInput(page).fill('Beatriz Lima');
  await emailInput(page).fill('beatriz.lima@exemplo.com');
  await phoneInput(page).pressSequentially('11900002468');
  // O envio só libera com o consentimento de marketing marcado
  await page.getByText(/Quero receber ofertas e comunicações|Quiero recibir ofertas y comunicaciones/).first().click();
}

/** Espera a contagem de 3 s do botão de envio terminar */
const waitCountdown = (page) => page.waitForTimeout(3600);

/** Espera o confete (3,5 s) acabar para não cobrir o cupom */
const waitConfetti = (page) => page.waitForTimeout(4000);

/** O cartão do popup de cadastro (com o X ao lado) */
const formCard = (page) => page.locator('.mi-rounded-\\[20px\\]').first().locator('xpath=..');
/** O cartão da roleta (com o X ao lado) */
const wheelCard = (page) => page.locator('.mi-wheel-panel').first().locator('xpath=..');
/** O painel da aba lateral */
const lateralPanel = (page) => page.locator('.mi-fixed.mi-right-0').first();

async function openPopup(page) {
  await serveAssets(page);
  await nameInput(page).waitFor({ timeout: 15000 });
  await page.waitForTimeout(600);
}

const submitButton = (page) => page.getByRole('button', { name: /Quero receber|Quiero recibir/ }).first();

export const shots = [
  {
    id: `${PAGE}-popup-formulario`,
    page: PAGE,
    out: 'popup-de-cadastro-com-cupom',
    url: '/',
    modules,
    lead: 'coupon_popup',
    prepare: openPopup,
    clip: (page) => areaOf(page, [formCard(page)], 24),
  },
  {
    id: `${PAGE}-popup-preenchido`,
    page: PAGE,
    out: 'popup-preenchido',
    url: '/',
    modules,
    lead: 'coupon_popup',
    prepare: async (page) => {
      await openPopup(page);
      await fillLead(page);
      await waitCountdown(page);
      await highlight(page, submitButton(page), { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, [formCard(page)], 24),
  },
  {
    id: `${PAGE}-popup-cupom-revelado`,
    page: PAGE,
    out: 'popup-cupom-revelado',
    url: '/',
    modules,
    lead: 'coupon_popup',
    prepare: async (page) => {
      await openPopup(page);
      await fillLead(page);
      await waitCountdown(page);
      await submitButton(page).click();
      await page.getByText('BEMVINDO10').first().waitFor();
      await waitConfetti(page);
      await highlight(page, page.getByRole('button', { name: /COPIAR CUPOM|COPIAR CUPÓN/ }).first(), { step: 1, padding: 4 });
    },
    clip: (page) => areaOf(page, [formCard(page)], 24),
  },
  {
    id: `${PAGE}-popup-regras`,
    page: PAGE,
    out: 'popup-regras-do-cupom',
    url: '/',
    modules,
    lead: 'coupon_popup',
    prepare: async (page) => {
      await openPopup(page);
      await fillLead(page);
      await waitCountdown(page);
      await submitButton(page).click();
      await page.getByText('BEMVINDO10').first().waitFor();
      await page.getByText(/Clique aqui para conferir as regras|Haz clic aquí para ver las reglas/).first().click();
      await page.waitForTimeout(900);
    },
    clip: (page) => areaOf(page, [formCard(page)], 24),
  },
  {
    id: `${PAGE}-aba-lateral-fechada`,
    page: PAGE,
    out: 'aba-lateral-recolhida',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    lead: 'fixed_lateral_coupon',
    prepare: async (page) => {
      await serveAssets(page);
      await lateralPanel(page).waitFor({ timeout: 15000 });
      await page.mouse.move(400, 400);
      await page.waitForTimeout(800);
      await highlight(page, lateralPanel(page).locator('> div').first(), { step: 1, padding: 2 });
    },
    clip: () => ({ x: 700, y: 110, width: 666, height: 620 }),
  },
  {
    id: `${PAGE}-aba-lateral-aberta`,
    page: PAGE,
    out: 'aba-lateral-aberta-com-formulario',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    lead: 'fixed_lateral_coupon',
    prepare: async (page) => {
      await serveAssets(page);
      await lateralPanel(page).waitFor({ timeout: 15000 });
      await lateralPanel(page).hover();
      await page.waitForTimeout(900);
      await fillLead(page);
      await waitCountdown(page);
    },
    // A aba tem altura fixa e o aviso de consentimento abaixo do botão transborda: o recorte para antes dele
    clip: async (page) => {
      const area = await areaOf(page, [lateralPanel(page)], 0);
      return { ...area, height: area.height - 20 };
    },
  },
  {
    id: `${PAGE}-aba-lateral-cupom`,
    page: PAGE,
    out: 'aba-lateral-cupom-revelado',
    url: ({ locale }) => productUrl(5001, locale),
    modules,
    lead: 'fixed_lateral_coupon',
    prepare: async (page) => {
      await serveAssets(page);
      await lateralPanel(page).waitFor({ timeout: 15000 });
      await lateralPanel(page).hover();
      await page.waitForTimeout(900);
      await fillLead(page);
      await waitCountdown(page);
      await submitButton(page).click();
      await page.getByText('BEMVINDO10').first().waitFor();
      await waitConfetti(page);
    },
    clip: (page) => areaOf(page, [lateralPanel(page)], 0),
  },
  {
    id: `${PAGE}-roleta`,
    page: PAGE,
    out: 'roleta-de-cupons',
    url: '/',
    modules,
    lead: 'coupons_roulette',
    prepare: async (page) => {
      await openPopup(page);
      await fillLead(page);
      await waitCountdown(page);
    },
    clip: (page) => areaOf(page, [wheelCard(page)], 24),
  },
  {
    id: `${PAGE}-roleta-premio`,
    page: PAGE,
    out: 'roleta-cupom-ganho',
    url: '/',
    modules,
    lead: 'coupons_roulette',
    leadCoupon: { id: 44, type: 'percentage', value: 15, code: 'GIRO15' },
    prepare: async (page) => {
      await openPopup(page);
      await fillLead(page);
      await waitCountdown(page);
      await page.getByRole('button', { name: /Revelar|Girar/ }).first().click();
      await page.getByText('GIRO15').first().waitFor({ timeout: 20000 });
      await waitConfetti(page);
    },
    clip: (page) => areaOf(page, [wheelCard(page)], 24),
  },
  {
    id: `${PAGE}-celular`,
    page: PAGE,
    out: 'popup-de-cadastro-no-celular',
    viewport: 'mobile',
    url: '/',
    modules,
    lead: 'coupon_popup',
    prepare: openPopup,
  },
];
