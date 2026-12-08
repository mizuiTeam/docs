// Rotas da API que o widget de avaliações chama na loja: o resumo de nota de cada produto, a página
// de avaliações da PDP, o detalhe de uma avaliação, as características do formulário, a publicação e
// os depoimentos do rodapé. Formato de features/evaluations/core/types.ts.
import { CUSTOMERS, NOW, PRODUCTS, productImage } from '../../cashing-prints/mock/data.mjs';

const DAY = 24 * 60 * 60 * 1000;
const iso = (days) => new Date(NOW.getTime() - days * DAY).toISOString();

// Quantas avaliações e qual a média de cada produto (o Bolso de Palha, 5012, ainda não tem nenhuma)
const SUMMARY = {
  5001: [14, 4.8], 5002: [9, 4.6], 5003: [21, 4.9], 5004: [6, 4.5], 5005: [11, 4.7], 5006: [8, 4.4],
  5007: [17, 4.8], 5008: [4, 4.3], 5009: [12, 4.6], 5010: [7, 4.7], 5011: [10, 4.9],
};

const COMMENTS = {
  pt: [
    'Tecido levinho e o caimento ficou perfeito. Usei num casamento de dia e recebi muitos elogios!',
    'Chegou antes do prazo e bem embalado. O tamanho M serviu certinho, como na tabela.',
    'A estampa é ainda mais bonita pessoalmente. Já quero em outra cor.',
    'Muito confortável, dá para usar o dia todo. Só achei um pouco comprido para a minha altura.',
    'Qualidade excelente, costura bem-feita. Vale cada centavo.',
    'Comprei para presentear minha mãe e ela amou. Atendimento atencioso também.',
    'Lavei e não desbotou nem encolheu. Recomendo!',
    'Peça linda, combina com tudo. Voltarei a comprar.',
  ],
  es: [
    'La tela es liviana y la caída quedó perfecta. ¡Lo usé en un casamiento de día y recibí muchos elogios!',
    'Llegó antes de lo previsto y bien embalado. El talle M me quedó justo, como en la tabla.',
    'El estampado es todavía más lindo en persona. Ya lo quiero en otro color.',
    'Muy cómodo, se puede usar todo el día. Solo me pareció un poco largo para mi altura.',
    'Excelente calidad, costuras bien hechas. Vale cada peso.',
    'Lo compré para regalarle a mi mamá y le encantó. La atención también fue muy amable.',
    'Lo lavé y no se destiñó ni se achicó. ¡Lo recomiendo!',
    'Prenda hermosa, combina con todo. Voy a volver a comprar.',
  ],
};

const RATINGS = [5, 5, 5, 4, 5, 5, 5, 4];

export const CHARACTERISTICS = {
  pt: [[1, 'Conforto', 4.9], [2, 'Tamanho', 4.6], [3, 'Qualidade do tecido', 4.8]],
  es: [[1, 'Comodidad', 4.9], [2, 'Talle', 4.6], [3, 'Calidad de la tela', 4.8]],
};

/** Foto de cliente: a foto do próprio produto, desenhada localmente */
const photo = (productId, variant) => {
  const product = PRODUCTS.find((item) => item.id === Number(productId)) ?? PRODUCTS[0];
  return productImage(product.name, product.id - 5001 + variant);
};

/** As avaliações de um produto, das mais recentes às mais antigas */
export function evaluationsOf(productId, locale) {
  const [count] = SUMMARY[productId] ?? [0];
  return Array.from({ length: count }, (_, index) => {
    const customer = CUSTOMERS[(index * 7 + Number(productId)) % CUSTOMERS.length];
    const lastInitial = customer.name.split(' ')[1]?.[0] ?? '';
    const withPhoto = index % 3 !== 2;
    return {
      id: Number(productId) * 100 + index + 1,
      id_product: String(productId),
      comment: COMMENTS[locale][index % COMMENTS[locale].length],
      rating_value: RATINGS[index % RATINGS.length],
      created_at: iso(3 + index * 4),
      published_at: iso(3 + index * 4),
      origin: 'store',
      medias: withPhoto
        ? [{ id: index + 1, type: 'image', url: photo(productId, index), thumbnail_url: photo(productId, index) }]
        : [],
      customer: { id: customer.id, name: `${customer.first_name} ${lastInitial}.`, image: '' },
      characteristics: CHARACTERISTICS[locale].map(([id, name]) => ({ id, name, rating_value: index % 4 === 3 ? 4 : 5 })),
    };
  });
}

function distribution(list) {
  return [5, 4, 3, 2, 1].map((rating) => ({ rating, value: list.filter((item) => item.rating_value === rating).length }));
}

const productName = (id) => PRODUCTS.find((item) => item.id === Number(id))?.name ?? '';

export const routes = {
  'POST /api/evaluations/products': () => ({
    products: Object.entries(SUMMARY).map(([id, [count, avg]]) => ({
      id_product: id,
      evaluations_count: count,
      rating_avg: avg,
      evaluations: [],
    })),
  }),

  'POST /api/evaluations/products/:id': ({ params, query, locale }) => {
    const all = evaluationsOf(params.id, locale);
    const perPage = Number(query.limit) || 6;
    const page = Number(query.page) || 1;
    const slice = all.slice((page - 1) * perPage, page * perPage);
    const avg = SUMMARY[params.id]?.[1] ?? 0;
    return {
      data: {
        id_product: params.id,
        product: { id_product: Number(params.id), id_user: 900001, name: productName(params.id) },
        rating_avg: avg,
        characteristics: all.length
          ? CHARACTERISTICS[locale].map(([id, name, rating]) => ({ id, name, rating_avg: rating }))
          : [],
        evaluations: slice,
        ratings: distribution(all),
      },
      meta: {
        pagination: {
          current_page: page,
          from: (page - 1) * perPage + 1,
          to: (page - 1) * perPage + slice.length,
          per_page: perPage,
          total: all.length,
          last_page: Math.max(1, Math.ceil(all.length / perPage)),
          has_more: page * perPage < all.length,
        },
        request_id: 'print',
        timestamp: NOW.toISOString(),
      },
    };
  },

  'POST /api/evaluations/products/:id/item': ({ params, body, locale }) => {
    const all = evaluationsOf(params.id, locale);
    const index = Math.max(0, all.findIndex((item) => item.id === Number(body.id_evaluation)));
    const current = all[index];
    return {
      evaluation: {
        ...current,
        product: { id_product: Number(params.id), id_user: 900001, name: productName(params.id) },
      },
      prev_id: all[index - 1]?.id ?? null,
      next_id: all[index + 1]?.id ?? null,
    };
  },

  'POST /api/evaluations/characteristics': ({ body, locale }) => ({
    id_product: Number(body.id_product),
    characteristics: CHARACTERISTICS[locale].map(([id, name]) => ({ id, id_group: 1, name })),
  }),

  'POST /api/evaluations/publish': () => ({
    status: 'evaluated',
    coupon: { type: 'percentage', value: 10, code: 'AVALIEI10' },
    cashback: null,
  }),

  'POST /api/evaluations/testimonials': ({ locale }) =>
    [5003, 5001, 5007, 5011, 5002].map((productId, index) => {
      const evaluation = evaluationsOf(productId, locale)[index + 1];
      return {
        id: evaluation.id,
        comment: evaluation.comment,
        created_at: evaluation.created_at,
        rating_value: 5,
        medias: evaluation.medias,
        origin: 'store',
        customer: evaluation.customer,
      };
    }),
};
