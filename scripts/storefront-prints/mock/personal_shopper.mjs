// Rotas da API que o widget de personal_shopper chama na loja. A resposta do assistente sai do texto
// que a cliente mandou: produtos para a ocasião, looks, o tamanho pelas medidas, a política de troca
// e o pedido (que só aparece depois do e-mail confirmado).
import { catalog, formatPrice, productById, productPath } from '../store/catalog.mjs';

const STORE_URL = 'https://lojaflorescer.com.br';
const SESSION = 'conversa-flr-1';
const IMAGE_HOST = 'https://static.cashing.com.br/_print/produtos/';

// Nota e estoque baixo de alguns produtos, como o back manda no card
const RATINGS = { 5001: { average: 4.8, count: 32 }, 5004: { average: 4.6, count: 18 } };
const UNITS_LEFT = { 5004: 2 };

const t = (locale, pt, es) => (locale === 'es' ? es : pt);

/** O produto como o back manda no card do chat: preço já formatado, endereço e foto absolutos */
function shopperProduct(id, locale) {
  const product = productById(id, locale);
  const discount = product.compareAt ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100) : null;
  return {
    name: product.name,
    price: formatPrice(product.price, locale),
    price_before_discount: product.compareAt ? formatPrice(product.compareAt, locale) : null,
    url: `${STORE_URL}${productPath(product, locale)}`,
    image: `${IMAGE_HOST}${id}.svg`,
    discount_percent: discount,
    units_left: UNITS_LEFT[id] ?? null,
    rating: RATINGS[id] ?? null,
  };
}

function look(title, ids, locale) {
  const total = ids.reduce((sum, id) => sum + productById(id, locale).price, 0);
  return { title, products: ids.map((id) => shopperProduct(id, locale)), total: formatPrice(total, locale) };
}

/** O formulário "Descubra seu tamanho" do Vestido Midi Floral (o guia de medidas dele) */
export function sizeFinder(locale) {
  return {
    product_id: '5001',
    product_name: productById(5001, locale).name,
    gender: 'female',
    fields: [
      { key: 'bust', label: 'Busto', unit: 'cm' },
      { key: 'waist', label: 'Cintura', unit: 'cm' },
      { key: 'hip', label: t(locale, 'Quadril', 'Cadera'), unit: 'cm' },
    ],
  };
}

const reply = (fields) => ({
  text: null,
  products: [],
  options: [],
  link: null,
  verify_email: false,
  size_finder: null,
  looks: [],
  try_on: null,
  ...fields,
});

export const SUGGESTIONS = {
  pt: ['Quero uma roupa para casamento de dia', 'Qual o prazo de entrega?', 'Como faço uma troca?'],
  es: ['Busco ropa para una boda de día', '¿Cuánto tarda el envío?', '¿Cómo hago un cambio?'],
};

export const ORDER_QUESTION = { pt: 'Onde está o meu pedido?', es: '¿Dónde está mi pedido?' };

