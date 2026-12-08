// Rotas da API que o widget de ofertas (compre junto) chama na loja.
//
// `POST /api/v2/offers/list` recebe `{ trigger: 'product' | 'cart', id_products, cart_products }` e
// devolve as ofertas no formato do OffersRepository do backend (`IOffer` em
// features/offers/core/types.ts). Um print escolhe as ofertas por `shot.data.offers(trigger, locale)`.
import { productById } from '../store/catalog.mjs';

const SIZE_LABEL = { pt: 'Tamanho', es: 'Talle' };

/**
 * Texto localizado como a API devolve (`{ pt, es }`), repetido nas chaves com região (`pt_BR`,
 * `es_AR`): a loja publica `LS.langCode` com a região, e o seletor de variação do widget lê a chave
 * exata (ver "Bugs do produto" no manifesto de compre-junto).
 */
const localized = (pt, es) => ({ pt, es, pt_BR: pt, es_AR: es });

/** Um produto da oferta, com as variações da loja (mesmos ids e preços da vitrine) */
export function offerProduct(id, locale, extra = {}) {
  const pt = productById(id, 'pt');
  const es = productById(id, 'es');
  return {
    id_product: pt.id,
    name: (locale === 'es' ? es : pt).name,
    attributes: [localized(SIZE_LABEL.pt, SIZE_LABEL.es)],
    variants: pt.variants.map((variant, index) => ({
      id_variant: variant.id,
      image: pt.image,
      price: variant.compare_at_price_number ?? variant.price_number,
      promotional_price: variant.compare_at_price_number ? variant.price_number : 0,
      stock: variant.stock,
      values: [localized(variant.option0, es.variants[index].option0)],
    })),
    ...extra,
  };
}

/** Uma oferta: `individual` (cada produto com o seu botão) ou `group` (kit) */
export const offer = ({ id, name, mode = 'individual', discount = 0, products, repeatMain = false, description = null, source }) => ({
  id,
  name,
  description,
  discount_percent: discount,
  display_mode: mode,
  repeat_main_product: repeatMain,
  target_product_ids: null,
  ...(source && { source }),
  products,
});

/** Na página do Vestido Midi Floral: o kit com sandália e bolsa, 10% de desconto */
export const kitOffer = (locale) =>
  offer({ id: 301, name: 'Kit verão', mode: 'group', discount: 10, repeatMain: true, products: [offerProduct(5011, locale), offerProduct(5012, locale)] });

/** No carrinho: sugestões avulsas com 10% de desconto */
export const cartOffer = (locale) =>
  offer({ id: 302, name: 'Complete o look', discount: 10, products: [offerProduct(5009, locale), offerProduct(5012, locale), offerProduct(5008, locale)] });

export const routes = {
  'POST /api/v2/offers/list': ({ shot, body, locale }) => {
    if (shot.data?.offers) return shot.data.offers(body.trigger, locale, body);
    return body.trigger === 'cart' ? [cartOffer(locale)] : [kitOffer(locale)];
  },
};
