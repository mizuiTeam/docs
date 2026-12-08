// Rotas simuladas da área: conversao-loja (Avise-me, Avaliações, Captura de leads, Guia de medidas
// e Provador virtual), com as métricas de cada uma em /stats/conversion/<ferramenta>.
import { paginate } from '../router.mjs';
import { PRODUCTS, CUSTOMERS, isoDaysAgo, dateDaysAgo, productImage, seeded } from '../data.mjs';

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);
const STORE = { primary_color: '#C2416B', secondary_color: '#FFFFFF', text_color: '#FFFFFF' };
const product = (index) => PRODUCTS[index % PRODUCTS.length];
const customer = (index) => CUSTOMERS[index % CUSTOMERS.length];

/** Ordena e pagina uma lista pela `?sort=`/`?order=` que a tela manda */
function sorted(items, query, keys) {
  const key = keys[query.get('sort')];
  if (!key) return items;
  const direction = query.get('order') === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => (key(a) > key(b) ? direction : key(a) < key(b) ? -direction : 0));
}

/* ---------- Avise-me ---------- */

const WARNS = [
  [0, 1, '[{"pt":"Rosa"},{"pt":"M"}]', 38, 0],
  [3, 2, '[{"pt":"Rosé"},{"pt":"P"}]', 27, 1],
  [10, 3, '[{"pt":"Caramelo"},{"pt":"36"}]', 21, 2],
  [4, 4, '[{"pt":"Azul"},{"pt":"G"}]', 14, 3],
  [6, null, null, 11, 5],
  [1, 5, '[{"pt":"Off-White"},{"pt":"GG"}]', 9, 6],
  [11, null, null, 6, 9],
].map(([index, variant, values, total, days]) => ({
  id_product: product(index).id,
  id_variant: variant ? product(index).id * 10 + variant : null,
  name: product(index).name,
  values,
  image: product(index).image,
  total,
  last_requested_at: isoDaysAgo(days, 3),
}));
const NOTIFIED = [
  [2, 1, '[{"pt":"Preta"},{"pt":"40"}]', 19, 4],
  [8, null, null, 12, 8],
  [5, 2, '[{"pt":"Azul"},{"pt":"M"}]', 8, 12],
].map(([index, variant, values, total, days]) => ({
  id_product: product(index).id,
  id_variant: variant ? product(index).id * 10 + variant : null,
  name: product(index).name,
  values,
  image: product(index).image,
  total,
  last_requested_at: isoDaysAgo(days, 5),
}));
const OUT_OF_STOCK = [...WARNS, { ...WARNS[0], id_product: product(7).id, id_variant: null, name: product(7).name, values: null, image: product(7).image, total: 0, last_requested_at: null }];

function warnList(query) {
  const type = query.get('type') || 'requested';
  let rows = type === 'notified' ? NOTIFIED : type === 'out_of_stock' ? OUT_OF_STOCK : WARNS;
  const q = (query.get('q') || '').toLowerCase();
  if (q) rows = rows.filter((row) => row.name.toLowerCase().includes(q));
  rows = sorted(rows, query, { name: (row) => row.name, total: (row) => row.total, last_requested_at: (row) => row.last_requested_at ?? '' });
  if (type !== 'out_of_stock' && rows.length) {
    const top = Math.max(...rows.map((row) => row.total));
    rows = rows.map((row) => ({ ...row, is_most_requested: row.total === top ? 1 : 0 }));
  }
  const page = paginate(rows, query);
  return { data: { warns: page.data, status: 'active' }, meta: page.meta };
}

const warnSettings = (locale) => ({
  module: {
    status: true,
    color_primary: '#C2416B',
    color_secondary: '#FFFFFF',
    button_text: tr(locale, 'Avise-me quando chegar', 'Avísame cuando llegue'),
    button_icon: true,
    button_border_radius: '8px',
    form_message: tr(locale, 'Esse produto esgotou, mas volta logo! Deixe seu contato que a gente te avisa.', '¡Este producto se agotó, pero vuelve pronto! Déjanos tu contacto y te avisamos.'),
    form_finish_message: tr(locale, 'Pronto! Assim que o produto voltar, você recebe um e-mail.', '¡Listo! Cuando el producto vuelva, recibirás un correo.'),
    form_request_whatsapp: true,
    email_sender: 'Loja Florescer',
    email_title: tr(locale, 'O produto que você queria voltou!', '¡El producto que querías volvió!'),
    email_title_color: '#C2416B',
    email_button_text: tr(locale, 'Comprar agora', 'Comprar ahora'),
    email_logo_image: null,
    email_body: tr(locale, 'Corre que o estoque é limitado. Garanta o seu antes que acabe de novo.', 'Date prisa, el stock es limitado. Asegura el tuyo antes de que se agote de nuevo.'),
    store: STORE,
  },
});

function warnCustomers(body) {
  const row = [...WARNS, ...NOTIFIED].find((item) => String(item.id_product) === String(body?.id_product));
  const total = Math.min(row?.total ?? 8, 18);
  const page = Number(body?.page || 1);
  const all = Array.from({ length: total }, (_, index) => {
    const person = customer(index * 3 + 2);
    return { id: person.id, name: person.name, phone: index % 3 === 2 ? null : `+${person.phone}`, email: person.email };
  });
  // Esta rota responde sem o envelope `data` (como a API real)
  return { data: null, total, page, customers: all.slice((page - 1) * 10, page * 10) };
}

/* ---------- Avaliações ---------- */

