// Catálogo da Loja Florescer na vitrine: os mesmos produtos dos prints do painel, com o nome em
// espanhol, as variações (tamanho) e o estoque que as features leem na página.
import { DEMO, PRODUCTS } from '../../cashing-prints/mock/data.mjs';

export const STORE = {
  id: DEMO.ownerId,
  name: DEMO.storeName,
  domain: new URL(DEMO.storeUrl).host,
};

const ES_NAMES = {
  5001: 'Vestido Midi Floral',
  5002: 'Blusa de Lino Blanco Roto',
  5003: 'Pantalón Palazzo Negro',
  5004: 'Falda Plisada Rosa',
  5005: 'Mono de Jean',
  5006: 'Camisa de Seda Azul',
  5007: 'Cárdigan de Punto Beige',
  5008: 'Short Sastrero Verde',
  5009: 'Body Acanalado Blanco',
  5010: 'Conjunto de Buzo Gris',
  5011: 'Sandalia de Cuero Caramelo',
  5012: 'Bolso Bandolera de Paja',
};

// Preço "de" dos produtos em promoção
const COMPARE_AT = { 5002: 159.9, 5009: 89.9, 5011: 249.9 };

// Esgotados: a Camisa de Seda inteira e o tamanho G do Vestido Midi
const SOLD_OUT = { 5006: 'all', 5001: ['G'] };

const SIZES = { pt: ['P', 'M', 'G'], es: ['S', 'M', 'L'] };
const SHOE_SIZES = ['35', '36', '37', '38'];

const CATEGORY_OF = {
  5001: 'vestidos', 5002: 'blusas', 5003: 'calcas', 5004: 'saias', 5005: 'vestidos', 5006: 'blusas',
  5007: 'blusas', 5008: 'calcas', 5009: 'blusas', 5010: 'calcas', 5011: 'acessorios', 5012: 'acessorios',
};

const DESCRIPTIONS = {
  pt: 'Peça leve e confortável, com caimento solto e acabamento feito à mão. Combina com sandália rasteira no dia a dia e com salto para a noite.',
  es: 'Prenda liviana y cómoda, de caída suelta y terminaciones hechas a mano. Combina con sandalias bajas para el día y con tacos para la noche.',
};

const slugOf = (product) => product.url.split('/').pop();

function variantsOf(product, lang) {
  const soldOut = SOLD_OUT[product.id];
  const options = product.id === 5011 ? SHOE_SIZES : product.id === 5012 ? [lang === 'es' ? 'Único' : 'Único'] : SIZES[lang];
  return options.map((option, index) => {
    const ptOption = product.id === 5011 || product.id === 5012 ? option : SIZES.pt[index];
    const available = soldOut !== 'all' && !(Array.isArray(soldOut) && soldOut.includes(ptOption));
    return {
      id: product.id * 10 + index,
      product_id: product.id,
      option0: option,
      option1: null,
      option2: null,
      price_number: product.price,
      price_number_raw: Math.round(product.price * 100),
      price_short: formatPrice(product.price, lang),
      compare_at_price_number: COMPARE_AT[product.id] ?? null,
      compare_at_price_short: COMPARE_AT[product.id] ? formatPrice(COMPARE_AT[product.id], lang) : null,
      stock: available ? 12 : 0,
      available,
      sku: `${product.sku}-${ptOption}`,
      image_url: product.image,
    };
  });
}

/** Os produtos no idioma da loja */
export function catalog(lang = 'pt') {
  return PRODUCTS.map((product) => {
    const variants = variantsOf(product, lang);
    return {
      id: product.id,
      name: lang === 'es' ? ES_NAMES[product.id] : product.name,
      price: product.price,
      compareAt: COMPARE_AT[product.id] ?? null,
      image: product.image,
      sku: product.sku,
      slug: slugOf(product),
      category: CATEGORY_OF[product.id],
      description: DESCRIPTIONS[lang],
      variants,
      soldOut: variants.every((variant) => !variant.available),
    };
  });
}

export const productById = (id, lang = 'pt') => catalog(lang).find((product) => product.id === Number(id));
export const productBySlug = (slug, lang = 'pt') => catalog(lang).find((product) => product.slug === slug);

/** Caminho do produto como a Nuvemshop publica: /produtos/ em português, /productos/ em espanhol */
export const productPath = (product, lang = 'pt') => `/${lang === 'es' ? 'productos' : 'produtos'}/${product.slug}`;

/**
 * Moeda da loja: real na loja em português; peso argentino na loja em espanhol (a Tiendanube), com
 * os mesmos valores. É a mesma formatação que os widgets fazem (`usePrice`, pelo `LS.langCode`).
 */
export const CURRENCY = {
  pt: { code: 'BRL', locale: 'pt-BR', display_short: 'R$', display_long: 'Real' },
  es: { code: 'ARS', locale: 'es-AR', display_short: '$', display_long: 'Peso argentino' },
};

export function formatPrice(value, lang = 'pt') {
  const { locale, code } = CURRENCY[lang];
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(value);
}
