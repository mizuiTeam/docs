// Rotas simuladas da área: pos-venda-campanhas (mensagens prontas, campanhas, pesquisas e
// descadastramentos). As mensagens prontas são usadas por várias áreas: a lista e o detalhe
// ficam completos aqui.
import { paginate } from '../router.mjs';
import { CUSTOMERS, DEMO, isoDaysAgo } from '../data.mjs';
import { routes as conversas, WHATSAPP_NUMBERS as CONVERSAS_NUMBERS } from './conversas.mjs';
import { routes as clientesMetricas } from './clientes-metricas.mjs';
import { routes as conversaoOfertas } from './conversao-ofertas.mjs';

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);

/**
 * Uma rota de reserva: canais, segmentações e cupons têm outro dono. Se a área dona já simula o caminho,
 * a resposta é a dela; senão, vale esta versão mínima.
 */
const OWNED_ELSEWHERE = () => [...conversas, ...clientesMetricas, ...conversaoOfertas];
const fallback = (verb, pattern, handler) => [verb, pattern, (ctx) => {
  const owner = OWNED_ELSEWHERE().find(([v, p]) => (v === ctx.method || v === '*') && p.test(ctx.path));
  if (owner) return owner[2]({ ...ctx, match: ctx.path.match(owner[1]) });
  return handler(ctx);
}];

/* ---------- Canais (reserva) ---------- */

// Os números são os da área de conversas (dona dos canais), quando ela já os define
export const WHATSAPP_NUMBERS = CONVERSAS_NUMBERS ?? [
  { id: 301, name: 'Loja Florescer', phone: '5511940001234', display_name: 'Loja Florescer', nickname: 'Atendimento' },
  { id: 302, name: 'Loja Florescer Vendas', phone: '5511940005678', display_name: 'Loja Florescer', nickname: 'Vendas' },
];
export const EMAIL_SENDER = { id: 501, name: 'contato@lojaflorescer.com.br', display_name: 'Loja Florescer', platform: 'email' };

/* ---------- Variáveis ---------- */

const VARIABLES = [
  ['customer_first_name', 'Primeiro nome do cliente', 'Primer nombre del cliente', 'customer', 'Mariana', true, true],
  ['customer_full_name', 'Nome completo do cliente', 'Nombre completo del cliente', 'customer', 'Mariana Costa', true, true],
  ['customer_city', 'Cidade do cliente', 'Ciudad del cliente', 'customer', 'São Paulo', true, true],
  ['order_number', 'Número do pedido', 'Número del pedido', 'order', '#10482', true, false, 'text'],
  ['order_total', 'Total do pedido', 'Total del pedido', 'order', 'R$ 329,80', true, false, 'numeric'],
  ['order_status', 'Status do pedido', 'Estado del pedido', 'order', 'Em separação', true, false, 'text'],
  ['payment_method', 'Forma de pagamento', 'Forma de pago', 'order', 'Pix', true, false, 'text'],
  ['shipping_carrier', 'Transportadora', 'Transportista', 'order', 'Correios', true, false, 'text'],
  ['tracking_number', 'Código de rastreio', 'Número de seguimiento', 'order', 'BR123456789BR', true, false, 'text'],
  ['tracking_link', 'Link de rastreio', 'Enlace de seguimiento', 'order', 'https://lojaflorescer.com.br/rastreio', true, false, 'text'],
  ['evaluation_link', 'Link de avaliação do pedido', 'Enlace de evaluación del pedido', 'order', 'https://lojaflorescer.com.br/avaliar', true, false, 'text'],
  ['checkout_link', 'Link do carrinho', 'Enlace del carrito/checkout', 'cart', 'https://lojaflorescer.com.br/carrinho', true, false, 'text'],
  ['cart_subtotal', 'Subtotal do carrinho', 'Subtotal del carrito', 'cart', 'R$ 189,90', true, false, 'numeric'],
  ['code_coupon', 'Código do cupom', 'Código del cupón', 'coupon', 'FLORESCER10', false, false, 'coupon'],
  ['value_coupon', 'Valor/percentual do cupom', 'Valor del cupón', 'coupon', '10%', false, false, 'coupon'],
  ['cashback_balance_value', 'Saldo de cashback liberado em dinheiro', 'Saldo de cashback disponible en dinero', 'cashback', 'R$ 25,00', true, true],
  ['order_cashback_value', 'Cashback do pedido em dinheiro', 'Cashback del pedido en dinero', 'cashback', 'R$ 18,90', true, true],
  ['cashback_expiration', 'Validade do cashback do pedido', 'Vencimiento del cashback del pedido', 'cashback', '20/12/2026', true, true],
  ['product_name', 'Nome do produto', 'Nombre del producto', 'product', 'Vestido Midi Floral', true, false, 'text'],
  ['product_link', 'Link do produto', 'Link del producto', 'product', 'https://lojaflorescer.com.br/produtos/vestido-midi-floral', true, false, 'text'],
  ['agent_name', 'Nome do atendente', 'Nombre del agente', 'service', 'Ana', true, true],
];

const dataOf = (kind) => {
  if (kind === 'coupon') return { type: 'dataset', endpoint: '/coupons/search', fieldKey: 'coupons', fieldLabel: 'code', fieldValue: 'id' };
  return kind ? { type: kind } : undefined;
};

function catalog(locale) {
  return VARIABLES.map(([value, pt, es, group, example, dynamic, dynamicCampaign, kind]) => ({
    value,
    text: tr(locale, pt, es),
    label: tr(locale, pt, es),
    disableButtonActions: group === 'coupon',
    group,
    example,
    dynamic,
    dynamicCampaign,
    ...(dataOf(kind) ? { data: dataOf(kind) } : {}),
    ...(value === 'value_coupon' ? { watchField: 'code_coupon' } : {}),
  }));
}

/** As variáveis que o modelo cita, no formato que o detalhe devolve */
function variablesOf(locale, body) {
  const used = [...new Set([...String(body).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]))];
  return catalog(locale)
    .filter((item) => used.includes(item.value))
    .map(({ value, label, dynamic, dynamicCampaign, data, watchField }) => ({
      variable: value, label, dynamic, dynamicCampaign, ...(data ? { data } : {}), ...(watchField ? { watchField } : {}),
    }));
}