const COMMENTS = [
  ['Amei o vestido! O tecido é leve, o caimento ficou perfeito e chegou antes do prazo.', '¡Me encantó el vestido! La tela es liviana, el calce quedó perfecto y llegó antes de lo previsto.'],
  ['A blusa é linda e veio muito bem embalada. Já quero de outras cores.', 'La blusa es preciosa y llegó muy bien embalada. Ya la quiero en otros colores.'],
  ['Calça confortável e com ótimo acabamento. Ficou um pouco comprida, mas ajustei.', 'Pantalón cómodo y con muy buena terminación. Me quedó un poco largo, pero lo ajusté.'],
  ['Atendimento excelente pelo WhatsApp, me ajudaram a escolher o tamanho certo.', 'Atención excelente por WhatsApp, me ayudaron a elegir la talla correcta.'],
  ['A saia é exatamente como na foto. Recebi muitos elogios!', 'La falda es exactamente como en la foto. ¡Recibí muchos elogios!'],
  ['Gostei, mas o tecido amassa fácil. Mesmo assim vale o preço.', 'Me gustó, pero la tela se arruga fácil. Igual vale lo que cuesta.'],
  ['Sandália muito confortável, uso o dia todo sem incomodar.', 'Sandalia muy cómoda, la uso todo el día sin molestias.'],
  ['Demorou um pouco para chegar, mas o produto é de ótima qualidade.', 'Tardó un poco en llegar, pero el producto es de excelente calidad.'],
  ['Comprei para dar de presente e minha mãe adorou. Voltarei a comprar!', 'Lo compré para regalar y a mi mamá le encantó. ¡Volveré a comprar!'],
  ['O tamanho veio menor do que eu esperava. Precisei trocar.', 'La talla vino más chica de lo que esperaba. Tuve que cambiarla.'],
];
const EVALUATIONS = [
  [0, 0, 5, 'approved', 'evaluation', 'store', 2, 0],
  [1, 1, 5, 'approved', 'both', 'store', 1, 1],
  [2, 2, 4, 'pending', 'evaluation', 'store', 0, 1],
  [null, 3, 5, 'approved', 'testimonial', 'whatsapp', 0, 2],
  [3, 4, 5, 'approved', 'evaluation', 'instagram', 3, 3],
  [5, 5, 3, 'pending', 'evaluation', 'store', 0, 4],
  [10, 6, 5, 'approved', 'evaluation', 'store', 1, 5],
  [null, 7, 4, 'inactive', 'testimonial', 'google', 0, 6],
  [11, 8, 5, 'approved', 'evaluation', 'store', 0, 8],
  [4, 9, 2, 'rejected', 'evaluation', 'store', 0, 9],
].map(([productIndex, commentIndex, rating, approval, type, origin, medias, days], index) => ({
  index,
  productIndex,
  commentIndex,
  id: 31001 + index,
  id_product: productIndex === null ? null : product(productIndex).id,
  type,
  origin,
  rating_value: rating,
  status: approval !== 'inactive',
  approval_status: approval,
  created_at: isoDaysAgo(days, 2 + index),
  published_at: approval === 'approved' || approval === 'inactive' ? isoDaysAgo(days, 1 + index) : null,
  mediaCount: medias,
}));

function evaluationItem(row, locale) {
  const person = customer(row.index * 4 + 1);
  return {
    id: row.id,
    id_product: row.id_product,
    type: row.type,
    origin: row.origin,
    rating_value: row.rating_value,
    comment: tr(locale, ...COMMENTS[row.commentIndex]),
    status: row.status,
    approval_status: row.approval_status,
    created_at: row.created_at,
    published_at: row.published_at,
    customer: { id: person.id, name: person.name, image: null },
    medias: Array.from({ length: row.mediaCount }, (_, media) => ({
      id: row.id * 10 + media,
      url: productImage(product((row.productIndex ?? 0) + media).name, (row.productIndex ?? 0) + media),
      type: 'image',
    })),
    product: row.productIndex === null ? null : { id_product: product(row.productIndex).id, name: product(row.productIndex).name, image: product(row.productIndex).image },
  };
}

function evaluationList(query, locale) {
  if (query.get('list_type') === 'orders') {
    const statuses = ['scheduled', 'scheduled', 'sent', 'sent', 'sent', 'failed', 'sent', 'customer_not_found', 'sent', 'sent'];
    const rows = statuses.map((status, index) => {
      const person = customer(index * 5 + 3);
      const items = [product(index), ...(index % 3 === 0 ? [product(index + 4)] : [])];
      const sentCount = status === 'sent' ? 1 + (index % 2) : 0;
      return {
        id: 41001 + index,
        id_order: 81200 + index,
        number: String(10480 - index * 7),
        customer: { name: person.name, image: null, phone: `+${person.phone}` },
        products: items.map((item) => ({ id_product: item.id, name: item.name, image: item.image })),
        products_count: items.length,
        paid_at: isoDaysAgo(index * 2 + (status === 'scheduled' ? 2 : 8), 4),
        last_sent_at: sentCount ? isoDaysAgo(index * 2 + 1, 2) : null,
        status,
        sent_count: sentCount,
        email_sent_count: sentCount,
        whatsapp_sent_count: index === 4 ? 1 : 0,
        scheduled_at: status === 'scheduled' ? isoDaysAgo(-(5 - index), 0) : isoDaysAgo(index * 2 + 1, 2),
        can_resend: status !== 'scheduled' && index !== 2,
      };
    });
    const page = paginate(rows, query);
    return { data: { evaluations: page.data, status: 'active' }, meta: page.meta };
  }
  let rows = EVALUATIONS;
  const approval = query.get('approval_status');
  if (approval) rows = rows.filter((row) => row.approval_status === approval);
  const page = paginate(rows.map((row) => evaluationItem(row, locale)), query);
  return { data: { evaluations: page.data, status: 'active' }, meta: page.meta };
}

