// Rotas da API que o widget de captura de leads chama na loja: a lista de capturas ativas
// (LeadCaptureApiController@show) e o cadastro, que devolve o cupom do lead (@save). Formato de
// features/lead_captures/core/types.ts. Cada print escolhe o formato da captura em `shot.lead`.
import { NOW } from '../../cashing-prints/mock/data.mjs';
import { t } from '../helpers.mjs';

const meta = { timestamp: NOW.toISOString(), request_id: 'print' };

/** O cupom de boas-vindas que a captura entrega */
const WELCOME = { id: 41, type: 'percentage', value: 10, code: 'BEMVINDO10' };

/** Fatias da roleta: rótulo, tipo, valor e chance */
const WHEEL = [
  [41, 'percentage', 10, 30, false],
  [42, 'shipping', 0, 25, false],
  [43, 'percentage', 5, 30, false],
  [44, 'percentage', 15, 10, false],
  [45, 'absolute', 20, 4, false],
  [46, 'percentage', 20, 1, true],
];

function lead(type, locale) {
  const description = t(
    locale,
    'Cadastre-se e ganhe *10% OFF* na sua primeira compra na Loja Florescer.',
    'Registrate y obtené *10% OFF* en tu primera compra en Loja Florescer.',
  );
  const coupons =
    type === 'coupons_roulette'
      ? WHEEL.map(([id, couponType, value, probability, jackpot]) => ({
          coupon: { id, type: couponType, value },
          description: couponType === 'shipping' ? t(locale, 'FRETE GRÁTIS', 'ENVÍO GRATIS') : `${value}${couponType === 'absolute' ? '' : '%'}`,
          id_coupon: id,
          id_lead_capture: 31,
          is_jackpot: jackpot,
          probability,
        }))
      : [{ coupon: { id: WELCOME.id, type: WELCOME.type, value: WELCOME.value }, description, id_coupon: WELCOME.id, id_lead_capture: 31, is_jackpot: false, probability: 100 }];
  return {
    id: 31,
    id_user: 900001,
    name: t(locale, 'Boas-vindas', 'Bienvenida'),
    collect_phone: true,
    collect_birthday: false,
    type,
    status: true,
    trigger: 'after_while',
    // Abre alguns segundos depois de a página carregar, como o painel configura
    trigger_delay: '00:00:04',
    apply_to_store: 'all',
    // Cores com os papéis do tema da captura no painel (layers/leads/app/constants/lead.ts): o texto é o tom
    // claro do fundo do bilhete e das fatias da roleta; a secundária é a principal 30% mais escura, que se lê sobre ele
    text_color: '#F3E3D8',
    primary_color: '#8A5A44',
    secondary_color: '#613F30',
    page_urls: [],
    coupons,
    items: coupons,
    products: [],
    categories: [],
  };
}

export const routes = {
  'POST /api/leads': ({ shot, locale }) => ({
    data: { leads_capture: shot.lead ? [lead(shot.lead, locale)] : [] },
    meta,
  }),

  'POST /api/leads/save': ({ shot }) => ({
    data: {
      coupon: {
        ...(shot.leadCoupon ?? WELCOME),
        apply_to_store: 'all',
        rule_threshold: '',
        trigger: '',
        has_shipping: 0,
        has_promotion: 0,
        min_items: null,
        min_price: 150,
        end_at: null,
        start_at: null,
        include_shipping: false,
        products: [],
        categories: [],
      },
    },
    meta,
  }),
};