/* ---------- Mensagens prontas ---------- */

// [id, canal, categoria, aprovação, números, campanhas, automações, dias desde a atualização]
const TEMPLATE_ROWS = [
  [1201, 'whatsapp', 'marketing', 'approved', [301, 302], 2, 0, 3],
  [1202, 'whatsapp', 'marketing', 'approved', [301], 0, 1, 12],
  [1203, 'whatsapp', 'utility', 'approved', [301], 0, 1, 20],
  [1204, 'whatsapp', 'utility', 'approved', [301], 0, 1, 26],
  [1205, 'whatsapp', 'marketing', 'pending', [301, 302], 0, 0, 0],
  [1206, 'whatsapp', 'marketing', 'rejected', [302], 0, 0, 1],
  [1207, 'whatsapp', 'marketing', 'approved', [301], 1, 0, 34],
  [1208, 'whatsapp', 'marketing', 'approved', [301], 0, 1, 41],
  [1301, 'email', 'marketing', 'approved', [501], 1, 0, 2],
  [1302, 'email', 'marketing', 'approved', [501], 0, 1, 9],
  [1303, 'email', 'utility', 'approved', [501], 0, 1, 15],
  [1304, 'email', 'marketing', 'approved', [501], 1, 0, 30],
];

const CONTENT = {
  1201: {
    name: ['Black Friday – cupom de 20%', 'Black Friday – cupón de 20%'],
    header: ['Black Friday Florescer 🌸', 'Black Friday Florescer 🌸'],
    body: [
      'Oi, {{customer_first_name}}! A Black Friday da Loja Florescer começou 🛍️\n\nUse o cupom *{{code_coupon}}* e ganhe *{{value_coupon}}* de desconto em todo o site. Válido só até domingo!',
      '¡Hola, {{customer_first_name}}! Empezó el Black Friday de Loja Florescer 🛍️\n\nUsa el cupón *{{code_coupon}}* y obtén *{{value_coupon}}* de descuento en toda la tienda. ¡Válido solo hasta el domingo!',
    ],
    footer: ['Responda SAIR para não receber mais.', 'Responde SALIR para no recibir más.'],
    buttons: [['url', 'Ver ofertas', 'Ver ofertas', `${DEMO.storeUrl}/black-friday`]],
    type: 'text',
  },
  1202: {
    name: ['Carrinho abandonado', 'Carrito abandonado'],
    body: [
      'Oi, {{customer_first_name}}! Vimos que você deixou alguns itens no carrinho 🛒\n\nO total ficou em {{cart_subtotal}} e seus produtos ainda estão separados. Que tal finalizar agora, antes que acabem?',
      '¡Hola, {{customer_first_name}}! Vimos que dejaste algunos productos en el carrito 🛒\n\nEl total quedó en {{cart_subtotal}} y tus productos todavía están reservados. ¿Qué tal si terminas la compra antes de que se agoten?',
    ],
    buttons: [['cart_url', 'Finalizar compra', 'Finalizar compra', null]],
    type: 'none',
  },
  1203: {
    name: ['Pedido enviado', 'Pedido enviado'],
    body: [
      'Oba, {{customer_first_name}}! Seu pedido {{order_number}} já está a caminho 🚚\n\nTransportadora: {{shipping_carrier}}\nCódigo de rastreio: {{tracking_number}}',
      '¡Genial, {{customer_first_name}}! Tu pedido {{order_number}} ya está en camino 🚚\n\nTransportista: {{shipping_carrier}}\nNúmero de seguimiento: {{tracking_number}}',
    ],
    buttons: [['url', 'Acompanhar entrega', 'Seguir envío', '{{tracking_link}}']],
    type: 'none',
  },
  1204: {
    name: ['Pedir avaliação', 'Pedir evaluación'],
    body: [
      'Oi, {{customer_first_name}}! Seu pedido {{order_number}} chegou? Conta pra gente o que achou ⭐ Leva menos de 1 minuto.',
      '¡Hola, {{customer_first_name}}! ¿Llegó tu pedido {{order_number}}? Cuéntanos qué te pareció ⭐ Toma menos de 1 minuto.',
    ],
    buttons: [['url', 'Avaliar pedido', 'Evaluar pedido', '{{evaluation_link}}']],
    type: 'none',
  },
  1205: {
    name: ['Aniversário – presente', 'Cumpleaños – regalo'],
    body: [
      'Feliz aniversário, {{customer_first_name}}! 🎂 Para comemorar, separamos um presente: use o cupom *{{code_coupon}}* e ganhe {{value_coupon}} na sua próxima compra.',
      '¡Feliz cumpleaños, {{customer_first_name}}! 🎂 Para celebrar, te preparamos un regalo: usa el cupón *{{code_coupon}}* y obtén {{value_coupon}} en tu próxima compra.',
    ],
    buttons: [['quick_reply', 'Quero usar', 'Quiero usarlo', null]],
    type: 'none',
  },
  1206: {
    name: ['Lançamento coleção verão', 'Lanzamiento colección verano'],
    body: [
      'A coleção de verão chegou! ☀️ Clique e confira',
      '¡Llegó la colección de verano! ☀️ Haz clic y descúbrela',
    ],
    buttons: [['url', 'Ver coleção', 'Ver colección', `${DEMO.storeUrl}/verao`]],
    type: 'image',
  },
  1207: {
    name: ['Recompra – sentimos sua falta', 'Recompra – te extrañamos'],
    body: [
      'Oi, {{customer_first_name}}, sentimos sua falta! 💜 Chegaram peças novas que combinam com você. Dá uma olhada:',
      '¡Hola, {{customer_first_name}}, te extrañamos! 💜 Llegaron prendas nuevas que combinan contigo. Échales un vistazo:',
    ],
    buttons: [['url', 'Ver novidades', 'Ver novedades', `${DEMO.storeUrl}/novidades`]],
    type: 'none',
  },
  1208: {
    name: ['Cashback disponível', 'Cashback disponible'],
    body: [
      '{{customer_first_name}}, você tem {{cashback_balance_value}} de cashback para usar na Loja Florescer 💰 O saldo vale até {{cashback_expiration}}.',
      '{{customer_first_name}}, tienes {{cashback_balance_value}} de cashback para usar en Loja Florescer 💰 El saldo vence el {{cashback_expiration}}.',
    ],
    buttons: [['url', 'Usar meu cashback', 'Usar mi cashback', DEMO.storeUrl]],
    type: 'none',
  },
  1301: { name: ['Black Friday – e-mail', 'Black Friday – correo'], subject: ['{{customer_first_name}}, a Black Friday começou: até 50% OFF', '{{customer_first_name}}, empezó el Black Friday: hasta 50% OFF'] },
  1302: { name: ['Carrinho abandonado – e-mail', 'Carrito abandonado – correo'], subject: ['Você esqueceu algo no carrinho 🛒', 'Olvidaste algo en el carrito 🛒'] },
  1303: { name: ['Pedido confirmado – e-mail', 'Pedido confirmado – correo'], subject: ['Pedido {{order_number}} confirmado!', '¡Pedido {{order_number}} confirmado!'] },
  1304: { name: ['Novidades da semana', 'Novedades de la semana'], subject: ['Chegou coleção nova na Loja Florescer 🌸', 'Llegó colección nueva a Loja Florescer 🌸'] },
};