/** A resposta do assistente para cada pergunta dos prints */
function answer(text, locale, calls) {
  const lower = text.toLowerCase();
  if (/casamento|boda/.test(lower)) {
    return reply({
      text: t(
        locale,
        'Para casamento de dia, tecidos leves e cores claras funcionam muito bem. Separei três opções que estão em estoque:',
        'Para una boda de día, las telas livianas y los colores claros funcionan muy bien. Elegí tres opciones que están en stock:',
      ),
      products: [5001, 5004, 5002].map((id) => shopperProduct(id, locale)),
      options: t(locale, ['Monte um look com o vestido', 'Qual o meu tamanho?'], ['Arma un look con el vestido', '¿Cuál es mi talla?']),
    });
  }
  if (/look/.test(lower)) {
    return reply({
      text: t(locale, 'Montei dois looks com o **Vestido Midi Floral** e peças que combinam com ele:', 'Armé dos looks con el **Vestido Midi Floral** y prendas que combinan con él:'),
      looks: [
        look(t(locale, 'Casamento ao ar livre', 'Boda al aire libre'), [5001, 5011, 5012], locale),
        look(t(locale, 'Fim de tarde', 'Atardecer'), [5001, 5007, 5011], locale),
      ],
    });
  }
  if (/medidas/.test(lower)) {
    return reply({
      text: t(
        locale,
        'Pelas suas medidas, o seu tamanho no **Vestido Midi Floral** é o **M**. O busto e a cintura ficam no meio da faixa do M, e a saia é solta do quadril para baixo, então ele veste confortável.',
        'Según tus medidas, tu talla del **Vestido Midi Floral** es la **M**. El busto y la cintura quedan en el medio del rango de la M, y la falda es suelta desde la cadera, así que te va a quedar cómodo.',
      ),
      options: t(locale, ['Monte um look com o vestido', 'Como faço uma troca?'], ['Arma un look con el vestido', '¿Cómo hago un cambio?']),
    });
  }
  if (/troca|cambio/.test(lower)) {
    return reply({
      text: t(
        locale,
        'Você tem **30 dias** depois de receber o pedido para trocar, com a peça sem uso e com a etiqueta. A primeira troca é grátis: é só pedir pela sua conta na loja.',
        'Tienes **30 días** después de recibir el pedido para cambiarlo, con la prenda sin uso y con la etiqueta. El primer cambio es gratis: solo tienes que pedirlo desde tu cuenta en la tienda.',
      ),
    });
  }
  if (/pedido/.test(lower)) {
    const verified = calls.some((call) => call.path.endsWith('/personal_shopper/verify/confirm'));
    if (!verified) {
      return reply({
        text: t(
          locale,
          'Posso ver isso para você! Para proteger os seus dados, preciso confirmar o seu e-mail antes.',
          '¡Puedo verlo por ti! Para proteger tus datos, primero necesito confirmar tu e-mail.',
        ),
        verify_email: true,
      });
    }
    return reply({
      text: t(
        locale,
        'Encontrei! O seu pedido **#1042** (Vestido Midi Floral, tamanho M) saiu para entrega hoje e chega em até **2 dias úteis**.',
        '¡Lo encontré! Tu pedido **#1042** (Vestido Midi Floral, talla M) salió para entrega hoy y llega en hasta **2 días hábiles**.',
      ),
      link: { label: t(locale, 'Acompanhar a entrega', 'Seguir la entrega'), url: `${STORE_URL}/account/orders/1042` },
    });
  }
  if (/prazo|envío|envio/.test(lower)) {
    return reply({
      text: t(
        locale,
        'O prazo depende do seu CEP: para capitais do Sudeste, a entrega leva de **2 a 4 dias úteis**. Acima de **R$ 299** o frete é grátis.',
        'El plazo depende de tu código postal: en las capitales, la entrega tarda de **2 a 4 días hábiles**. Con compras desde **$ 299** el envío es gratis.',
      ),
    });
  }
  return reply({ text: t(locale, 'Posso te ajudar a achar produtos, montar looks ou ver o seu pedido.', 'Puedo ayudarte a encontrar productos, armar looks o ver tu pedido.') });
}

export function shopperConfig(locale, overrides = {}) {
  return {
    name: 'Flora',
    greeting: '',
    placeholder: '',
    suggestions: SUGGESTIONS[locale],
    color: '#2B2622',
    secondary_color: '#DBC392',
    text_color: '#FFFFFF',
    store_name: 'Loja Florescer',
    lead: { timing: 'after_first_reply', fields: { name: 'off', email: 'off', phone: 'off' } },
    size_invite: true,
    launcher_type: 'input',
    launcher_style: 'solid',
    ...overrides,
  };
}

/** As fotos dos produtos nos cards do chat: as mesmas da vitrine (desenhadas, sem rede) */
export async function drawProductImages(page) {
  const images = Object.fromEntries(catalog('pt').map((product) => [product.id, product.image]));
  await page.route(`${IMAGE_HOST}**`, (route) => {
    const id = route.request().url().match(/(\d+)\.svg/)?.[1];
    const body = Buffer.from((images[id] ?? '').split(',')[1] ?? '', 'base64');
    return route.fulfill({ status: 200, contentType: 'image/svg+xml', body });
  });
}

export const routes = {
  'POST /api/personal_shopper': ({ locale }) => ({ data: { personal_shopper: shopperConfig(locale) } }),
  'POST /api/personal_shopper/size_finder': ({ locale, body }) => ({
    data: { size_finder: String(body.product_id) === '5001' ? sizeFinder(locale) : null },
  }),
  'POST /api/personal_shopper/messages': ({ locale, body, calls }) => ({
    data: { session: SESSION, transcript: null, reply: answer(String(body.text ?? ''), locale, calls) },
  }),
  'POST /api/personal_shopper/history': () => ({
    data: { session: SESSION, verified: false, photo_consent: false, lead: { name: null, email: null, phone: null }, messages: [] },
  }),
  'POST /api/personal_shopper/lead': ({ body }) => ({
    data: { session: SESSION, lead: { name: body.name ?? null, email: body.email ?? null, phone: body.phone ?? null } },
  }),
  'POST /api/personal_shopper/verify': () => ({ data: { sent: true } }),
  'POST /api/personal_shopper/verify/confirm': () => ({ data: { verified: true } }),
  'POST /api/personal_shopper/events': () => ({ data: { ok: true } }),
  'POST /api/personal_shopper/clear': () => ({ data: { ok: true } }),
};
