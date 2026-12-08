// Prints da loja: provador virtual (página provador-virtual). A cliente toca em "Experimente em
// você" na página do produto, envia uma foto, libera o provador com os dados dela, espera a IA e
// vê o vestido nela, com o antes e depois, antes de adicionar ao carrinho.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { areaOf, highlight, productUrl, settle, t } from '../helpers.mjs';
import { completedGeneration, personSvg, svgDataUri } from '../mock/virtual_try_on.mjs';

const PAGE = 'provador-virtual';
const PHOTO_FILE = path.resolve(import.meta.dirname, '../../../.prints/provador-foto-cliente.png');

// Personalizar: o dourado padrão, o botão em pílula com o ícone
const MODULES = {
  virtual_try_on: {
    button_text: '',
    button_icon: true,
    primary_color: '#dbc392',
    secondary_color: '',
    text_color: '',
    button_width: 'auto',
    button_radius: '9999px',
    term: '',
    privacy_url: 'https://lojaflorescer.com.br/privacidade',
    image: '',
  },
};

// Quem já liberou o provador e já tem uma foto salva abre direto na foto dela
const RETURNING = { local: { '@cashing:vto:session_id': 'sessao-flr-1', '@cashing:vto:lead_done': '1' } };

const CTA = (locale) => t(locale, 'Experimente em você', 'Pruébalo en ti');
const PDP = ({ locale }) => productUrl(5001, locale);

/** A capa da intro (CDN) vira a ilustração da cliente com o vestido */
async function drawCovers(page) {
  await page.route('https://static.cashing.com.br/assets/virtual_try_on/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/svg+xml', body: personSvg('after') }),
  );
}

/** A janela do provador (sem o fundo escurecido), com o "feito com ♥ pela Mizui" logo abaixo */
async function modalArea(page) {
  const box = await page.getByRole('dialog').first().evaluate((dialog) => {
    const limit = window.innerWidth * 0.95;
    let best = null;
    for (const node of dialog.querySelectorAll('*')) {
      const rect = node.getBoundingClientRect();
      if (rect.width < limit && rect.height > 300 && (!best || rect.width * rect.height > best.width * best.height)) best = rect.toJSON();
    }
    return best;
  });
  const viewport = page.viewportSize();
  const x = Math.max(0, box.x - 16);
  const y = Math.max(0, box.y - 16);
  return { x, y, width: Math.min(viewport.width - x, box.width + 32), height: Math.min(viewport.height - y, box.height + 56) };
}

async function openTryOn(page, locale) {
  await drawCovers(page);
  await page.getByRole('button', { name: CTA(locale) }).click();
  await settle(page, 600);
}

async function photoFile() {
  if (!fs.existsSync(PHOTO_FILE)) {
    fs.mkdirSync(path.dirname(PHOTO_FILE), { recursive: true });
    await sharp(Buffer.from(personSvg('before'))).png().toFile(PHOTO_FILE);
  }
  return PHOTO_FILE;
}

async function uploadPhoto(page, locale) {
  await page.getByRole('button', { name: t(locale, 'Começar', 'Comenzar') }).click();
  await settle(page, 400);
  await page.locator('input[type="file"]').first().setInputFiles(await photoFile());
  await settle(page, 600);
}

const START = (locale) => t(locale, 'Começar', 'Comenzar');
const CONTINUE = 'Continuar';