function evaluationDetail(id, locale) {
  const row = EVALUATIONS.find((item) => String(item.id) === String(id)) ?? EVALUATIONS[0];
  const item = evaluationItem(row, locale);
  const person = customer(row.index * 4 + 1);
  return {
    evaluation: {
      ...item,
      id_order: 81100 + row.index,
      id_customer: person.id,
      customer: { id: person.id, name: person.name, email: person.email, image: null, phone: `+${person.phone}` },
      product: item.product ? { id_product: item.product.id_product, name: item.product.name, variants: [{ image: item.product.image }] } : null,
      characteristics: row.productIndex === null ? [] : [
        { id_characteristic: 501, name: tr(locale, 'Qualidade do tecido', 'Calidad de la tela'), rating_value: 5 },
        { id_characteristic: 502, name: tr(locale, 'Caimento', 'Calce'), rating_value: row.rating_value },
        { id_characteristic: 503, name: tr(locale, 'Conforto', 'Comodidad'), rating_value: 5 },
      ],
    },
  };
}

const evaluationSettings = (locale) => ({
  settings: {
    status: true,
    store: STORE,
    primary_color: '#C2416B',
    secondary_color: '#FFFFFF',
    text_color: '#FFFFFF',
    automatic_approve: 4,
    send_email_days: 7,
    send_coupon: true,
    discount_type: 'random',
    coupon_type: 'percentage',
    value: 10,
    id_coupon: null,
    product_cashback_points: null,
    order_cashback_points: null,
    show_testimonials_at_checkout: true,
    mask_customer_name: false,
    evaluations_show_characteristics: true,
    evaluations_manual: true,
    evaluations_show_media: true,
    testimonials_title: tr(locale, 'Quem compra, recomenda', 'Quien compra, recomienda'),
    testimonials_description: tr(locale, 'Veja o que as nossas clientes dizem sobre a Loja Florescer.', 'Mira lo que dicen nuestras clientas sobre Loja Florescer.'),
    product_list_enabled: true,
    product_list_rating_summary_model: 'stars_with_count',
    product_list_align: 'left',
    product_list_min_evaluations: 1,
    product_page_enabled: true,
    product_page_rating_summary_model: 'stars_with_count',
    product_page_min_evaluations: 1,
    email_banner_url: null,
    email_title: tr(locale, 'Conta pra gente o que você achou?', '¿Nos cuentas qué te pareció?'),
    email_description: tr(locale, 'Oi, {{name}}! Sua opinião sobre o pedido {{order_number}} ajuda outras clientes a escolher.', '¡Hola, {{name}}! Tu opinión sobre el pedido {{order_number}} ayuda a otras clientas a elegir.'),
    email_text_button: tr(locale, 'Avaliar minha compra', 'Evaluar mi compra'),
    whatsapp_message_body: null,
  },
});

const GROUPS = (locale) => [
  { id: 601, name: tr(locale, 'Roupas', 'Ropa'), status: true, apply_to_store: 'categories', created_at: isoDaysAgo(90), rating_avg: 4.7, evaluations_count: 186, qty_applies: 3, characteristics: [tr(locale, 'Qualidade do tecido', 'Calidad de la tela'), tr(locale, 'Caimento', 'Calce'), tr(locale, 'Conforto', 'Comodidad')] },
  { id: 602, name: tr(locale, 'Calçados', 'Calzado'), status: true, apply_to_store: 'products', created_at: isoDaysAgo(60), rating_avg: 4.5, evaluations_count: 42, qty_applies: 2, characteristics: [tr(locale, 'Conforto', 'Comodidad'), tr(locale, 'Tamanho', 'Talla'), tr(locale, 'Acabamento', 'Terminación')] },
  { id: 603, name: tr(locale, 'Bolsas e acessórios', 'Bolsos y accesorios'), status: false, apply_to_store: 'products', created_at: isoDaysAgo(20), rating_avg: null, evaluations_count: 0, qty_applies: 1, characteristics: [tr(locale, 'Qualidade', 'Calidad'), tr(locale, 'Tamanho', 'Tamaño')] },
];

/* ---------- Captura de leads ---------- */

const LEADS = (locale) => [
  [tr(locale, 'Roleta de boas-vindas', 'Ruleta de bienvenida'), 'coupons_roulette', true, 'after_while', null, null, 1284, 60],
  [tr(locale, 'Cupom de primeira compra', 'Cupón de primera compra'), 'coupon_popup', true, 'on_close_site', null, null, 742, 45],
  [tr(locale, 'Baralho Black Friday', 'Baraja Black Friday'), 'coupons_deck', true, 'on_visit_page', isoDaysAgo(10), isoDaysAgo(-10), 318, 12],
  [tr(locale, 'Cupom lateral coleção verão', 'Cupón lateral colección verano'), 'fixed_lateral_coupon', false, 'after_while', null, null, 96, 30],
  [tr(locale, 'Presente no carrinho', 'Regalo en el carrito'), 'surprise_coupon', true, 'on_purchase_product', null, null, 154, 20],
].map(([name, type, status, trigger, start, end, count, days], index) => ({
  id: 7101 + index,
  id_user: 900001,
  id_customer_group: null,
  name,
  type,
  status,
  trigger,
  start_at: start,
  end_at: end,
  count,
  created_at: isoDaysAgo(days),
}));

