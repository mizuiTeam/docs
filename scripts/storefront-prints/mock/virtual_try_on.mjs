// Rotas da API que o provador virtual chama na loja: o produto do provador, os produtos para
// combinar, a sessão (com a foto da cliente), o envio da foto e a geração da imagem com IA.
// Formatos de features/virtual_try_on/core/types.ts e endpoints.ts. A "foto" é uma ilustração
// desenhada aqui: nenhum rosto ou corpo de pessoa real.
import { productById } from '../store/catalog.mjs';

const UPLOAD_URL = 'https://api.cashing.com.br/_print_upload/foto-cliente';

/**
 * A cliente ilustrada: de camiseta e jeans na foto que ela envia (`before`), com o vestido do
 * produto na imagem gerada (`after`), e com a bolsa no look combinado (`look`).
 */
export function personSvg(kind = 'before') {
  const outfit = {
    before:
      '<path d="M230 300c-40 10-62 40-66 90l-8 120h288l-8-120c-4-50-26-80-66-90l-30 30h-80z" fill="#F7F4EF"/><path d="M196 510h208l14 260h-96l-22-200-22 200h-96z" fill="#5B7FA6"/>',
    after:
      '<path d="M230 300c-40 10-62 40-66 90l-6 120c-10 90-40 200-50 260h384c-10-60-40-170-50-260l-6-120c-4-50-26-80-66-90l-30 30h-80z" fill="#F4C9C0"/><g fill="#E58FA0"><circle cx="230" cy="420" r="12"/><circle cx="330" cy="460" r="10"/><circle cx="270" cy="560" r="14"/><circle cx="370" cy="620" r="12"/><circle cx="210" cy="680" r="11"/><circle cx="320" cy="720" r="13"/><circle cx="390" cy="380" r="9"/></g><g fill="#8DB89A"><circle cx="250" cy="440" r="5"/><circle cx="290" cy="575" r="5"/><circle cx="345" cy="475" r="4"/></g>',
  }[kind === 'look' ? 'after' : kind];
  const bag = kind === 'look' ? '<path d="M420 470l40 0 20 120h-80z" fill="#D9B77E"/><path d="M425 470c0-40 30-40 30 0" fill="none" stroke="#B8935A" stroke-width="6"/>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE7DF"/><stop offset="1" stop-color="#E2D6CA"/></linearGradient></defs><rect width="600" height="800" fill="url(#bg)"/><rect x="0" y="640" width="600" height="160" fill="#D8CABC"/><path d="M220 150c0-60 40-100 80-100s80 40 80 100v120c0 20-160 20-160 0z" fill="#5A3E33"/><rect x="282" y="230" width="36" height="70" rx="14" fill="#E3B597"/><ellipse cx="300" cy="170" rx="62" ry="74" fill="#EAC0A2"/><path d="M238 150c10-60 114-70 124 0-30-30-94-30-124 0z" fill="#5A3E33"/><path d="M190 330c-30 40-40 140-34 230h26c0-80 10-150 30-190zM410 330c30 40 40 140 34 230h-26c0-80-10-150-30-190z" fill="#EAC0A2"/>${outfit}${bag}</svg>`;
}

export const svgDataUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const VARIANT_VALUES = { pt: ['P', 'M', 'G'], es: ['S', 'M', 'L'] };

/** O produto no formato do provador (`VtoProduct`), com o nome no idioma da loja */
function vtoProduct(id, tryOnId, category, locale) {
  const pt = productById(id, 'pt');
  const es = productById(id, 'es');
  const name = (locale === 'es' ? es : pt).name;
  return {
    id: tryOnId,
    name,
    id_product: id,
    gender: 'female',
    category,
    product: {
      id_product: id,
      name,
      handle: pt.slug,
      attributes: [{ pt: 'Tamanho', es: 'Talle' }],
      variants: pt.variants.map((variant, index) => ({
        id_variant: variant.id,
        price: pt.price.toFixed(2),
        promotional_price: null,
        stock: variant.stock,
        sku: variant.sku,
        image: pt.image,
        values: [{ pt: VARIANT_VALUES.pt[index] ?? variant.option0, es: VARIANT_VALUES.es[index] ?? es.variants[index]?.option0 }],
      })),
    },
    related: [],
  };
}

const PRODUCT = (locale) => vtoProduct(5001, 801, 'dresses', locale);
const RELATED = (locale) => [vtoProduct(5012, 812, 'bags', locale), vtoProduct(5007, 807, 'tops', locale)];

export const PHOTO = { id_photo: 'foto-flr-1', image_url: svgDataUri(personSvg('before')) };

/** A geração pronta: a cliente com o vestido */
export function completedGeneration(body, locale = 'pt') {
  const look = Number(body?.id_variant) >= 50120;
  const product = productById(look ? 5012 : 5001, locale);
  return {
    id_generation: look ? 9902 : 9901,
    id_photo: PHOTO.id_photo,
    id_session: 'sessao-flr-1',
    id_product: look ? 5012 : 5001,
    id_variant: Number(body?.id_variant) || 50011,
    status: 'completed',
    cached: false,
    product: { name: product.name, handle: product.slug },
    image: { url: svgDataUri(personSvg(look ? 'look' : 'after')), width: 600, height: 800 },
    errors: [],
    error_type: null,
    guidance: null,
  };
}

export const routes = {
  'POST /api/virtual_try_on/product/:id': ({ params, locale }) => (Number(params.id) === 5001 ? PRODUCT(locale) : {}),
  'POST /api/virtual_try_on/:id/related': ({ locale }) => RELATED(locale),
  'POST /api/virtual_try_on/sessions': () => ({ id_session: 'sessao-flr-1', photos: [] }),
  'POST /api/virtual_try_on/sessions/:id': () => ({ id_session: 'sessao-flr-1', photos: [PHOTO] }),
  'POST /api/virtual_try_on/signed-storage-url': () => ({ uuid: 'upload-flr-1', key: 'tmp/upload-flr-1', headers: {}, url: UPLOAD_URL }),
  'PUT /_print_upload/foto-cliente': () => ({}),
  'POST /api/virtual_try_on/product/:id/generate': ({ body, locale }) => completedGeneration(body, locale),
  'POST /api/virtual_try_on/generations/:id/rating': () => ({ ok: true }),
};