const REJECTION = ['O modelo contém conteúdo que não segue a política de comércio do WhatsApp: o texto é muito curto e genérico para a imagem e o botão.', 'La plantilla contiene contenido que no sigue la política de comercio de WhatsApp: el texto es muy corto y genérico para la imagen y el botón.'];

const emailHtml = (locale, title) => `<div style="font-family:Arial;padding:24px;background:#faf7f2"><h1 style="color:#5b4a6b">${title}</h1><p>${tr(locale, 'Olá! Confira as novidades da Loja Florescer.', '¡Hola! Descubre las novedades de Loja Florescer.')}</p><a href="${DEMO.storeUrl}" style="background:#7C3AED;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">${tr(locale, 'Ver na loja', 'Ver en la tienda')}</a></div>`;

function templateOf(row, locale, { detail = false } = {}) {
  const [id, channel, category, approval, channels, campaigns, automations, days] = row;
  const content = CONTENT[id];
  const pick = (pair) => (pair ? pair[locale === 'es' ? 1 : 0] : null);
  const isEmail = channel === 'email';
  const body = isEmail ? emailHtml(locale, pick(content.name)) : pick(content.body);
  const subject = pick(content.subject);
  const rejected = approval === 'rejected';
  return {
    id,
    id_user: DEMO.ownerId,
    id_store: DEMO.ownerId,
    name: pick(content.name),
    language: locale === 'es' ? 'es-es' : 'pt-br',
    category,
    ttl_seconds: null,
    approval,
    error: rejected ? { code: 131049, subcode: null, message: pick(REJECTION) } : null,
    status: true,
    created_at: isoDaysAgo(days + 20),
    updated_at: isoDaysAgo(days, 3),
    deleted_at: null,
    item: {
      id: id * 10,
      id_user: DEMO.ownerId,
      id_message_template: id,
      channel,
      type: isEmail ? 'html' : content.type,
      header: isEmail ? null : (content.type === 'text' ? pick(content.header) : null),
      body,
      footer: isEmail ? null : pick(content.footer) ?? null,
      file: content.type === 'image' ? 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#FCE5CD"/><text x="300" y="215" font-family="Arial" font-size="48" text-anchor="middle" fill="#5b4a6b">Verão Florescer</text></svg>').toString('base64') : null,
      subject,
      sender: isEmail ? EMAIL_SENDER.name : null,
      reply_to: null,
      document: null,
      preview: isEmail ? tr(locale, 'Peças selecionadas com desconto especial.', 'Prendas seleccionadas con descuento especial.') : null,
      format: isEmail ? null : 'standard',
    },
    actions: (content.buttons ?? []).map(([type, pt, es, value], index) => ({
      id: id * 10 + index,
      id_user: DEMO.ownerId,
      id_message_template: id,
      type,
      text: tr(locale, pt, es),
      value,
    })),
    variables: variablesOf(locale, `${body} ${subject ?? ''}`),
    channels: channels.map((channelId, index) => {
      const number = WHATSAPP_NUMBERS.find((item) => item.id === channelId);
      const name = isEmail ? EMAIL_SENDER.name : number.nickname;
      const base = {
        name,
        phone: number?.phone ?? null,
        photo: null,
        removed: false,
        status: approval,
        approval,
        category: approval === 'approved' ? category : null,
        billed_category: category,
        category_mismatch: false,
        error: rejected ? pick(REJECTION) : null,
        quality_score: approval === 'approved' ? 'green' : 'unknown',
        status_info: null,
      };
      return detail ? { id: channelId, ...base } : { id: id * 100 + index, id_channel: channelId, ...base };
    }),
    campaigns_count: campaigns,
    automations_count: automations,
    ...(detail ? {
      usage: {
        campaigns: Array.from({ length: campaigns }, (_, index) => ({ id: 801 + index, name: tr(locale, index ? 'Black Friday – última chance' : 'Black Friday – abertura', index ? 'Black Friday – última oportunidad' : 'Black Friday – apertura'), id_channels: channels })),
        automations: Array.from({ length: automations }, (_, index) => ({ id: 601 + index, name: pick(content.name), id_channels: channels })),
      },
    } : {}),
  };
}

export const templatesOf = (locale) => TEMPLATE_ROWS.map((row) => templateOf(row, locale));

