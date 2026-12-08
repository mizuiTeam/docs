// Rotas da API que o widget de descontos chama na loja: `POST /api/discounts/v2` (formato de
// DiscountsApiService::present no backend). O print escolhe quais descontos a loja tem em
// `shot.data.discounts` (chaves de DISCOUNTS); sem nada, a loja não tem desconto. A rota também é
// lida pelos brindes, que conferem o acúmulo com os descontos.

// Vigência que aparece no prazo ("Acaba em ..."): de uma semana atrás até o fim do mês
const START_AT = '2026-11-13 00:00:00';
const END_AT = '2026-11-30 23:59:59';

const base = {
  label_primary: '',
  label_secondary: '',
  min_items: 0,
  min_price: '0.00',
  allow_gifts: true,
  count_gifts: false,
  allow_coupons: true,
  allow_promotions: true,
  repeat: false,
  items: [],
  products: [],
  categories: [],
  show_tag: true,
  show_cart: true,
  show_product_page: true,
  start_at: START_AT,
  end_at: END_AT,
};

const rule = (id, quantity, value, type = 'percentage') => ({ id_discount: id, quantity, value, type });
const items = (id, ids) => ids.map((ref) => ({ id_discount: id, id_ref: ref, type: 'products' }));

/** Os descontos da Loja Florescer, com o rótulo (texto da etiqueta) no idioma da loja */
export const DISCOUNTS = {
  // Desconto progressivo na loja toda: 2 peças 10%, 3 peças 15%, 4 peças 20%
  progressive: (locale) => ({
    ...base,
    id: 701,
    type: 'progressive_discount',
    exibition: 'all',
    label: locale === 'es' ? 'Hasta 20% OFF' : 'Até 20% OFF',
    rules: [rule(701, 2, '10.00'), rule(701, 3, '15.00'), rule(701, 4, '20.00')],
  }),
  // Leve 3, pague 2 em saias, shorts e calças
  buy_x_get_y: (locale) => ({
    ...base,
    id: 702,
    type: 'buy_x_get_y',
    exibition: 'products',
    label: locale === 'es' ? 'Lleva 3, paga 2' : 'Leve 3, pague 2',
    rules: [rule(702, 3, '2', 'fixed')],
    items: items(702, [5003, 5004, 5008]),
    products: [
      { id: 5003, name: locale === 'es' ? 'Pantalón Palazzo Negro' : 'Calça Pantalona Preta' },
      { id: 5004, name: locale === 'es' ? 'Falda Plisada Rosa' : 'Saia Plissada Rosé' },
      { id: 5008, name: locale === 'es' ? 'Short Sastrero Verde' : 'Short Alfaiataria Verde' },
    ],
  }),
  // Desconto no subtotal: 10% acima de 300 e 15% acima de 500, só no carrinho
  subtotal: (locale) => ({
    ...base,
    id: 703,
    type: 'discount_subtotal',
    exibition: 'all',
    label: locale === 'es' ? '10% OFF desde $ 300' : '10% OFF acima de R$ 300',
    show_tag: false,
    show_product_page: false,
    rules: [rule(703, 300, '10.00'), rule(703, 500, '15.00')],
  }),
  // O mesmo progressivo, sem acumular com cupom (para o estado bloqueado)
  progressive_no_coupon: (locale) => ({ ...DISCOUNTS.progressive(locale), allow_coupons: false }),
};

export const routes = {
  'POST /api/discounts/v2': ({ locale, shot }) => (shot.data?.discounts ?? []).map((key) => DISCOUNTS[key](locale)),
};
