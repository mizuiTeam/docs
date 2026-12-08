// Rotas da API que o widget de frete chama na loja.
//
// `POST /api/shipping` devolve as regras ativas como o ShippingRulesCache do backend:
// `{ value, fixed_value, region_type, type, trigger_type, locales }`, com os valores em texto.
// Um print escolhe as regras por `shot.data.shippingRules`; sem isso, frete grátis acima de 299.

/** Uma regra de frete no formato da API */
export const shippingRule = ({ type = 'free', value = 0, fixed = '', region = 'all', locales = [] } = {}) => ({
  value: Number(value).toFixed(2),
  fixed_value: fixed === '' ? '' : Number(fixed).toFixed(2),
  region_type: region,
  type,
  trigger_type: 'value',
  locales,
});

export const DEFAULT_SHIPPING_RULES = [shippingRule({ type: 'free', value: 299 })];

export const routes = {
  'POST /api/shipping': ({ shot }) => shot.data?.shippingRules ?? DEFAULT_SHIPPING_RULES,
};