function listTemplates({ query, locale }) {
  let items = templatesOf(locale);
  const type = query.get('type');
  if (type) items = items.filter((item) => item.item.channel === type);
  const status = query.get('status');
  if (status) items = items.filter((item) => item.approval === status);
  const category = query.get('category');
  if (category) items = items.filter((item) => item.category === category);
  const idChannel = Number(query.get('id_channel'));
  if (idChannel) items = items.filter((item) => item.channels.some((channel) => channel.id_channel === idChannel));
  const q = (query.get('q') || query.get('search') || '').toLowerCase();
  if (q) items = items.filter((item) => item.name.toLowerCase().includes(q));
  const page = paginate(items, query);
  const all = templatesOf(locale);
  return {
    data: {
      message_templates: page.data,
      counts: { whatsapp: all.filter((t) => t.item.channel === 'whatsapp').length, email: all.filter((t) => t.item.channel === 'email').length, sms: 0 },
      status: 'active',
    },
    meta: page.meta,
  };
}

function templateOptions({ query, locale }) {
  const type = query.get('type') || 'whatsapp';
  const idChannel = Number(query.get('id_channel'));
  const sendable = query.get('sendable');
  const q = (query.get('q') || '').toLowerCase();
  const items = templatesOf(locale)
    .filter((item) => item.item.channel === type)
    .filter((item) => !idChannel || type === 'email' || item.channels.some((channel) => channel.id_channel === idChannel))
    .filter((item) => !sendable || item.approval === 'approved')
    .filter((item) => !q || item.name.toLowerCase().includes(q))
    .map((item) => ({ id: item.id, name: item.name, approval: item.approval, category: item.category, requested_category: item.category, category_mismatch: false }));
  return { message_templates: items };
}

function activeChannels({ query, locale }) {
  const channel = query.get('channel');
  const templates = templatesOf(locale);
  if (channel === 'email') {
    return [{ ...EMAIL_SENDER, templates: templates.filter((t) => t.item.channel === 'email').map((t) => ({ id: t.id, name: t.name, status: 'approved' })) }];
  }
  if (channel === 'whatsapp') {
    return WHATSAPP_NUMBERS.map((number) => ({
      ...number,
      platform: 'whatsapp',
      templates: templates
        .filter((t) => t.item.channel === 'whatsapp' && t.approval === 'approved' && t.channels.some((c) => c.id_channel === number.id))
        .map((t) => ({ id: t.id, name: t.name, phone: number.phone, category: t.category, requested_category: t.category, category_mismatch: false, variables: t.variables.map((v) => ({ variable: v.variable })) })),
    }));
  }
  return [];
}

/* ---------- Segmentações (reserva) ---------- */

// Os mesmos ids e nomes das segmentações da área clientes-metricas (dona delas)
const SEGMENTATIONS = [
  [801, 'Clientes fiéis', 'Clientes fieles', 1243],
  [802, 'Sumiram há 60 dias', 'Desaparecieron hace 60 días', 684],
  [803, 'Aniversariantes do mês', 'Cumpleañeros del mes', 702],
  [805, 'Lista VIP de lançamentos', 'Lista VIP de lanzamientos', 1587],
  [807, 'Clientes campeões (RFM)', 'Clientes campeones (RFM)', 412],
];

function segmentationsAll({ query, locale }) {
  const id = Number(query.get('id'));
  const q = (query.get('q') || '').toLowerCase();
  const items = SEGMENTATIONS
    .map(([sid, pt, es, count]) => ({ id: sid, name: tr(locale, pt, es), customers_count: count, members_count: count }))
    .filter((item) => !id || item.id === id)
    .filter((item) => !q || item.name.toLowerCase().includes(q));
  const page = paginate(items, query);
  return { data: { segmentations: page.data }, meta: page.meta };
}

/* ---------- Campanhas ---------- */

// [id, nome pt, nome es, canal, situação, segmentação, total, enviados, falhas, dias (negativo = futuro), modelo]
const CAMPAIGN_ROWS = [
  [801, 'Black Friday – abertura', 'Black Friday – apertura', 'whatsapp', 'completed', 801, 1243, 1198, 45, 0, 1201],
  [802, 'Black Friday – última chance', 'Black Friday – última oportunidad', 'whatsapp', 'pending', 807, 412, 0, 0, -20, 1201],
  [803, 'Novidades da semana', 'Novedades de la semana', 'email', 'completed', 805, 1587, 1561, 26, 6, 1304],
  [804, 'Reativação – sentimos sua falta', 'Reactivación – te extrañamos', 'whatsapp', 'paused', 802, 684, 312, 4, 2, 1207],
  [805, 'Black Friday – e-mail', 'Black Friday – correo', 'email', 'completed', 801, 1243, 1219, 24, 1, 1301],
  [806, 'Natal – guia de presentes', 'Navidad – guía de regalos', 'email', 'draft', 805, 1587, 0, 0, -25, 1304],
];

function campaignOf(row, locale, { detail = false } = {}) {
  const [id, pt, es, channel, status, segId, total, sent, failed, days, templateId] = row;
  const scheduled = days < 0 || status === 'draft';
  const seg = SEGMENTATIONS.find(([sid]) => sid === segId);
  const template = templateOf(TEMPLATE_ROWS.find(([tid]) => tid === templateId), locale);
  return {
    id,
    id_user: DEMO.ownerId,
    name: tr(locale, pt, es),
    channel,
    id_channel: channel === 'whatsapp' ? (id === 801 ? 302 : 301) : EMAIL_SENDER.id,
    id_message_template: templateId,
    id_segmentation: segId,
    segmentation: { id: segId, title: tr(locale, seg[1], seg[2]) },
    audience: 'customers',
    schedule_type: scheduled ? 'scheduled' : 'immediate',
    scheduled_start: scheduled ? isoDaysAgo(days, -10).replace(/\.\d+Z$/, 'Z') : null,
    scheduled_end: null,
    rest_hours: 48,
    skip_in_service: true,
    email: channel === 'email' ? { sender: EMAIL_SENDER.name, subject: template.item.subject, preview: template.item.preview, body: template.item.body, document: null } : null,
    created_at: isoDaysAgo(Math.max(days, 0) + 2),
    updated_at: isoDaysAgo(Math.max(days, 0)),
    variables: channel === 'whatsapp' && templateId === 1201 ? [{ variable: 'code_coupon', value: 'BLACK20' }, { variable: 'value_coupon', value: '20%' }] : [],
    audience_estimate: status === 'draft' ? total : null,
    status: true,
    sent,
    not_sent: failed,
    sent_at: sent ? isoDaysAgo(days, 1) : null,
    recipients: detail
      ? { total, accepted: sent, rejected: Math.round(failed / 3), failed: Math.round(failed / 3), skipped: failed - 2 * Math.round(failed / 3), pending: total - sent - failed }
      : { total, sent, not_sent: failed, failed, pending: total - sent - failed },
    execution_status: status,
    pause_reason: null,
    not_sent_reasons: failed ? [
      { reason: 'resting', code: null, count: Math.ceil(failed * 0.45) },
      { reason: 'unsubscribed', code: null, count: Math.floor(failed * 0.3) },
      { reason: 'no_contact', code: null, count: failed - Math.ceil(failed * 0.45) - Math.floor(failed * 0.3) },
    ] : [],
  };
}

