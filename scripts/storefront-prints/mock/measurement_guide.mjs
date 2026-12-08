// Rotas da API que a tabela de medidas chama na loja: a lista de tabelas da loja, a tabela completa
// (tamanhos e medidas), as métricas de abertura e os produtos que servem no tamanho do cliente.
// Formatos de features/measurement_guide/core/types.ts e endpoints.ts.
import { productById, productPath } from '../store/catalog.mjs';

const META = { timestamp: '2026-11-20T17:30:00Z', request_id: 'flr-guia' };

export const CLOTHING_GUIDE_ID = 7101;
export const SHOES_GUIDE_ID = 7102;

// Vestuário feminino, medido no corpo. A loja em espanhol nomeia os tamanhos S, M, L, XL
const CLOTHING_SIZES = [
  ['P', 'S', [84, 88], [66, 70], [92, 96], [100, 102]],
  ['M', 'M', [89, 93], [71, 75], [97, 101], [102, 104]],
  ['G', 'L', [94, 98], [76, 80], [102, 106], [104, 106]],
  ['GG', 'XL', [99, 104], [81, 86], [107, 112], [106, 108]],
];

const SHOE_SIZES = [
  ['35', [22.5, 23]],
  ['36', [23.1, 23.7]],
  ['37', [23.8, 24.4]],
  ['38', [24.5, 25.1]],
];

const NOTES = {
  pt: 'Tecido com elastano: veste justo. Entre dois tamanhos, escolha o maior.',
  es: 'Tela con elastano: calza ajustado. Si dudás entre dos talles, elegí el más grande.',
};

function clothingSizes(locale) {
  return CLOTHING_SIZES.map(([pt, es, bust, waist, hip, length], index) => ({
    id: 71011 + index,
    id_measurement_guide: CLOTHING_GUIDE_ID,
    size: locale === 'es' ? es : pt,
    bust,
    waist,
    hip,
    length,
    inseam: null,
    foot_length: null,
    extra: null,
  }));
}

function shoeSizes() {
  return SHOE_SIZES.map(([size, foot], index) => ({
    id: 71021 + index,
    id_measurement_guide: SHOES_GUIDE_ID,
    size,
    bust: null,
    waist: null,
    hip: null,
    length: null,
    inseam: null,
    foot_length: foot,
    extra: null,
  }));
}

function clothingGuide(locale) {
  return {
    id: CLOTHING_GUIDE_ID,
    id_user: 900001,
    status: true,
    apply_to_store: 'all',
    gender: 'female',
    type: 'dresses',
    model: 'female',
    value_mode: 'range',
    image: null,
    image_mobile: null,
    video: null,
    measure_target: 'body',
    note: NOTES[locale],
    international: false,
    columns: [{ key: 'bust' }, { key: 'waist' }, { key: 'hip' }, { key: 'length' }],
    sizes: clothingSizes(locale),
    products: [],
    categories: [],
  };
}

function shoesGuide() {
  return {
    id: SHOES_GUIDE_ID,
    id_user: 900001,
    status: true,
    apply_to_store: 'products',
    gender: 'female',
    type: 'shoes',
    model: 'female',
    value_mode: 'range',
    image: null,
    image_mobile: null,
    video: null,
    measure_target: 'body',
    note: null,
    international: true,
    columns: [{ key: 'foot_length' }],
    sizes: shoeSizes(),
    products: [{ id: 5011, name: 'Sandália de Couro Caramelo' }],
    categories: [],
  };
}

/** O produto que serve no tamanho do cliente quando o aberto não tem esse tamanho */
function alternatives(locale) {
  const product = productById(5004, locale);
  const size = locale === 'es' ? 'XL' : 'GG';
  return {
    data: {
      sizes: [size],
      products: [
        {
          id: String(product.id),
          name: product.name,
          price: product.price,
          old_price: null,
          image: product.image,
          url: `https://lojaflorescer.com.br${productPath(product, locale)}`,
          size,
          id_variant: product.id * 10 + 3,
        },
      ],
      total: 1,
      nearest: false,
    },
  };
}

export const routes = {
  'POST /api/measurement_guide': ({ locale }) => ({
    data: [clothingGuide(locale), shoesGuide()].map(({ id, id_user, status, apply_to_store, type, measure_target, products, categories, sizes }) => ({
      id,
      id_user,
      status,
      apply_to_store,
      type,
      measure_target,
      products,
      categories,
      sizes,
    })),
    meta: META,
  }),
  'POST /api/measurement_guide/show': ({ locale, body }) => ({
    data: Number(body.id_measurement) === SHOES_GUIDE_ID ? shoesGuide() : clothingGuide(locale),
    meta: META,
  }),
  'POST /api/measurement_guide/events': () => ({ tracked: true }),
  'POST /api/measurement_guide/alternatives': ({ locale }) => alternatives(locale),
};