const LEAD_COUPONS = [
  { id: 9101, code: 'BEMVINDA10', type: 'percentage', value: 10, probability: 40, is_jackpot: false },
  { id: 9102, code: 'FLORESCER15', type: 'percentage', value: 15, probability: 30, is_jackpot: false },
  { id: 9103, code: 'FRETEGRATIS', type: 'shipping', value: 0, probability: 25, is_jackpot: false },
  { id: 9104, code: 'SORTE25', type: 'percentage', value: 25, probability: 5, is_jackpot: true },
  { id: 9105, code: 'VOLTE20', type: 'absolute', value: 20, probability: null, is_jackpot: false },
];

function leadDetail(id, locale) {
  const row = LEADS(locale).find((item) => String(item.id) === String(id)) ?? LEADS(locale)[0];
  const coupons = row.type === 'coupons_roulette' ? LEAD_COUPONS.slice(0, 4)
    : row.type === 'coupons_deck' ? LEAD_COUPONS.slice(0, 3).map((coupon) => ({ ...coupon, probability: null, is_jackpot: false }))
    : [{ ...LEAD_COUPONS[0], probability: null }];
  return {
    lead_capture: {
      ...row,
      trigger_delay: row.trigger === 'after_while' ? '00:00:10' : null,
      apply_to_store: row.trigger === 'on_purchase_product' ? 'all' : null,
      text_color: '#FFFFFF',
      primary_color: '#C2416B',
      secondary_color: '#FDF2F5',
      collect_phone: true,
      collect_birthday: false,
      page_urls: row.trigger === 'on_visit_page' ? ['https://lojaflorescer.com.br/black-friday'] : [],
      coupons: coupons.map((coupon) => ({ ...coupon, description: coupon.code })),
      products: [],
      categories: [],
    },
  };
}

/* ---------- Guia de medidas ---------- */

const GUIDE_SIZE_NAMES = {
  dresses: ['PP', 'P', 'M', 'G', 'GG', 'G1', 'G2', 'G3'],
  simple_tshirt: ['PP', 'P', 'M', 'G', 'GG', 'G1'],
  pants: ['36', '38', '40', '42', '44', '46'],
  shoes: ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43'],
  skirts: ['PP', 'P', 'M', 'G', 'GG'],
};
const GUIDE_ROWS = (locale) => [
  [tr(locale, 'Vestidos · Feminino', 'Vestidos · Femenino'), 'female', 'dresses', 'regular', 'categories', 1, true, 8],
  [tr(locale, 'Blusas · Feminino', 'Blusas · Femenino'), 'female', 'simple_tshirt', 'regular', 'categories', 2, true, 6],
  [tr(locale, 'Calças · Feminino', 'Pantalones · Femenino'), 'female', 'pants', 'slim', 'products', 6, true, 6],
  [tr(locale, 'Calçados · Unissex', 'Calzado · Unisex'), 'unisex', 'shoes', 'regular', 'products', 3, true, 10],
  [tr(locale, 'Saias · Feminino', 'Faldas · Femenino'), 'female', 'skirts', 'regular', 'all', 0, false, 5],
].map(([name, gender, type, model, apply, count, status, sizes], index) => ({
  id: 8201 + index,
  name,
  status,
  gender,
  type,
  model,
  apply_to_store: apply,
  sizes_count: sizes,
  apply_count: count,
  sizes: GUIDE_SIZE_NAMES[type].slice(0, sizes).map((size, position) => ({ id: index * 100 + position, id_measurement_guide: 8201 + index, size })),
  created_at: isoDaysAgo(80 - index * 12),
}));

const DRESS_SIZES = [
  ['PP', [78, 82], [58, 62], [84, 88], [84, 86]],
  ['P', [82, 86], [62, 66], [88, 92], [86, 88]],
  ['M', [86, 90], [66, 70], [92, 96], [88, 90]],
  ['G', [90, 94], [70, 74], [96, 100], [90, 92]],
  ['GG', [94, 98], [74, 78], [100, 104], [92, 94]],
].map(([size, bust, waist, hip, length], index) => ({ id: 900 + index, size, bust, waist, hip, length }));

const guidesModule = {
  primary_color: '#C2416B',
  secondary_color: '#FFFFFF',
  text_color: '#FFFFFF',
  theme: null,
  align: 'left',
  hide_product_list: false,
  hide_product_page: false,
  product_position: 'after_variations',
  button_bold: true,
  icon_only: false,
};

function guideDetail(id, locale) {
  const row = GUIDE_ROWS(locale).find((item) => String(item.id) === String(id)) ?? GUIDE_ROWS(locale)[0];
  return {
    guide: {
      id: row.id,
      name: GUIDE_ROWS(locale)[0].name,
      status: true,
      gender: 'female',
      type: 'dresses',
      model: 'regular',
      value_mode: 'range',
      measure_target: 'body',
      note: tr(locale, 'Tecido com elastano, veste justo. Na dúvida entre dois tamanhos, escolha o maior.', 'Tela con elastano, queda ajustada. Si dudas entre dos tallas, elige la más grande.'),
      international: false,
      image: null,
      image_mobile: null,
      video: null,
      columns: [{ key: 'bust' }, { key: 'waist' }, { key: 'hip' }, { key: 'length' }],
      apply_to_store: 'categories',
      sizes: DRESS_SIZES,
      products: [],
      categories: [{ id: 301, name: 'Vestidos' }],
    },
  };
}