const campaignsOf = (locale) => CAMPAIGN_ROWS.map((row) => campaignOf(row, locale));

function campaignMetrics({ query, locale }) {
  const id = Number(query.get('id_sales_campaign'));
  const row = CAMPAIGN_ROWS.find(([cid]) => cid === id) ?? CAMPAIGN_ROWS[0];
  const [, , , channel, , , , sent, , days, templateId] = row;
  const template = templateOf(TEMPLATE_ROWS.find(([tid]) => tid === templateId), locale);
  const isEmail = channel === 'email';
  const opens = Math.round(sent * (isEmail ? 0.38 : 0.81));
  const clicks = Math.round(sent * (isEmail ? 0.072 : 0.164));
  const orders = Math.round(clicks * 0.21);
  const revenue = Math.round(orders * 214.7 * 100) / 100;
  const cost = isEmail ? 0 : Math.round(sent * 0.35 * 100) / 100;
  return {
    summary: sent ? {
      recipients: sent,
      cancellation_rate: 0.4,
      rejection_rate: 1.2,
      complaint_rate: 0.05,
      opens: Math.round(opens * 1.3),
      unique_opens: opens,
      open_rate: Math.round((opens / sent) * 1000) / 10,
      clicks: Math.round(clicks * 1.4),
      unique_clicks: clicks,
      click_rate: Math.round((clicks / sent) * 1000) / 10,
      click_to_open_rate: Math.round((clicks / opens) * 1000) / 10,
      link_clicks_tracked: true,
      commerce: {
        orders, sales: orders - 2, revenue, cost: isEmail ? null : cost, cost_usd: Math.round(cost / 5.4 * 100) / 100, cost_brl: cost,
        roi: cost ? Math.round((revenue / cost) * 10) / 10 : null,
        conversion_rate: Math.round((orders / sent) * 1000) / 10,
        cost_status: isEmail ? 'unavailable' : 'available',
        commerce_tracked: true,
      },
    } : null,
    timeline: sent ? Array.from({ length: 14 }, (_, hour) => ({
      datetime: `${isoDaysAgo(days).slice(0, 10)} ${String(9 + hour).padStart(2, '0')}:00:00`,
      opens: Math.round(opens * Math.exp(-hour / 2.5) / 2.6),
      clicks: Math.round(clicks * Math.exp(-hour / 2.5) / 2.6),
    })) : [],
    content: isEmail
      ? { template_name: template.name, sender: EMAIL_SENDER.name, subject: template.item.subject, reply_to: null, body: template.item.body }
      : { template_name: template.name, header: template.item.header, body: template.item.body, footer: template.item.footer, file: template.item.file },
    links: sent ? [
      { id: 1, url: isEmail ? DEMO.storeUrl : `${DEMO.storeUrl}/black-friday`, label: template.actions[0]?.text ?? tr(locale, 'Ver na loja', 'Ver en la tienda'), kind: 'url', clicks: Math.round(clicks * 1.3), unique_clicks: clicks, click_rate: Math.round((clicks / sent) * 1000) / 10, click_share: 100, rank: 1, last_clicked_at: isoDaysAgo(days) },
    ] : [],
    meta: isEmail || !sent ? null : {
      from: isoDaysAgo(days).slice(0, 10), to: isoDaysAgo(0).slice(0, 10), available: true, shared: false,
      optimized: { sent, delivered: sent - 18, read: opens, url_clicks: Math.round(clicks * 1.3), unique_url_clicks: clicks, quick_reply_clicks: 0, amount_spent: Math.round(cost / 5.4 * 100) / 100, conversions: { purchase: orders } },
      standard: { sent: 0, delivered: 0, read: 0, url_clicks: 0, unique_url_clicks: 0, quick_reply_clicks: 0, amount_spent: 0, conversions: {} },
    },
  };
}

// No WhatsApp a linha mostra o telefone: sem e-mail no cliente
const person = (customer, channel) => ({ id_customer: customer.id, customer_name: customer.name, customer_image: null, customer_email: channel === 'email' ? customer.email : null });
const recipientOf = (customer, channel) => (channel === 'email' ? customer.email : `+${customer.phone}`);
const campaignChannel = (query) => (CAMPAIGN_ROWS.find(([cid]) => cid === Number(query.get('id_sales_campaign'))) ?? CAMPAIGN_ROWS[0])[3];


/* ---------- Pesquisas ---------- */

const NPS_QUESTIONS = (locale) => [
  { id: 'q1', type: 'nps', title: tr(locale, 'De 0 a 10, quanto você recomendaria a nossa loja para um amigo?', 'Del 0 al 10, ¿cuánto recomendarías nuestra tienda a un amigo?'), required: true, options: [] },
  { id: 'q2', type: 'text', title: tr(locale, 'O que mais pesou na sua nota?', '¿Qué fue lo que más influyó en tu nota?'), required: false, options: [] },
];
const CSAT_QUESTIONS = (locale) => [
  { id: 'q1', type: 'csat', title: tr(locale, 'Como você avalia o atendimento que recebeu?', '¿Cómo calificas la atención que recibiste?'), required: true, options: [] },
  { id: 'q2', type: 'yes_no', title: tr(locale, 'Conseguimos resolver o que você precisava?', '¿Pudimos resolver lo que necesitabas?'), required: true, options: [] },
];
const CUSTOM_QUESTIONS = (locale) => [
  { id: 'q1', type: 'rating', title: tr(locale, 'Que nota você dá para a embalagem do pedido?', '¿Qué nota le das al empaque del pedido?'), required: true, options: [] },
  { id: 'q2', type: 'single_choice', title: tr(locale, 'Como você conheceu a Loja Florescer?', '¿Cómo conociste Loja Florescer?'), required: false, options: tr(locale, 'Instagram|Indicação|Google|Outro', 'Instagram|Recomendación|Google|Otro').split('|') },
];