export const shots = [
  {
    id: `${PAGE}-botao-na-pagina-do-produto`,
    page: PAGE,
    out: 'botao-na-pagina-do-produto',
    url: PDP,
    modules: MODULES,
    waitFor: ({ locale }) => `text=${CTA(locale)}`,
    prepare: async (page, { locale }) => {
      await highlight(page, page.getByRole('button', { name: CTA(locale) }), { step: 1 });
    },
    clip: (page) => areaOf(page, ['.pdp-info .breadcrumb', '#product_form'], 24),
  },
  {
    id: `${PAGE}-apresentacao`,
    page: PAGE,
    out: 'apresentacao',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await highlight(page, page.getByRole('button', { name: START(locale) }), { step: 1 });
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-enviar-foto`,
    page: PAGE,
    out: 'enviar-foto',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await page.getByRole('button', { name: START(locale) }).click();
      await settle(page, 500);
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-foto-escolhida`,
    page: PAGE,
    out: 'foto-escolhida',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await uploadPhoto(page, locale);
      await highlight(page, page.getByRole('button', { name: CONTINUE, exact: true }).last(), { step: 1 });
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-liberar-provador`,
    page: PAGE,
    out: 'liberar-provador',
    url: PDP,
    modules: MODULES,
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await uploadPhoto(page, locale);
      await page.getByRole('button', { name: CONTINUE, exact: true }).last().click();
      await settle(page, 500);
      const form = page.getByRole('dialog').first();
      await form.getByPlaceholder(t(locale, 'Nome', 'Nombre')).fill('Mariana Costa');
      await form.locator('input[type="tel"], input[inputmode="tel"], input[inputmode="numeric"]').first().fill(locale === 'es' ? '1155550123' : '11900001234');
      await form.locator('input[type="checkbox"]').first().evaluate((input) => input.click());
      await settle(page, 200);
      await highlight(page, form.getByRole('button', { name: CONTINUE, exact: true }).last(), { step: 1 });
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-gerando-com-ia`,
    page: PAGE,
    out: 'gerando-com-ia',
    url: PDP,
    modules: MODULES,
    storage: RETURNING,
    api: {
      // A IA leva alguns segundos: o print sai no meio da espera
      'POST /api/virtual_try_on/product/:id/generate': async ({ body, locale }) => {
        await new Promise((resolve) => setTimeout(resolve, 15000));
        return completedGeneration(body, locale);
      },
    },
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await page.getByRole('button', { name: START(locale) }).click();
      await settle(page, 500);
      await page.getByRole('button', { name: CONTINUE, exact: true }).last().click();
      await page.waitForTimeout(2500);
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-resultado-com-ia`,
    page: PAGE,
    out: 'resultado-com-ia',
    url: PDP,
    modules: MODULES,
    storage: RETURNING,
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await page.getByRole('button', { name: START(locale) }).click();
      await settle(page, 500);
      await page.getByRole('button', { name: CONTINUE, exact: true }).last().click();
      await page.getByRole('button', { name: new RegExp(t(locale, 'Adicionar ao carrinho', 'Agregar al carrito')) }).first().waitFor();
      await settle(page, 800);
      await highlight(page, page.getByRole('button', { name: new RegExp(t(locale, 'Adicionar ao carrinho', 'Agregar al carrito')) }).first(), { step: 1 });
    },
    clip: modalArea,
  },
  {
    id: `${PAGE}-foto-precisa-de-ajuste`,
    page: PAGE,
    out: 'foto-precisa-de-ajuste',
    url: PDP,
    modules: MODULES,
    storage: RETURNING,
    api: {
      // A foto salva é um close do rosto: não serve para provar um vestido
      'POST /api/virtual_try_on/sessions/:id': () => ({
        id_session: 'sessao-flr-1',
        photos: [{ id_photo: 'foto-flr-rosto', image_url: svgDataUri(personSvg('before').replace('viewBox="0 0 600 800"', 'viewBox="180 40 240 320"')) }],
      }),
      'POST /api/virtual_try_on/product/:id/generate': ({ locale }) => ({
        id_generation: 9903,
        id_photo: 'foto-flr-1',
        id_product: 5001,
        status: 'rejected',
        cached: false,
        image: null,
        errors: [t(locale, 'A foto mostra só o rosto. Para o vestido, precisamos ver o corpo inteiro.', 'La foto muestra solo el rostro. Para el vestido, necesitamos ver el cuerpo entero.')],
        error_type: 'wrong_body_region',
        guidance: {
          detected_location: { key: 'face', label: t(locale, 'Rosto', 'Rostro'), instruction: t(locale, 'Foto do rosto, de perto.', 'Foto del rostro, de cerca.') },
          required_location: { key: 'full_body', label: t(locale, 'Corpo inteiro', 'Cuerpo entero'), instruction: t(locale, 'Fique de pé, de frente, com a cabeça e os pés dentro da foto.', 'Párate de frente, con la cabeza y los pies dentro de la foto.') },
        },
      }),
    },
    prepare: async (page, { locale }) => {
      await openTryOn(page, locale);
      await page.getByRole('button', { name: START(locale) }).click();
      await settle(page, 500);
      await page.getByRole('button', { name: CONTINUE, exact: true }).last().click();
      await settle(page, 1200);
    },
    clip: modalArea,
  },
];