const GARMENTS = {
  simple_tshirt: ['Blusas em geral (camisetas, regatas, blazers)', 'Blusas en general (camisetas, musculosas, blazers)'],
  pants: ['Calças', 'Pantalones'],
  shorts: ['Shorts / Bermudas', 'Shorts / Bermudas'],
  dresses: ['Vestidos', 'Vestidos'],
  skirts: ['Saias', 'Faldas'],
  shoes: ['Calçados', 'Calzado'],
  underwear: ['Roupas íntimas', 'Ropa interior'],
  coats: ['Casacos / Jaquetas', 'Abrigos / Chaquetas'],
  jumpsuits: ['Macacões / Macaquinhos', 'Monos / Enteritos'],
  sets: ['Conjuntos', 'Conjuntos'],
  accessories: ['Acessórios', 'Accesorios'],
  shirts: ['Camisas sociais', 'Camisas de vestir'],
  bras: ['Sutiãs', 'Sujetadores'],
  swimwear: ['Moda praia', 'Moda de playa'],
  maternity: ['Gestante', 'Maternidad'],
  kids_age: ['Infantil por idade', 'Infantil por edad'],
  custom: ['Personalizado', 'Personalizado'],
};
const GARMENTS_BY_GENDER = {
  female: ['simple_tshirt', 'pants', 'shorts', 'dresses', 'skirts', 'shoes', 'underwear', 'coats', 'jumpsuits', 'sets', 'accessories', 'shirts', 'bras', 'swimwear', 'maternity', 'custom'],
  male: ['simple_tshirt', 'pants', 'shorts', 'shoes', 'underwear', 'coats', 'jumpsuits', 'sets', 'accessories', 'shirts', 'swimwear', 'custom'],
  unisex: ['simple_tshirt', 'pants', 'shorts', 'shoes', 'coats', 'jumpsuits', 'sets', 'accessories', 'shirts', 'swimwear', 'custom'],
  kids: ['simple_tshirt', 'pants', 'shorts', 'dresses', 'skirts', 'shoes', 'underwear', 'coats', 'jumpsuits', 'sets', 'accessories', 'shirts', 'swimwear', 'kids_age', 'custom'],
};
const FITS = [['Skinny', 'Skinny', 0], ['Slim', 'Slim', 2.5], ['Padrão', 'Estándar', 5], ['Largo', 'Holgado', 7.5], ['Oversized', 'Oversized', 10]];

function guideReference(body, locale) {
  const type = body?.type || 'dresses';
  const dresses = type === 'dresses' || type === 'custom' || !['shoes'].includes(type);
  return {
    type,
    label: tr(locale, ...GARMENTS[type] ?? GARMENTS.dresses),
    gender: body?.gender || 'female',
    model: 5,
    models: FITS.map(([pt, es, value]) => ({ label: tr(locale, pt, es), value })),
    measurements: type === 'shoes' ? ['foot_length'] : type === 'custom' ? [] : ['bust', 'waist', 'hip', 'length'],
    sizes: type === 'custom' ? [] : dresses
      ? DRESS_SIZES.map(({ id, ...size }) => size)
      : [34, 35, 36, 37, 38, 39, 40].map((size, index) => ({ size: String(size), foot_length: [21.5 + index * 0.7, 22 + index * 0.7] })),
  };
}

/* ---------- Provador virtual ---------- */

const TRY_ON_GROUPS = [
  ['makeup', 'Maquiagem', 'Maquillaje', [['makeup_lipstick', 'Batom', 'Labial'], ['makeup_lip_gloss', 'Gloss', 'Brillo labial'], ['makeup_blush', 'Blush', 'Rubor'], ['makeup_eyeshadow', 'Sombra', 'Sombra']]],
  ['accessory', 'Acessórios', 'Accesorios', [['accessory_earrings', 'Brincos', 'Aretes'], ['accessory_glasses', 'Óculos', 'Gafas'], ['accessory_necklace', 'Colares e chokers', 'Collares y gargantillas'], ['accessory_bag', 'Bolsas', 'Bolsos']]],
  ['fashion', 'Moda', 'Moda', [['fashion_top', 'Blusas, camisas e jaquetas', 'Blusas, camisas y chaquetas'], ['fashion_bottom', 'Calças, saias e shorts', 'Pantalones, faldas y shorts'], ['fashion_dress', 'Vestidos e macacões', 'Vestidos y monos']]],
  ['beachwear', 'Moda praia', 'Moda de playa', [['beachwear_bikini', 'Biquínis', 'Bikinis'], ['beachwear_swimsuit', 'Maiôs', 'Trajes de baño enteros']]],
  ['shoes', 'Calçados', 'Calzado', [['shoes_sandals', 'Sandálias', 'Sandalias'], ['shoes_sneakers', 'Tênis', 'Zapatillas']]],
  ['decor', 'Decoração', 'Decoración', [['decor_wall_art', 'Quadros e pôsteres', 'Cuadros y pósters'], ['decor_cushion', 'Almofadas', 'Cojines']]],
];
const tryOnCategories = (locale) => ({
  categories: TRY_ON_GROUPS.map(([key, pt, es, items]) => ({
    key,
    label: tr(locale, pt, es),
    items: items.map(([value, ipt, ies]) => ({ value, label: tr(locale, ipt, ies) })),
  })),
});
function tryOnMeta(value, locale) {
  for (const [key, pt, es, items] of TRY_ON_GROUPS) {
    const item = items.find(([itemValue]) => itemValue === value);
    if (item) return { value, label: tr(locale, item[1], item[2]), group: { key, label: tr(locale, pt, es) } };
  }
  return null;
}