// [id, nome pt, nome es, tipo, ligada, ao encerrar, enviadas, respostas, nota, dias]
const SURVEY_ROWS = [
  [701, 'NPS pós-atendimento', 'NPS posatención', 'nps', true, true, 486, 214, 62, 90],
  [702, 'Satisfação do atendimento', 'Satisfacción de la atención', 'csat', true, false, 238, 121, 88.4, 60],
  [703, 'Embalagem e entrega', 'Empaque y entrega', 'custom', false, false, 96, 41, 4.6, 30],
];

function surveyOf(row, locale, { detail = false } = {}) {
  const [id, pt, es, kind, active, onClose, sent, responses, score, days] = row;
  const metric = kind === 'custom' ? 'rating' : kind;
  const questions = kind === 'nps' ? NPS_QUESTIONS(locale) : kind === 'csat' ? CSAT_QUESTIONS(locale) : CUSTOM_QUESTIONS(locale);
  const item = {
    id, name: tr(locale, pt, es), kind, active, on_close: onClose, questions_count: questions.length,
    sent, responses, response_rate: Math.round((responses / sent) * 1000) / 10,
    score: { metric, value: score },
    link: `https://pesquisa.cashing.com.br/fl0r${id}x`,
    created_at: isoDaysAgo(days),
  };
  if (!detail) return item;
  return {
    ...item,
    title: tr(locale, 'Sua opinião', 'Tu opinión'),
    message: tr(locale, 'Oi! Aqui é da Loja Florescer 🌸 Você pode avaliar o nosso atendimento? Leva menos de 1 minuto.', '¡Hola! Te escribimos de Loja Florescer 🌸 ¿Puedes calificar nuestra atención? Toma menos de 1 minuto.'),
    button: tr(locale, 'Responder', 'Responder'),
    thanks: tr(locale, 'Obrigada pela resposta! Ela ajuda a gente a melhorar 💜', '¡Gracias por responder! Nos ayuda a mejorar 💜'),
    questions,
    cooldown_days: kind === 'custom' ? null : 30,
  };
}

const AGENTS = [[900002, 'Bruna Lima'], [900003, 'Carlos Melo'], [900001, DEMO.ownerName]];
const COMMENTS = [
  ['Entrega super rápida e o vestido é lindo!', '¡Entrega súper rápida y el vestido es precioso!'],
  ['A atendente resolveu minha troca em minutos.', 'La asesora resolvió mi cambio en minutos.'],
  ['Demorou um pouco para responder, mas resolveu.', 'Tardaron un poco en responder, pero lo resolvieron.'],
  ['Amei a embalagem e o cartão escrito à mão.', 'Me encantó el empaque y la tarjeta escrita a mano.'],
  ['O frete poderia ser mais barato.', 'El envío podría ser más barato.'],
];

function surveyResults(id, locale) {
  const row = SURVEY_ROWS.find(([sid]) => sid === Number(id)) ?? SURVEY_ROWS[0];
  const survey = surveyOf(row, locale, { detail: true });
  const [, , , kind, , , sent, responses, score] = row;
  const metric = survey.score.metric;
  const scale = kind === 'nps' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [1, 2, 3, 4, 5];
  const weights = kind === 'nps' ? [1, 0, 1, 2, 2, 4, 9, 16, 30, 58, 91] : [3, 4, 9, 30, 75];
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const distribution = scale.map((value, i) => ({ score: value, count: Math.round((weights[i] / totalWeight) * responses) }));
  const sum = (filter) => distribution.filter((d) => filter(d.score)).reduce((a, d) => a + d.count, 0);
  const [promoter, passive, detractor] = kind === 'nps'
    ? [sum((v) => v >= 9), sum((v) => v >= 7 && v <= 8), sum((v) => v <= 6)]
    : [sum((v) => v >= 4), sum((v) => v === 3), sum((v) => v <= 2)];
  const share = (n) => Math.round((n / responses) * 1000) / 10;
  const random = Array.from({ length: 14 }, (_, i) => 0.6 + ((i * 37) % 10) / 10);
  return {
    results: {
      sent, responses, response_rate: survey.response_rate,
      score: {
        metric, question: survey.questions[0].title, value: score,
        average: kind === 'nps' ? 8.6 : kind === 'csat' ? 4.4 : 4.6, total: responses,
        groups: { promoter: { count: promoter, share: share(promoter) }, passive: { count: passive, share: share(passive) }, detractor: { count: detractor, share: share(detractor) } },
        distribution,
      },
      daily: random.map((factor, i) => ({ date: isoDaysAgo(13 - i).slice(0, 10), responses: Math.round((responses / 30) * factor * 2), value: Math.round((score + (factor - 1) * (kind === 'nps' ? 20 : 0.5)) * 10) / 10 })),
      questions: survey.questions.map((question) => {
        const base = { id: question.id, type: question.type, title: question.title, answered: question.required ? responses : Math.round(responses * 0.64) };
        if (question.type === 'text') return { ...base, options: [], texts: COMMENTS.map(([cpt, ces], i) => ({ id: 9000 + i, text: tr(locale, cpt, ces), customer: CUSTOMERS[i * 3].name, created_at: isoDaysAgo(i, 2) })) };
        if (question.type === 'yes_no') return { ...base, options: [{ label: tr(locale, 'Sim', 'Sí'), value: 'yes', count: Math.round(responses * 0.91) }, { label: tr(locale, 'Não', 'No'), value: 'no', count: responses - Math.round(responses * 0.91) }], texts: [] };
        if (question.type === 'single_choice') return { ...base, options: question.options.map((label, i) => ({ label, value: label, count: [14, 11, 7, 3][i] })), texts: [] };
        return { ...base, options: distribution.map((d) => ({ label: String(d.score), value: d.score, count: d.count })), texts: [] };
      }),
      agents: AGENTS.map(([aid, name], i) => ({ id: aid, name, image: null, responses: [96, 71, 47][i], value: kind === 'nps' ? [71, 58, 49][i] : [91.2, 86.5, 84.1][i] })),
    },
  };
}

