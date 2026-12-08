// Rotas da API que o widget de brindes chama na loja: `GET /api/v3/gifts?id_store=` (a lista de
// regras, formato `RawRule` de features/gifts/core/types.ts e do GiftsCatalogController) e
// `POST /api/v3/gifts/claim`. O print escolhe as regras da loja em `shot.data.gifts` (chaves de
// GIFT_RULES); sem nada, a loja não tem brinde.
import { productById } from '../store/catalog.mjs';

/** Um produto do catálogo como brinde: atributos e variantes no idioma da loja */
function gift(id, locale) {
  const product = productById(id, locale);
  const single = product.variants.length === 1;
  return {
    id_product: product.id,
    name: product.name,
    attributes: single ? [] : [locale === 'es' ? 'Talle' : 'Tamanho'],
    variants: product.variants.map((variant) => ({
      id_variant: variant.id,
      values: single ? [] : [variant.option0],
      stock: variant.available ? 30 : 0,
      image: product.image,
    })),
  };
}

const rule = (fields) => ({
  type: 'product',
  mode_auto: false,
  mode_accumulative: false,
  min_qtd: 0,
  min_value: '0.00',
  rules: { type: 'all', ids: [] },
  ...fields,
});

/** As campanhas de brinde da Loja Florescer */
export const GIFT_RULES = {
  // Compras acima de R$ 299: o cliente escolhe a bolsa de palha ou o body
  value_299: (locale) =>
    rule({
      id: 301,
      name: locale === 'es' ? 'Regalo desde $ 299' : 'Brinde acima de R$ 299',
      min_value: '299.00',
      gifts: [gift(5012, locale), gift(5009, locale)],
    }),
  // Compras acima de R$ 499: a sandália entra sozinha no carrinho
  value_499_auto: (locale) =>
    rule({
      id: 302,
      name: locale === 'es' ? 'Regalo desde $ 499' : 'Brinde acima de R$ 499',
      min_value: '499.00',
      mode_auto: true,
      gifts: [gift(5011, locale)],
    }),
  // Compre o Vestido Midi Floral e ganhe a bolsa de palha (aviso na página do produto)
  buy_dress: (locale) =>
    rule({
      id: 303,
      name: locale === 'es' ? 'Comprá el vestido y llevate el bolso' : 'Compre o vestido e ganhe a bolsa',
      rules: { type: 'products', ids: ['5001'] },
      highlight_text: locale === 'es' ? 'Gana un regalo' : 'Ganhe um brinde',
      display_on: 'pdp',
      gifts: [gift(5012, locale)],
    }),
};

export const routes = {
  'GET /api/v3/gifts': ({ locale, shot }) => (shot.data?.gifts ?? []).map((key) => GIFT_RULES[key](locale)),
  // Nenhuma regra dos prints tem limite, caixa surpresa ou tesouro: o claim não é chamado
  'POST /api/v3/gifts/claim': () => ({ status: 422, json: { error: { code: 'VALIDATION_ERROR', message: 'not used' } } }),
};