const TASTERS = (locale) => [
  [tr(locale, 'Vestidos da coleção verão', 'Vestidos de la colección verano'), 'fashion_dress', 0, 2, 0, 1386, true],
  [tr(locale, 'Blusas e camisas', 'Blusas y camisas'), 'fashion_top', 1, 0, 2, 942, true],
  [tr(locale, 'Saias e calças', 'Faldas y pantalones'), 'fashion_bottom', 3, 3, 0, 517, true],
  [tr(locale, 'Sandálias', 'Sandalias'), 'shoes_sandals', 10, 1, 0, 288, true],
  [tr(locale, 'Bolsa tiracolo', 'Bolso bandolera'), 'accessory_bag', 11, 1, 0, 64, false],
].map(([name, category, productIndex, productsCount, categoriesCount, generations, status], index) => ({
  id: 6301 + index,
  id_product: product(productIndex).id,
  name,
  category,
  category_meta: tryOnMeta(category, locale),
  status,
  product: categoriesCount ? null : { id: 100 + index, id_product: product(productIndex).id, name: product(productIndex).name, handle: product(productIndex).url.split('/').pop(), image: product(productIndex).image },
  products_count: productsCount,
  categories_count: categoriesCount,
  generations_count: generations,
  created_at: isoDaysAgo(70 - index * 10),
}));

const tasterModule = (locale) => ({
  theme_type: 'manual',
  theme: null,
  primary_color: '#C2416B',
  secondary_color: '#7C3AED',
  text_color: '#FFFFFF',
  image: null,
  button_text: null,
  button_icon: '1',
  button_width: 'auto',
  button_radius: '9999px',
  term: null,
  store: STORE,
});

function tasterDetail(id, locale) {
  const row = TASTERS(locale).find((item) => String(item.id) === String(id)) ?? TASTERS(locale)[0];
  const picked = [0, 4].slice(0, Math.max(1, row.products_count)).map((index) => product(index));
  return {
    virtual_try_on: {
      id: row.id,
      name: row.name,
      gender: 'female',
      category: row.category,
      id_product: row.id_product,
      product: row.product,
      products: row.categories_count ? [] : picked.map((item) => ({ id_product: item.id, name: item.name, image: item.image })),
      categories: row.categories_count ? [{ id: 302, name: 'Blusas' }, { id: 303, name: 'Camisas' }] : [],
      product_details: null,
      extra_characteristics: null,
      status: row.status,
      related: [],
      created_at: row.created_at,
      updated_at: row.created_at,
    },
  };
}

/* ---------- Métricas de cada ferramenta (GET /stats/conversion/<ferramenta>) ---------- */

/** 30 dias de números que sobem e descem como numa loja de verdade */
function points(seed, base, spread, round = 0) {
  const random = seeded(seed);
  return Array.from({ length: 30 }, (_, index) => {
    const value = base + (random() - 0.4) * spread + index * spread * 0.01;
    return [dateDaysAgo(29 - index), Number(Math.max(0, value).toFixed(round))];
  });
}
const kpi = (key, format, current, previous, extra = {}) => ({ key, format, current, previous, ...extra });