function surveyResponses(id, locale, query) {
  const row = SURVEY_ROWS.find(([sid]) => sid === Number(id)) ?? SURVEY_ROWS[0];
  const survey = surveyOf(row, locale, { detail: true });
  const kind = row[3];
  const scores = kind === 'nps' ? [10, 9, 10, 8, 6, 10, 9, 7, 10, 3, 9, 10] : [5, 4, 5, 5, 3, 4, 5, 2, 5, 4, 5, 5];
  const items = scores.map((score, i) => {
    const customer = CUSTOMERS[i * 2];
    const group = kind === 'nps' ? (score >= 9 ? 'promoter' : score >= 7 ? 'passive' : 'detractor') : (score >= 4 ? 'promoter' : score === 3 ? 'passive' : 'detractor');
    const link = i % 5 === 4;
    const agent = AGENTS[i % 3];
    return {
      id: 7000 + i, score, metric: survey.score.metric, group, source: link ? 'link' : 'whatsapp',
      created_at: isoDaysAgo(Math.floor(i / 3), i),
      customer: link ? null : { id: customer.id, name: customer.name, phone: customer.phone, email: customer.email },
      agent: link ? null : { id: agent[0], name: agent[1], image: null },
      id_channel: link ? null : 301, id_session: link ? null : `s-${7000 + i}`,
      answers: survey.questions.map((question, q) => ({
        id: question.id, type: question.type, title: question.title,
        value: q === 0 ? score : question.type === 'text' ? tr(locale, COMMENTS[i % 5][0], COMMENTS[i % 5][1]) : question.type === 'yes_no' ? (score >= 3 ? 'yes' : 'no') : question.options[i % question.options.length] ?? null,
        max: q === 0 ? (kind === 'nps' ? 10 : 5) : null,
      })),
    };
  });
  const page = paginate(items, query);
  return { data: { responses: page.data }, meta: page.meta };
}

/* ---------- Descadastramentos ---------- */

// [canal, escopo, origem, dias, cliente, pode reativar]
const UNSUB_ROWS = [
  ['whatsapp', 'marketing', 'keyword', 0, 4, false],
  ['email', 'campaigns', 'unsubscribe', 1, 7, false],
  ['whatsapp', 'marketing', 'stop_button', 1, 12, false],
  ['email', 'marketing', 'bounce', 2, 15, true],
  ['whatsapp', 'marketing', 'meta_stop', 3, 18, false],
  ['email', 'automations', 'unsubscribe', 4, 21, false],
  ['instagram', 'marketing', 'keyword', 5, 24, false],
  ['whatsapp', 'marketing', 'manual', 6, 27, true],
  ['email', 'marketing', 'complaint', 8, 30, false],
  ['whatsapp', 'marketing', 'meta_rejected', 9, 33, false],
  ['email', 'marketing', 'manual', 12, 36, true],
  ['whatsapp', 'marketing', 'keyword', 15, 39, false],
  ['email', 'warnme', 'unsubscribe', 21, 42, false],
  ['email', 'cashback', 'unsubscribe', 40, 45, false],
];

function unsubscribes({ query }) {
  let items = UNSUB_ROWS.map(([channel, scope, reason, days, index, revertible], i) => {
    const customer = CUSTOMERS[index];
    return {
      id: 6100 + i, channel, scope, reason, detail: null, revertible, created_at: isoDaysAgo(days, i),
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    };
  });
  const channel = query.get('channel');
  if (channel) items = items.filter((item) => item.channel === channel);
  const reason = query.get('reason');
  if (reason) items = items.filter((item) => item.reason === reason);
  const q = (query.get('q') || query.get('search') || '').toLowerCase();
  if (q) items = items.filter((item) => item.customer.name.toLowerCase().includes(q));
  const page = paginate(items, query);
  return { data: { unsubscribes: page.data }, meta: page.meta };
}