function toolReport(feature, locale) {
  const base = { feature, kpis: [], series: [], lift: [], funnel: [], breakdown: null, rankings: [] };
  switch (feature) {
    case 'warn_me':
      return {
        ...base,
        kpis: [kpi('subscribers', 'count', 312, 268), kpi('notified', 'count', 187, 150), kpi('recovered_revenue', 'money', 9874.3, 7420.8), kpi('orders', 'count', 52, 41), kpi('purchase_rate', 'percent', 27.8, 27.3)],
        series: [{ key: 'subscribers', format: 'count', points: points(21, 10, 8) }, { key: 'recovered_revenue', format: 'money', points: points(22, 330, 260, 2) }],
        funnel: [{ key: 'subscribed', value: 312 }, { key: 'notified', value: 187 }, { key: 'purchased', value: 52 }],
        rankings: [
          { key: 'top_products', columns: [{ key: 'product', format: 'text' }, { key: 'subscribers', format: 'count' }, { key: 'notified', format: 'count' }, { key: 'purchased', format: 'count' }, { key: 'recovered_revenue', format: 'money' }],
            rows: [[0, 64, 41, 14, 2658.6], [3, 48, 30, 9, 1258.1], [10, 37, 25, 8, 1599.2], [2, 29, 19, 6, 959.4], [8, 22, 12, 5, 349.5]].map(([index, s, n, p, r]) => ({ product: product(index).name, subscribers: s, notified: n, purchased: p, recovered_revenue: r })) },
          { key: 'revenue_by_channel', columns: [{ key: 'channel', format: 'text' }, { key: 'orders', format: 'count' }, { key: 'revenue', format: 'money' }],
            rows: [{ channel: 'email', orders: 38, revenue: 7210.5 }, { channel: 'automation', orders: 14, revenue: 2663.8 }] },
          { key: 'waiting_restock', columns: [{ key: 'product', format: 'text' }, { key: 'waiting', format: 'count' }, { key: 'potential_revenue', format: 'money' }],
            rows: WARNS.slice(0, 5).map((row) => ({ product: row.name, waiting: row.total, potential_revenue: Math.round(row.total * PRODUCTS.find((item) => item.id === row.id_product).price * 100) / 100 })) },
        ],
      };
    case 'evaluations':
      return {
        ...base,
        kpis: [kpi('reviews', 'count', 214, 176), kpi('rating', 'rating', 4.7, 4.6), kpi('response_rate', 'percent', 23.4, 20.1), kpi('reward_revenue', 'money', 6380.4, 4910.2)],
        series: [{ key: 'reviews', format: 'count', points: points(31, 7, 6) }, { key: 'rating', format: 'rating', points: points(32, 4.6, 0.5, 1).map(([day, value]) => [day, Math.min(5, value)]) }],
        funnel: [{ key: 'requested', value: 915 }, { key: 'reviewed', value: 214 }, { key: 'with_media', value: 63 }],
        breakdown: { key: 'rating_distribution', format: 'count', chart: 'bar', items: [['stars_5', 158], ['stars_4', 37], ['stars_3', 11], ['stars_2', 5], ['stars_1', 3]].map(([label, value]) => ({ label, value })) },
        rankings: [
          { key: 'top_products', columns: [{ key: 'product', format: 'text' }, { key: 'reviews', format: 'count' }, { key: 'rating', format: 'rating' }, { key: 'with_media', format: 'count' }],
            rows: [[0, 46, 4.9, 18], [1, 33, 4.8, 9], [2, 28, 4.5, 6], [10, 21, 4.7, 7], [3, 17, 4.9, 5]].map(([index, r, a, m]) => ({ product: product(index).name, reviews: r, rating: a, with_media: m })) },
          { key: 'channels', columns: [{ key: 'channel', format: 'text' }, { key: 'requested', format: 'count' }, { key: 'reviews', format: 'count' }, { key: 'response_rate', format: 'percent' }],
            rows: [{ channel: 'email', requested: 862, reviews: 188, response_rate: 21.8 }, { channel: 'whatsapp', requested: 53, reviews: 26, response_rate: 49.1 }] },
        ],
      };
    case 'leads':
      return {
        ...base,
        kpis: [kpi('leads', 'count', 846, 702), kpi('lead_buyers', 'count', 139, 104), kpi('lead_revenue', 'money', 24860.7, 18120.3), kpi('lead_conversion', 'percent', 16.4, 14.8)],
        series: [{ key: 'leads', format: 'count', points: points(41, 28, 16) }, { key: 'lead_revenue', format: 'money', points: points(42, 820, 560, 2) }],
        funnel: [{ key: 'captured', value: 846 }, { key: 'first_purchase', value: 139 }, { key: 'second_purchase', value: 31 }],
        breakdown: { key: 'capture_types', format: 'count', chart: 'donut', items: [['coupons_roulette', 412], ['coupon_popup', 236], ['coupons_deck', 118], ['surprise_coupon', 52], ['fixed_lateral_coupon', 28]].map(([label, value]) => ({ label, value })) },
        rankings: [
          { key: 'top_captures', columns: [{ key: 'capture', format: 'text' }, { key: 'leads', format: 'count' }, { key: 'lead_buyers', format: 'count' }, { key: 'lead_conversion', format: 'percent' }, { key: 'lead_revenue', format: 'money' }],
            rows: LEADS(locale).slice(0, 4).map((row, index) => ({ capture: row.name, leads: [412, 236, 118, 28][index], lead_buyers: [71, 39, 22, 3][index], lead_conversion: [17.2, 16.5, 18.6, 10.7][index], lead_revenue: [12840.2, 6930.1, 4380.5, 710.0][index] })) },
        ],
      };
    case 'measurement_guide':
      return {
        ...base,
        kpis: [kpi('orders', 'count', 143, 118), kpi('revenue', 'money', 27410.6, 21980.4)],
        series: [{ key: 'orders', format: 'count', points: points(51, 4.5, 4) }, { key: 'revenue', format: 'money', points: points(52, 900, 700, 2) }],
        lift: [{ key: 'ticket', format: 'money', with: 191.68, without: 158.42 }, { key: 'items_per_order', format: 'ratio', with: 1.8, without: 1.4 }],
      };
    case 'virtual_try_on':
      return {
        ...base,
        kpis: [kpi('try_ons', 'count', 1874, 1402), kpi('shoppers', 'count', 963, 741), kpi('orders', 'count', 118, 86), kpi('revenue', 'money', 23620.9, 16480.3)],
        series: [{ key: 'try_ons', format: 'count', points: points(61, 60, 34) }, { key: 'revenue', format: 'money', points: points(62, 780, 520, 2) }],
        lift: [{ key: 'ticket', format: 'money', with: 200.18, without: 158.9 }],
        funnel: [{ key: 'shoppers', value: 963 }, { key: 'purchased', value: 118 }],
        breakdown: { key: 'try_on_ratings', format: 'count', chart: 'bar', items: [['stars_5', 612], ['stars_4', 241], ['stars_3', 74], ['stars_2', 21], ['stars_1', 15]].map(([label, value]) => ({ label, value })) },
        rankings: [
          { key: 'top_products', columns: [{ key: 'product', format: 'text' }, { key: 'try_ons', format: 'count' }, { key: 'rating', format: 'rating' }],
            rows: [[0, 486, 4.8], [4, 312, 4.6], [1, 264, 4.7], [3, 198, 4.5], [10, 141, 4.4]].map(([index, t, r]) => ({ product: product(index).name, try_ons: t, rating: r })) },
        ],
      };
    default:
      return null;
  }
}

/* ---------- Produtos, categorias e cupons (versão mínima; a da conversao-ofertas vence) ---------- */

const CATEGORIES = ['Vestidos', 'Blusas', 'Camisas', 'Calças', 'Saias', 'Calçados', 'Bolsas', 'Coleção Verão'].map((name, index) => ({ id: 301 + index, name }));

export const routes = [
  // Avise-me
  ['GET', /^\/warnme$/, ({ query }) => warnList(query)],
  ['GET', /^\/warnme\/settings$/, ({ locale }) => warnSettings(locale)],
  ['POST', /^\/warnme\/customers$/, ({ body }) => warnCustomers(body)],

  // Avaliações
  ['GET', /^\/evaluations$/, ({ query, locale }) => evaluationList(query, locale)],
  ['GET', /^\/evaluations\/settings$/, ({ locale }) => evaluationSettings(locale)],
  ['GET', /^\/evaluations\/characteristic-groups$/, ({ locale }) => ({ groups: GROUPS(locale).map(({ characteristics, ...group }) => group) })],
  ['GET', /^\/evaluations\/characteristic-groups\/details\/(\d+)$/, ({ match, locale }) => {
    const group = GROUPS(locale).find((item) => String(item.id) === match[1]) ?? GROUPS(locale)[0];
    return { details: { id: group.id, name: group.name, status: group.status, rating_avg: group.rating_avg, characteristics: group.characteristics.map((name, index) => ({ id: group.id * 10 + index, name, rating_avg: [4.8, 4.6, 4.7][index] ?? 4.5 })) } };
  }],
  ['GET', /^\/evaluations\/characteristic-groups\/(\d+)$/, ({ match, locale }) => {
    const group = GROUPS(locale).find((item) => String(item.id) === match[1]) ?? GROUPS(locale)[0];
    return { group: { id: group.id, name: group.name, status: group.status, apply_to_store: group.apply_to_store, characteristics: group.characteristics.map((name, index) => ({ id: group.id * 10 + index, name })), categories: group.apply_to_store === 'categories' ? CATEGORIES.slice(0, 3) : [], products: group.apply_to_store === 'products' ? [{ id: product(10).id, name: product(10).name }] : [] } };
  }],
  ['GET', /^\/evaluations\/characteristics$/, ({ locale }) => ({ characteristics: GROUPS(locale).flatMap((group) => group.characteristics.map((name, index) => ({ id: group.id * 10 + index, name, group: { id: group.id, name: group.name, status: group.status } }))) })],
  ['GET', /^\/evaluations\/characteristics\/(\d+)$/, ({ match, locale }) => ({ id_product: Number(match[1]), characteristics: GROUPS(locale)[0].characteristics.map((name, index) => ({ id: 6010 + index, name })) })],
  ['GET', /^\/evaluations\/(\d+)$/, ({ match, locale }) => evaluationDetail(match[1], locale)],

  // Captura de leads
  ['GET', /^\/leads$/, ({ query, locale }) => {
    const rows = sorted(LEADS(locale), query, { count: (row) => row.count, name: (row) => row.name, created_at: (row) => row.created_at });
    const page = paginate(rows, query);
    return { data: { leads: page.data, status: 'active' }, meta: page.meta };
  }],
  ['GET', /^\/leads\/(\d+)$/, ({ match, locale }) => leadDetail(match[1], locale)],

  // Guia de medidas
  ['GET', /^\/measurement_guide$/, ({ query, locale }) => {
    const page = paginate(GUIDE_ROWS(locale), query);
    return { data: { guides: page.data, status: 'active', module: guidesModule }, meta: page.meta };
  }],
  ['GET', /^\/measurement_guide\/categories$/, ({ query, locale }) => (GARMENTS_BY_GENDER[query.get('gender')] ?? GARMENTS_BY_GENDER.female).map((value) => ({ value, label: tr(locale, ...GARMENTS[value]) }))],
  ['POST', /^\/measurement_guide\/categories\/details$/, ({ body, locale }) => guideReference(body, locale)],
  ['GET', /^\/measurement_guide\/store_sizes$/, () => ({ sizes: [['P', 9], ['M', 9], ['G', 8], ['PP', 6], ['GG', 6], ['36', 3], ['38', 3]].map(([size, products]) => ({ size, products })) })],
  ['GET', /^\/measurement_guide\/(\d+)\/stats$/, () => ({ stats: { days: 30, opens: 1462, choices: 418, sizes: [['M', 156], ['P', 118], ['G', 84], ['GG', 36], ['PP', 24]].map(([size, count]) => ({ size, count })) } })],
  ['GET', /^\/measurement_guide\/(\d+)\/product_sizes$/, () => ({ sizes: [] })],
  ['GET', /^\/measurement_guide\/(\d+)$/, ({ match, locale }) => guideDetail(match[1], locale)],

  // Provador virtual
  ['GET', /^\/virtual_try_on$/, ({ query, locale }) => {
    const rows = sorted(TASTERS(locale), query, { uses: (row) => row.generations_count, name: (row) => row.name, created_at: (row) => row.created_at });
    const page = paginate(rows, query);
    return { data: { virtual_try_on: page.data, status: 'active', module: tasterModule(locale) }, meta: page.meta };
  }],
  ['GET', /^\/virtual_try_on\/categories$/, ({ locale }) => tryOnCategories(locale)],
  ['GET', /^\/virtual_try_on\/(\d+)$/, ({ match, locale }) => tasterDetail(match[1], locale)],

  // Métricas das ferramentas desta área
  ['GET', /^\/stats\/conversion\/(warn_me|evaluations|leads|measurement_guide|virtual_try_on)$/, ({ match, locale }) => toolReport(match[1], locale)],

  // Buscas dos seletores (só se a conversao-ofertas ainda não as tiver)
  ['POST', /^\/products\/search$/, ({ body }) => {
    const q = String(body?.q ?? '').toLowerCase();
    return { products: PRODUCTS.filter((item) => item.name.toLowerCase().includes(q)).map((item) => ({ id: item.id, name: item.name, image: item.image })) };
  }],
  ['POST', /^\/products\/categories\/search$/, ({ body }) => {
    const q = String(body?.q ?? '').toLowerCase();
    return { categories: CATEGORIES.filter((item) => item.name.toLowerCase().includes(q)) };
  }],
  ['POST', /^\/coupons\/search$/, ({ body }) => {
    const q = String(body?.q ?? '').toLowerCase();
    return { coupons: LEAD_COUPONS.filter((item) => item.code.toLowerCase().includes(q)).map(({ id, code, type, value }) => ({ id, code, type, value })) };
  }],
];