export const routes = [
  // O campo de cupom da campanha busca por POST /dataset/coupons/search
  fallback('POST', /^\/dataset\/coupons\/search$/, () => ({ coupons: [
    { id: 9101, code: 'BLACK20' }, { id: 9102, code: 'FLORESCER10' }, { id: 9103, code: 'VOLTEI15' },
  ] })),
  fallback('GET', /^\/segmentations\/all$/, segmentationsAll),
  ['GET', /^\/sales_campaigns$/, ({ query, locale }) => {
    let items = campaignsOf(locale);
    const q = (query.get('q') || query.get('search') || '').toLowerCase();
    if (q) items = items.filter((item) => item.name.toLowerCase().includes(q));
    const page = paginate(items, query);
    return { data: { sales_campaigns: page.data, status: 'active' }, meta: page.meta };
  }],
  ['GET', /^\/sales_campaigns\/estimate$/, ({ query }) => {
    const audience = (SEGMENTATIONS.find(([sid]) => sid === Number(query.get('id_segmentation'))) ?? SEGMENTATIONS[0])[3];
    const reachable = Math.round(audience * 0.976);
    const unsubscribed = Math.round(audience * 0.012);
    const billable = reachable - unsubscribed;
    const cost = Math.round(billable * 0.35 * 100) / 100;
    return { estimate: {
      category: 'marketing', audience, reachable, unsubscribed, billable, cost_brl: cost, unpriced: 0, price_brl: 0.35,
      fx_quoted_on: isoDaysAgo(0).slice(0, 10), by_country: [{ dial_code: '55', recipients: billable, price_brl: 0.35, cost_brl: cost }],
      daily_limit: { limit: 10000, used: 1842, available: 8158, over: 0 },
    } };
  }],
  ['GET', /^\/sales_campaigns\/rest$/, ({ locale }) => ({ rest: { resting: 12, overlaps: [] } })],
  ['GET', /^\/sales_campaigns\/metrics$/, campaignMetrics],
  ['GET', /^\/sales_campaigns\/metrics\/reads$/, ({ query }) => {
    const channel = campaignChannel(query);
    const rows = CUSTOMERS.slice(0, 40).map((c, i) => ({ ...person(c, channel), recipient: recipientOf(c, channel), opens: 1 + (i % 3), read_at: isoDaysAgo(0, 30 + i) }));
    const page = paginate(rows, query);
    return { data: { reads: page.data }, meta: page.meta };
  }],
  ['GET', /^\/sales_campaigns\/metrics\/clicks$/, ({ query }) => {
    const channel = campaignChannel(query);
    const rows = CUSTOMERS.slice(3, 30).map((c, i) => ({ ...person(c, channel), recipient: recipientOf(c, channel), link_ids: [1], clicks: 1 + (i % 2), clicked_at: isoDaysAgo(0, 30 + i).slice(0, 19).replace('T', ' ') }));
    const page = paginate(rows, query);
    return { data: { clicks: page.data }, meta: page.meta };
  }],
  ['GET', /^\/sales_campaigns\/metrics\/outbox$/, ({ query }) => {
    const channel = campaignChannel(query);
    const rows = CUSTOMERS.slice(0, 50).map((c, i) => ({
      ...person(c, channel), recipient: recipientOf(c, channel),
      send_status: i % 17 === 5 ? 'skipped' : 'accepted',
      delivery_status: i % 17 === 5 ? null : (i % 4 === 0 ? 'delivered' : 'read'),
      sent_at: i % 17 === 5 ? null : isoDaysAgo(0, 30 + i / 10),
      failure: i % 17 === 5 ? { reason: 'resting', code: null } : null,
    }));
    const page = paginate(rows, query);
    return { data: { outbox: page.data }, meta: page.meta };
  }],
  ['GET', /^\/sales_campaigns\/metrics\/unsubscribes$/, ({ query }) => {
    const channel = campaignChannel(query);
    const rows = CUSTOMERS.slice(41, 48).map((c, i) => ({ ...person(c, channel), recipient: recipientOf(c, channel), unsubscribed_at: isoDaysAgo(0, 20 + i), sent_at: isoDaysAgo(0, 30) }));
    const page = paginate(rows, query);
    return { data: { unsubscribes: page.data }, meta: page.meta };
  }],
  ['GET', /^\/sales_campaigns\/(\d+)$/, ({ match, locale }) => {
    const row = CAMPAIGN_ROWS.find(([cid]) => cid === Number(match[1])) ?? CAMPAIGN_ROWS[0];
    return { sales_campaign: campaignOf(row, locale, { detail: true }) };
  }],
  ['POST', /^\/sales_campaigns\/send$/, () => ({ result: { accepted: true, customer: { id: CUSTOMERS[0].id, name: DEMO.ownerName } } })],

  ['GET', /^\/message_templates\/variables$/, ({ locale }) => ({ variables: catalog(locale) })],
  ['GET', /^\/message_templates\/options$/, templateOptions],
  ['GET', /^\/message_templates$/, listTemplates],
  ['GET', /^\/message_templates\/(\d+)$/, ({ match, locale }) => {
    const row = TEMPLATE_ROWS.find(([id]) => id === Number(match[1])) ?? TEMPLATE_ROWS[0];
    return { message_template: templateOf(row, locale, { detail: true }) };
  }],
  ['POST', /^\/message_templates\/save$/, () => ({ id: 1299 })],
  ['POST', /^\/message_templates\/test$/, () => ({ result: { accepted: true } })],
  fallback('GET', /^\/channels\/actives$/, activeChannels),

  // Pesquisas
  ['GET', /^\/surveys$/, ({ locale, query }) => {
    let items = SURVEY_ROWS.map((row) => surveyOf(row, locale));
    const kind = query.get('kind');
    if (kind) items = items.filter((item) => item.kind === kind);
    const state = query.get('state') || query.get('status');
    if (state) items = items.filter((item) => item.active === (state === 'active'));
    const page = paginate(items, query);
    return { data: { surveys: page.data }, meta: page.meta };
  }],
  ['GET', /^\/surveys\/options$/, ({ locale }) => ({ surveys: SURVEY_ROWS.filter((row) => row[4]).map((row) => {
    const item = surveyOf(row, locale);
    return { id: item.id, name: item.name, kind: item.kind, on_close: item.on_close, questions: item.questions_count };
  }) })],
  ['GET', /^\/surveys\/(\d+)\/results$/, ({ match, locale }) => surveyResults(match[1], locale)],
  ['GET', /^\/surveys\/(\d+)\/responses$/, ({ match, locale, query }) => surveyResponses(match[1], locale, query)],
  ['GET', /^\/surveys\/(\d+)$/, ({ match, locale }) => ({ survey: surveyOf(SURVEY_ROWS.find(([sid]) => sid === Number(match[1])) ?? SURVEY_ROWS[0], locale, { detail: true }) })],
  ['POST', /^\/surveys$/, ({ locale }) => ({ survey: surveyOf(SURVEY_ROWS[0], locale, { detail: true }) })],
  ['POST', /^\/surveys\/(\d+)\/send$/, () => ({ outcome: 'sent', url: 'https://pesquisa.cashing.com.br/fl0r701x', text: null, fallback: false })],

  // Descadastramentos
  ['GET', /^\/unsubscribes$/, unsubscribes],
  ['GET', /^\/unsubscribes\/summary$/, () => ({ total: 1284, email: 702, whatsapp: 541, last_30d: 96 })],
  ['POST', /^\/unsubscribes$/, ({ body }) => {
    const customer = CUSTOMERS.find((c) => c.id === Number(body?.id_customer)) ?? CUSTOMERS[0];
    return { unsubscribe: { id: 6199, channel: body?.channel ?? 'email', scope: 'marketing', reason: 'manual', detail: null, revertible: true, created_at: isoDaysAgo(0), customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone } } };
  }],
];
