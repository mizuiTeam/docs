// Rotas simuladas da área: conversas (caixa de entrada, agente de IA) e os canais da loja
// (números de WhatsApp, contas do Instagram, remetentes de e-mail), que as outras áreas também leem.
import { paginate } from '../router.mjs';
import { DEMO, CUSTOMERS, NOW, isoDaysAgo } from '../data.mjs';

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);
const minutesAgo = (minutes) => new Date(NOW.getTime() - minutes * 60_000).toISOString();

// ─── A equipe ───────────────────────────────────────────────
// Os mesmos nomes e equipes de Conta › Equipe (conta-integracoes)
export const PEOPLE = [
  { id: DEMO.ownerId, name: DEMO.ownerName, email: DEMO.ownerEmail, image: null, role: 'owner' },
  { id: 900002, name: 'Carla Mendes', email: 'carla@lojaflorescer.com.br', image: null, role: 'admin' },
  { id: 900003, name: 'Bruno Rocha', email: 'bruno@lojaflorescer.com.br', image: null, role: 'member' },
  { id: 900004, name: 'Juliana Prado', email: 'juliana@lojaflorescer.com.br', image: null, role: 'member' },
];
const person = (index) => ({ id: PEOPLE[index].id, name: PEOPLE[index].name, image: null });
const TEAMS = (locale) => [
  { id: 41, name: tr(locale, 'Atendimento', 'Atención'), members: [900003], numbers: [{ id: 301, name: 'Atendimento', phone: '5511940001234' }] },
  { id: 42, name: 'Marketing', members: [900004], numbers: null },
  { id: 43, name: tr(locale, 'Loja virtual', 'Tienda online'), members: [900004], numbers: null },
];
const SERVICE_TEAM = (locale) => ({ id: 41, name: tr(locale, 'Atendimento', 'Atención') });

// ─── Os canais da loja ──────────────────────────────────────
const HEALTH_READY = { state: 'ready', can_send: true, can_reply: true, issues: [] };

export const WHATSAPP_NUMBERS = [
  { id: 301, phone: '5511940001234', name: 'Loja Florescer', display_name: 'Loja Florescer', nickname: 'Atendimento' },
  { id: 302, phone: '5511940005678', name: 'Loja Florescer Vendas', display_name: 'Loja Florescer', nickname: 'Vendas' },
];
const INSTAGRAM = { id: 303, handle: 'lojaflorescer', name: 'Loja Florescer', followers: 18430 };
const EMAIL_SENDER = { id: 501, name: 'contato@lojaflorescer.com.br', display_name: 'Loja Florescer' };

const TEMPLATES = (locale) => [
  { id: 801, name: tr(locale, 'pedido_enviado', 'pedido_enviado'), status: 'approved' },
  { id: 802, name: tr(locale, 'carrinho_abandonado', 'carrito_abandonado'), status: 'approved' },
  { id: 803, name: tr(locale, 'retomar_atendimento', 'retomar_atencion'), status: 'approved' },
];

const activeWhatsapp = (locale) => WHATSAPP_NUMBERS.map((number) => ({
  ...number,
  platform: 'whatsapp',
  health: HEALTH_READY,
  templates: TEMPLATES(locale),
  calling: false,
}));

const instagramActive = () => ({ id: INSTAGRAM.id, name: `@${INSTAGRAM.handle}`, handle: INSTAGRAM.handle, picture: null, platform: 'instagram' });

const instagramAccount = () => ({
  id: INSTAGRAM.id,
  platform: 'instagram',
  status: 'connected',
  handle: INSTAGRAM.handle,
  name: INSTAGRAM.name,
  picture: null,
  followers: INSTAGRAM.followers,
  primary: true,
  inbox: true,
  policy_enforcement: null,
  connected_at: isoDaysAgo(200),
  disconnected_at: null,
  synced_at: isoDaysAgo(0, 2),
  created_at: isoDaysAgo(200),
  updated_at: isoDaysAgo(0, 2),
});

// O número na lista de Aplicativos › Canais de comunicação › WhatsApp
const whatsappListItem = (number) => ({
  id: number.id,
  platform: 'whatsapp',
  created_at: isoDaysAgo(300),
  updated_at: isoDaysAgo(1),
  health: HEALTH_READY,
  name: number.name,
  phone: number.phone,
  display_name: number.display_name,
  nickname: number.nickname,
  name_status: 'APPROVED',
  decision: 'approved',
  rejection_reason: null,
  requested_verified_name: number.display_name,
  currency: 'BRL',
  account_review_status: 'APPROVED',
  business_verification_status: 'verified',
  can_send_messages: true,
  has_payment_issue: false,
  account_can_send_message: 'AVAILABLE',
  phone_number_can_send_message: 'AVAILABLE',
  phone_number_quality_score: 'green',
  phone_number_messaging_limit: number.id === 301 ? 'tier_10k' : 'tier_2k',
  phone_status: 'CONNECTED',
  phone_not_linked_to_business: false,
});

// O número com o perfil comercial (GET /channels/{id})
const whatsappChannel = (number, locale) => ({
  ...whatsappListItem(number),
  id_app: '100200300400500',
  category: 'apparel',
  photo: null,
  description: tr(locale, 'Moda feminina com entrega para todo o Brasil.', 'Moda femenina con envío a todo Brasil.'),
  address: 'Rua das Flores, 120 - São Paulo, SP',
  email: 'contato@lojaflorescer.com.br',
  site: DEMO.storeUrl,
  instagram: 'https://instagram.com/lojaflorescer',
  about: tr(locale, 'Atendimento de segunda a sábado, das 9h às 18h.', 'Atención de lunes a sábado, de 9 a 18 h.'),
  is_official_business_account: false,
  phone_number_quality_update: isoDaysAgo(12),
  signup_flow: 'coexistence',
  account_alerts: [],
  security_event: null,
  username: { username: null, status: null },
  history_sync: { status: 'done', phase: 2, progress: 100, imported: 1284, updated_at: isoDaysAgo(290) },
  marketing_messages: { state: 'active', accept_url: 'https://business.facebook.com/wa/manage/', can_request: false, checked_at: isoDaysAgo(1) },
  business_verification: {
    verified: true, status: 'approved', attempts: 1, attempts_left: 2, submitted_at: isoDaysAgo(295), updated_at: isoDaysAgo(295),
    rejection_reasons: [], can_submit: false, href: 'https://business.facebook.com/settings/info',
  },
  account_link: {
    billing: 'mizui_credit_line',
    ownership: 'client_owned',
    owner_business: { id: '900100200300', name: DEMO.storeName },
    on_behalf_of: null,
    other_apps: [],
    solutions: [],
    routing: { enabled: false, roles: [], standby: false },
    partner_event: null,
    checked_at: isoDaysAgo(0, 3),
  },
  currency_migration: null,
});


// ─── As métricas de um número (Ver métricas do número) ──────
function whatsappMetrics(id) {
  const scale = id === 301 ? 1 : 0.35;
  const n = (value) => Math.round(value * scale);
  const days = Array.from({ length: 30 }, (_, index) => {
    const wave = 1 + 0.35 * Math.sin(index / 2.2);
    return { date: isoDaysAgo(29 - index).slice(0, 10), sent: n(310 * wave), received: n(140 * wave), failed: n(3 + (index % 4)) };
  });
  const totals = { sent: n(9420), delivered: n(9105), read: n(7340), failed: n(96), billable: n(5210), received: n(4380), contacts: n(2860) };
  return {
    period: { period: '30d', from: isoDaysAgo(29).slice(0, 10), to: isoDaysAgo(0).slice(0, 10), previous_from: isoDaysAgo(59).slice(0, 10), previous_to: isoDaysAgo(30).slice(0, 10) },
    totals: { ...totals, cost_brl: Math.round(1842.6 * scale * 100) / 100 },
    previous: { sent: n(8610), delivered: n(8290), read: n(6510), failed: n(121), billable: n(4880), received: n(3960), contacts: n(2610) },
    categories: [
      { category: 'marketing', sent: n(3900), billable: n(3900), cost_brl: Math.round(1622.4 * scale * 100) / 100 },
      { category: 'utility', sent: n(1310), billable: n(1310), cost_brl: Math.round(220.2 * scale * 100) / 100 },
      { category: 'service', sent: n(4210), billable: 0, cost_brl: 0 },
    ],
    cost: { estimated_brl: Math.round(1842.6 * scale * 100) / 100, unpriced: 0 },
    origins: [
      { origin: 'campaign', sent: n(3900) }, { origin: 'automation', sent: n(1310) },
      { origin: 'whatsapp', sent: n(2890) }, { origin: 'ai', sent: n(1320) },
    ],
    daily: days,
    errors: [{ code: '131049', cause: null, count: n(61), message: null }, { code: '131026', cause: null, count: n(35), message: null }],
    sessions: { opened: n(2140), closed: n(2085), open_now: n(23) },
    service_allowance: { month: '2026-11', included: 1000, used: 640 },
    quality: {
      current: { score: 'GREEN', limit: id === 301 ? 'TIER_10K' : 'TIER_2K', since: isoDaysAgo(12) },
      days: Array.from({ length: 30 }, (_, index) => ({ date: isoDaysAgo(29 - index).slice(0, 10), score: 'GREEN' })),
      changes: [{ at: isoDaysAgo(12), score: 'GREEN', previous_score: 'GREEN', limit: id === 301 ? 'TIER_10K' : 'TIER_2K', previous_limit: id === 301 ? 'TIER_2K' : 'TIER_250', event: null }],
    },
    meta: null,
  };
}

// ─── O atendimento de um número (aba Atendimento) ───────────
const WEEK = [[], [{ start: '09:00', end: '18:00' }], [{ start: '09:00', end: '18:00' }], [{ start: '09:00', end: '18:00' }],
  [{ start: '09:00', end: '18:00' }], [{ start: '09:00', end: '18:00' }], [{ start: '09:00', end: '13:00' }]];

const serviceSettings = (locale) => ({
  first_response_minutes: 15,
  resolution_hours: 24,
  business_hours_source: 'brand',
  business_hours: null,
  inactive_close_hours: 24,
  unanswered_close_hours: 0,
  urgency_levels: URGENCY(locale),
  sign_messages: true,
  read_on: 'open',
  read_receipts: 'read',
  transfer_unread: true,
  claim_on_reply: true,
  typing_indicator: true,
  conversation_visibility: 'team',
  brand_business_hours: WEEK,
});

const URGENCY = (locale) => [
  { name: tr(locale, 'Esperando', 'Esperando'), minutes: 15, tone: 'yellow' },
  { name: tr(locale, 'Atrasada', 'Atrasada'), minutes: 60, tone: 'orange' },
  { name: tr(locale, 'Urgente', 'Urgente'), minutes: 240, tone: 'red' },
];

// ─── As conversas ───────────────────────────────────────────
const customer = (index) => CUSTOMERS[index];
const sessionId = (index) => `9b1c${String(index).padStart(4, '0')}-5e2a-4c1d-9f00-00000000${String(100 + index)}`;

const LISTS = (locale) => [
  { id: 21, name: 'VIP', color: '#7C3AED' },
  { id: 22, name: tr(locale, 'Troca', 'Cambio'), color: '#F59E0B' },
  { id: 23, name: tr(locale, 'Atacado', 'Mayorista'), color: '#0EA5E9' },
];

// Cada conversa: o cliente, o canal, quem cuida e as mensagens (minutos atrás, direção, texto, quem)
const THREADS = (locale) => {
  const [vip, troca] = LISTS(locale);
  return [
    {
      index: 0, channel: 'whatsapp', id_channel: 301, unread: 2, waiting: 22, lists: [vip], pinned: true,
      assignment: null,
      messages: [
        [38, 'in', tr(locale, 'Oi! Comprei o Vestido Midi Floral ontem', '¡Hola! Ayer compré el Vestido Midi Floral')],
        [37, 'out', tr(locale, 'Oi, Mariana! Tudo bem? Que bom que você gostou 💜 Como posso ajudar?', '¡Hola, Mariana! ¿Cómo estás? Qué bueno que te gustó 💜 ¿En qué te puedo ayudar?'), 1],
        [23, 'in', tr(locale, 'Queria saber se ainda dá para trocar o tamanho M pelo G antes de enviarem', 'Quería saber si todavía puedo cambiar la talla M por la G antes del envío')],
        [22, 'in', tr(locale, 'O pedido é o #10482', 'El pedido es el #10482')],
      ],
    },
    {
      index: 1, channel: 'whatsapp', id_channel: 301, unread: 0, waiting: null, lists: [],
      assignment: { member: person(1), team: null, by: person(0), assigned_at: minutesAgo(90) },
      messages: [
        [95, 'in', tr(locale, 'Bom dia! Meu pedido já foi enviado?', '¡Buen día! ¿Mi pedido ya fue enviado?')],
        [80, 'out', tr(locale, 'Bom dia, Juliana! Já sim: saiu ontem pelos Correios. O código de rastreio é QB123456789BR.', '¡Buen día, Juliana! Sí: salió ayer por correo. El código de seguimiento es QB123456789BR.'), 1],
        [62, 'in', tr(locale, 'Perfeito, obrigada!', '¡Perfecto, gracias!')],
        [60, 'out', tr(locale, 'Imagina! Qualquer coisa, é só chamar 😊', '¡De nada! Cualquier cosa, escríbenos 😊'), 1],
      ],
    },
    {
      index: 2, channel: 'instagram', id_channel: null, unread: 1, waiting: 9, lists: [],
      assignment: null,
      messages: [
        [9, 'in', tr(locale, 'Vocês têm a Saia Plissada Rosé no tamanho P?', '¿Tienen la Falda Plisada Rosé en talla S?')],
      ],
    },
    {
      index: 3, channel: 'whatsapp', id_channel: 301, unread: 0, waiting: null, lists: [],
      ai: { status: 'active', handoff_reason: null, handoff_summary: null, handed_off_at: null, resumes_at: null, taken_over_by: null, replies_count: 2, agent_name: 'Flora' },
      assignment: null,
      messages: [
        [14, 'in', tr(locale, 'Qual o prazo de entrega para Curitiba?', '¿Cuál es el plazo de entrega a Curitiba?')],
        [14, 'ai', tr(locale, 'Oi, Camila! Para Curitiba, o prazo é de 3 a 5 dias úteis depois da postagem. Acima de R$ 299 o frete é grátis 🚚', '¡Hola, Camila! A Curitiba el plazo es de 3 a 5 días hábiles después del envío. Por encima de R$ 299 el envío es gratis 🚚')],
        [12, 'in', tr(locale, 'E se eu pagar no Pix sai hoje?', '¿Y si pago con Pix sale hoy?')],
        [12, 'ai', tr(locale, 'Sai sim! Pedidos pagos no Pix até as 14h são postados no mesmo dia.', '¡Sí! Los pedidos pagados con Pix hasta las 14 h se envían el mismo día.')],
      ],
    },
    {
      index: 4, channel: 'whatsapp', id_channel: 302, unread: 0, waiting: 75, lists: [troca],
      assignment: { member: null, team: SERVICE_TEAM(locale), by: person(1), assigned_at: minutesAgo(70) },
      messages: [
        [120, 'in', tr(locale, 'A Calça Pantalona ficou grande, como faço a troca?', 'El Pantalón Palazzo me quedó grande, ¿cómo hago el cambio?')],
        [110, 'out', tr(locale, 'Oi, Fernanda! Vou passar para a equipe de atendimento, que cuida das trocas e já te chama 💜', '¡Hola, Fernanda! Te paso con el equipo de atención, que se encarga de los cambios y ya te escribe 💜'), 1],
        [75, 'in', tr(locale, 'Ok, fico no aguardo', 'Ok, quedo atenta')],
      ],
    },
    {
      index: 5, channel: 'email', id_channel: null, unread: 0, waiting: null, lists: [],
      assignment: { member: person(0), team: null, by: null, assigned_at: minutesAgo(300) },
      messages: [
        [320, 'in', tr(locale, 'Olá, gostaria de saber se vocês vendem no atacado para lojas.', 'Hola, quería saber si venden al por mayor para tiendas.')],
        [290, 'out', tr(locale, 'Olá, Larissa! Vendemos sim, a partir de 10 peças. Envio a tabela em anexo.', '¡Hola, Larissa! Sí, a partir de 10 prendas. Te envío la lista de precios adjunta.'), 0],
      ],
    },
    {
      index: 6, channel: 'whatsapp', id_channel: 301, unread: 0, waiting: null, lists: [vip],
      assignment: { member: person(2), team: null, by: null, assigned_at: minutesAgo(1500) },
      messages: [
        [1520, 'in', tr(locale, 'Chegou certinho, amei a bolsa!', '¡Llegó perfecto, me encantó la cartera!')],
        [1500, 'out', tr(locale, 'Que alegria, Patrícia! Obrigado pela foto 🌸', '¡Qué alegría, Patrícia! Gracias por la foto 🌸'), 2],
      ],
    },
  ];
};

function message(thread, [minutes, kind, text, by], position) {
  const c = customer(thread.index);
  const inbound = kind === 'in';
  return {
    id: 60000 + thread.index * 100 + position,
    id_customer: c.id,
    id_channel: thread.id_channel ?? undefined,
    direction: inbound ? 'inbound' : 'outbound',
    type: 'text',
    message: text,
    media_id: null,
    media_mime_type: null,
    channel: thread.channel,
    subject: thread.channel === 'email' ? 'Atacado' : null,
    media_url: null,
    status: inbound ? 'received' : 'accepted',
    delivery_status: inbound ? null : 'read',
    error_code: null,
    error_message: null,
    delivered_at: inbound ? null : minutesAgo(minutes),
    read_at: inbound ? null : minutesAgo(minutes),
    from_name: inbound ? c.name : null,
    created_at: minutesAgo(minutes),
    reactions: [],
    replied_to: null,
    revoked: false,
    media_voice: false,
    origin: kind === 'ai' ? 'ai' : 'whatsapp',
    edited: false,
    forwarded: false,
    sent_at: inbound ? null : minutesAgo(minutes),
    received_at: inbound ? minutesAgo(minutes) : null,
    sent_by: inbound || kind === 'ai' ? null : person(by ?? 0),
    template_buttons: [],
    template_cards: [],
  };
}

function conversation(thread, { closed = false } = {}) {
  const c = customer(thread.index);
  const last = thread.messages.at(-1);
  const kind = last[1];
  return {
    id_customer: c.id,
    platform_customer_id: 30000 + thread.index,
    name: c.name,
    phone: thread.channel === 'instagram' ? null : c.phone,
    email: c.email,
    instagram_username: thread.channel === 'instagram' ? c.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(' ', '.') : null,
    id_instagram_channel: thread.channel === 'instagram' ? INSTAGRAM.id : null,
    instagram_profile: null,
    image: null,
    last_message_preview: last[2].slice(0, 60),
    last_interaction_at: minutesAgo(last[0]),
    unread_count: thread.unread,
    mentioned: false,
    lists: thread.lists,
    is_pinned: Boolean(thread.pinned),
    is_favorite: false,
    is_blocked: false,
    waiting_since: thread.waiting ? minutesAgo(thread.waiting) : null,
    last_message_direction: kind === 'in' ? 'inbound' : 'outbound',
    last_message_status: kind === 'in' ? 'received' : 'accepted',
    last_message_delivery_status: kind === 'in' ? null : 'read',
    last_message_type: 'text',
    id_session: sessionId(thread.index),
    closed_at: closed ? minutesAgo(last[0] - 5) : null,
    channel: thread.channel,
    id_channel: thread.id_channel,
    assignment: thread.assignment,
    ai: thread.ai ?? null,
    // Com outra pessoa, a dona da conta acompanha: para responder, assume
    abilities: (() => {
      const other = thread.assignment?.member && thread.assignment.member.id !== DEMO.ownerId;
      return { reply: !other, take: Boolean(other), transfer: true, close: true, following: Boolean(other) };
    })(),
  };
}

// Encerradas: duas conversas antigas
const CLOSED = (locale) => [
  { index: 7, channel: 'whatsapp', id_channel: 301, unread: 0, lists: [], assignment: { member: person(1), team: null, by: null, assigned_at: isoDaysAgo(2) },
    messages: [[2900, 'in', tr(locale, 'Obrigada pela ajuda!', '¡Gracias por la ayuda!')], [2880, 'out', tr(locale, 'Nós que agradecemos 💜', 'Gracias a ti 💜'), 1]] },
  { index: 8, channel: 'whatsapp', id_channel: 302, unread: 0, lists: [], assignment: { member: person(2), team: null, by: null, assigned_at: isoDaysAgo(3) },
    messages: [[4400, 'in', tr(locale, 'Recebi o cupom, valeu!', '¡Recibí el cupón, gracias!')], [4380, 'out', tr(locale, 'Aproveite! 🌷', '¡Aprovéchalo! 🌷'), 2]] },
];

function listConversations(locale, query) {
  const status = query.get('status');
  if (status === 'closed') return CLOSED(locale).map((thread) => conversation(thread, { closed: true }));
  let threads = THREADS(locale);
  if (status === 'unread') threads = threads.filter((thread) => thread.unread);
  if (status === 'mine') threads = threads.filter((thread) => thread.assignment?.member?.id === DEMO.ownerId);
  if (status === 'new') threads = threads.filter((thread) => thread.waiting && thread.messages.every(([, kind]) => kind === 'in'));
  if (status === 'favorite') threads = [];
  return threads.map((thread) => conversation(thread));
}

function threadOf(locale, idCustomer) {
  return [...THREADS(locale), ...CLOSED(locale)].find((thread) => customer(thread.index).id === idCustomer);
}

function messagesOf(locale, idCustomer) {
  const thread = threadOf(locale, idCustomer);
  if (!thread) return { messages: [], next_cursor: null, has_more: false, window: { open: false, expires_at: null } };
  const c = customer(thread.index);
  const lastIn = thread.messages.filter(([, kind]) => kind === 'in').at(0);
  const notes = thread.index === 0
    ? [{
      id: 7001, id_customer: c.id, id_channel: 301,
      body: tr(locale, 'Cliente VIP: já comprou 5 vezes. Pode liberar a troca sem custo.', 'Clienta VIP: ya compró 5 veces. Se puede hacer el cambio sin costo.'),
      author: person(1), mentions: [], created_at: minutesAgo(20),
    }]
    : [];
  return {
    messages: thread.messages.map((item, position) => message(thread, item, position)),
    next_cursor: null,
    has_more: false,
    has_previous_sessions: false,
    window: {
      open: thread.index !== 6,
      expires_at: thread.index === 6 ? minutesAgo(60) : new Date(new Date(minutesAgo(lastIn?.[0] ?? 0)).getTime() + 24 * 3600_000).toISOString(),
      channel: thread.channel,
      free_entry: null,
    },
    thread: { other_app: false, since: null, summary: null },
    transfers: thread.index === 4
      ? [{ id: 5101, to: null, to_team: SERVICE_TEAM(locale), by: person(1), note: tr(locale, 'Troca de tamanho, pedido #10391', 'Cambio de talla, pedido #10391'), created_at: minutesAgo(108) }]
      : [],
    calls: [],
    notes,
    ticket_events: [],
    ai: thread.ai ?? null,
    closures: [],
    previous: null,
  };
}

const QUICK_ANSWERS = (locale) => [
  [tr(locale, 'prazo', 'plazo'), tr(locale, 'Oi, {{customer_first_name}}! O prazo de entrega é de 3 a 7 dias úteis depois da postagem. 🚚', '¡Hola, {{customer_first_name}}! El plazo de entrega es de 3 a 7 días hábiles después del envío. 🚚')],
  [tr(locale, 'troca', 'cambio'), tr(locale, 'Você pode trocar em até 30 dias. É só responder com o número do pedido que a gente cuida de tudo 💜', 'Puedes cambiar hasta 30 días después. Responde con el número de pedido y nos encargamos de todo 💜')],
  ['pix', tr(locale, 'Pedidos pagos no Pix até as 14h são postados no mesmo dia.', 'Los pedidos pagados con Pix hasta las 14 h se envían el mismo día.')],
  ['medidas', tr(locale, 'Segue a nossa tabela de medidas: lojaflorescer.com.br/medidas', 'Aquí está nuestra tabla de medidas: lojaflorescer.com.br/medidas')],
].map(([command, text], index) => ({ id: 1100 + index, command, message: text, created_at: isoDaysAgo(60), updated_at: isoDaysAgo(10) }));

const CLOSE_REASONS = (locale) => ({
  reasons: [
    tr(locale, 'Troca', 'Cambio'), tr(locale, 'Entrega', 'Entrega'), tr(locale, 'Pagamento', 'Pago'),
    tr(locale, 'Dúvida sobre produto', 'Duda sobre producto'), tr(locale, 'Pós-venda', 'Posventa'),
  ].map((name, index) => ({ id: 1300 + index, name, channels: [], teams: [] })),
  required: true,
});


// ─── Agente de IA ───────────────────────────────────────────
const aiChannel = (locale, overrides = {}) => ({
  channel: 'whatsapp',
  id_channel: 301,
  label: 'Atendimento',
  enabled: true,
  name: 'Flora',
  schedule: 'off_hours',
  full_days: ['2026-11-27', '2026-11-30'],
  instructions: tr(locale,
    'Chame a cliente pelo primeiro nome. Para troca de tamanho, peça o número do pedido e confirme o tamanho novo antes de passar para a equipe.',
    'Llama a la clienta por su nombre. Para cambios de talla, pide el número de pedido y confirma la talla nueva antes de pasar al equipo.'),
  id_handoff_team: 41,
  id_handoff_person: null,
  resume_after_minutes: 10,
  audience: 'consumers',
  follow_up_minutes: 30,
  close_after_minutes: 180,
  updated_at: isoDaysAgo(3),
  ...overrides,
});

const aiOverview = (locale) => ({
  channels: [
    { ...aiChannel(locale), detail: '+55 11 94000-1234', conversations_30d: 412, resolved_30d: 318 },
    { ...aiChannel(locale, { id_channel: 302, label: 'Vendas', enabled: false, name: null, schedule: 'always', full_days: [], instructions: null, id_handoff_team: null }), detail: '+55 11 94000-5678', conversations_30d: 0, resolved_30d: 0 },
    { ...aiChannel(locale, { channel: 'email', id_channel: EMAIL_SENDER.id, label: EMAIL_SENDER.name, enabled: false, name: null, schedule: 'always', full_days: [], instructions: null, id_handoff_team: null }), detail: EMAIL_SENDER.name, conversations_30d: 0, resolved_30d: 0 },
    { ...aiChannel(locale, { channel: 'instagram', id_channel: INSTAGRAM.id, label: `@${INSTAGRAM.handle}`, schedule: 'always', name: 'Flora', full_days: [], id_handoff_team: null }), detail: `@${INSTAGRAM.handle}`, conversations_30d: 156, resolved_30d: 131 },
  ],
  knowledge: { total: 6, ready: 5, processing: 1, failed: 0, limit: 100, brand_ready: true },
});

const WEEK_RANGES = [{ start: '09:00', end: '18:00' }];

const aiChannelDetail = (locale, channel, id) => {
  const base = channel === 'instagram'
    ? aiChannel(locale, { channel: 'instagram', id_channel: id, label: `@${INSTAGRAM.handle}`, schedule: 'always', full_days: [], id_handoff_team: null })
    : aiChannel(locale, { id_channel: id, label: WHATSAPP_NUMBERS.find((n) => n.id === id)?.nickname ?? 'Atendimento' });
  return {
    ...base,
    hours: { date: '2026-11-20', ranges: WEEK_RANGES, special: null, defined: true },
    special_days: [
      { date: '2026-12-25', name: tr(locale, 'Natal', 'Navidad'), ranges: [] },
      { date: '2027-01-01', name: tr(locale, 'Confraternização Universal', 'Año Nuevo'), ranges: [] },
    ],
  };
};

const knowledgeSource = (id, type, title, extra = {}) => ({
  id, type, status: 'ready', title, filename: null, url: null, refresh_weekly: false, content: null,
  question: null, alternatives: [], bytes: 0, pages: 0, error: null, error_label: null,
  uses_count: 0, last_used_at: null, synced_at: isoDaysAgo(2), created_at: isoDaysAgo(40), updated_at: isoDaysAgo(2), ...extra,
});

const KNOWLEDGE = (locale) => [
  knowledgeSource(2101, 'file', tr(locale, 'Política de trocas e devoluções', 'Política de cambios y devoluciones'), { filename: tr(locale, 'politica-de-trocas.pdf', 'politica-de-cambios.pdf'), bytes: 184320, uses_count: 214, last_used_at: isoDaysAgo(0, 1) }),
  knowledgeSource(2102, 'file', tr(locale, 'Tabela de medidas', 'Tabla de medidas'), { filename: tr(locale, 'tabela-de-medidas.xlsx', 'tabla-de-medidas.xlsx'), bytes: 24576, uses_count: 187, last_used_at: isoDaysAgo(0, 2) }),
  knowledgeSource(2103, 'site', tr(locale, 'Central de ajuda da loja', 'Centro de ayuda de la tienda'), { url: `${DEMO.storeUrl}/ajuda`, pages: 18, refresh_weekly: true, uses_count: 96, last_used_at: isoDaysAgo(1) }),
  knowledgeSource(2104, 'url', tr(locale, 'Página de entregas', 'Página de envíos'), { url: `${DEMO.storeUrl}/entregas`, pages: 1, refresh_weekly: true, uses_count: 73, last_used_at: isoDaysAgo(0, 5) }),
  knowledgeSource(2105, 'faq', tr(locale, 'Vocês entregam em Portugal?', '¿Envían a Portugal?'), {
    question: tr(locale, 'Vocês entregam em Portugal?', '¿Envían a Portugal?'),
    content: tr(locale, 'Ainda não. Entregamos só no Brasil, para todos os estados.', 'Todavía no. Enviamos solo dentro de Brasil, a todos los estados.'),
    alternatives: [tr(locale, 'Enviam para fora do Brasil?', '¿Envían fuera de Brasil?')], uses_count: 12, last_used_at: isoDaysAgo(4),
  }),
  knowledgeSource(2106, 'text', tr(locale, 'Lançamento da coleção de verão', 'Lanzamiento de la colección de verano'), { status: 'processing', content: '<p>...</p>', synced_at: null }),
];

const SUGGESTIONS = (locale) => [
  { id: 2201, summary: tr(locale, 'A cliente quer saber se dá para retirar o pedido na loja física.', 'La clienta quiere saber si puede retirar el pedido en la tienda física.'), channel: 'whatsapp', customer: CUSTOMERS[9].name, id_customer: CUSTOMERS[9].id, handed_off_at: isoDaysAgo(1, 3) },
  { id: 2202, summary: tr(locale, 'Pergunta se a loja faz embrulho para presente.', 'Pregunta si la tienda hace envoltorio para regalo.'), channel: 'instagram', customer: CUSTOMERS[12].name, id_customer: CUSTOMERS[12].id, handed_off_at: isoDaysAgo(3, 6) },
];

// A conversa de teste: uma resposta da IA para a última pergunta
function simulate(locale, body) {
  const last = (body?.messages ?? []).at(-1)?.text?.toLowerCase() ?? '';
  const wantsPerson = /atendente|pessoa|humano|persona|agente/.test(last);
  if (wantsPerson) {
    return { simulation: {
      reply: tr(locale, 'Claro! Vou chamar alguém da equipe para continuar com você. Em instantes alguém responde por aqui 💜', '¡Claro! Llamo a alguien del equipo para que siga contigo. En unos instantes te responden por aquí 💜'),
      messages: [], tools: [], sources: [],
      handoff: { reason: 'customer_request', label: tr(locale, 'o cliente pediu uma pessoa', 'el cliente pidió una persona'), summary: null },
      finish: false, reaction: null, silent: false, ticket: null,
    } };
  }
  return { simulation: {
    reply: tr(locale,
      'Oi! Você pode trocar em até 30 dias depois de receber o pedido, sem custo na primeira troca. É só me mandar o número do pedido e o tamanho que você quer 😊',
      '¡Hola! Puedes cambiar hasta 30 días después de recibir el pedido, sin costo en el primer cambio. Envíame el número de pedido y la talla que quieres 😊'),
    messages: [], tools: [],
    sources: [{ id: 2101, type: 'file', title: tr(locale, 'Política de trocas e devoluções', 'Política de cambios y devoluciones') }],
    handoff: null, finish: false, reaction: null, silent: false, ticket: null,
  } };
}

const aiRoutes = [
  ['GET', /^\/ai_agent$/, ({ locale }) => ({ agent: aiOverview(locale) })],
  ['GET', /^\/ai_agent\/channels\/(whatsapp|instagram|email)\/(\d+)$/, ({ match, locale }) => ({ agent: aiChannelDetail(locale, match[1], Number(match[2])) })],
  ['GET', /^\/ai_agent\/knowledge$/, ({ locale }) => ({ sources: KNOWLEDGE(locale) })],
  ['GET', /^\/ai_agent\/knowledge\/suggestions$/, ({ locale }) => ({ suggestions: SUGGESTIONS(locale) })],
  ['POST', /^\/ai_agent\/simulate$/, ({ locale, body }) => simulate(locale, body)],
];

export const routes = [
  ...aiRoutes,
  // Canais da loja (lidos por várias áreas)
  ['GET', /^\/channels\/actives$/, ({ query, locale }) => {
    const channel = query.get('channel');
    if (channel === 'instagram') return { channels: [instagramActive()] };
    if (channel === 'email') return { channels: [{ ...EMAIL_SENDER, platform: 'email', templates: [] }] };
    if (channel === 'sms') return { channels: [] };
    return { channels: activeWhatsapp(locale) };
  }],
  ['GET', /^\/channels$/, ({ query, locale }) => {
    const channel = query.get('channel');
    if (channel === 'instagram') return { channels: [instagramAccount()] };
    if (channel === 'email') {
      return { channels: [{
        id: EMAIL_SENDER.id, platform: 'email', created_at: isoDaysAgo(250), updated_at: isoDaysAgo(30), status: 'verified',
        from_name: EMAIL_SENDER.display_name, from_email: EMAIL_SENDER.name, domain: 'lojaflorescer.com.br', dkim_status: 'SUCCESS', mail_from_status: 'SUCCESS',
      }] };
    }
    return { channels: WHATSAPP_NUMBERS.map(whatsappListItem) };
  }],
  ['GET', /^\/channels\/(\d+)$/, ({ match, locale }) => {
    const id = Number(match[1]);
    const number = WHATSAPP_NUMBERS.find((item) => item.id === id);
    if (number) return { channel: whatsappChannel(number, locale) };
    return { channel: { ...instagramAccount(), biography: null, website: DEMO.storeUrl, media_count: 412, follows_count: 310, missing_permissions: [], token_expires_at: isoDaysAgo(-50), checks: { messages: true, comments: true, last_story_at: isoDaysAgo(1), insights: true } } };
  }],
  ['GET', /^\/channels\/(\d+)\/metrics$/, ({ match }) => whatsappMetrics(Number(match[1]))],
  ['GET', /^\/channels\/(\d+)\/calling$/, () => ({ enabled: false })],
  ['GET', /^\/channels\/(\d+)\/username$/, () => ({ username: { username: null, status: null }, suggestions: ['lojaflorescer', 'florescer.moda'] })],
  ['GET', /^\/channels\/whatsapp\/restorable$/, () => ({ numbers: [] })],
  ['GET', /^\/integrations\/email\/domains$/, () => ({ domains: [{
    domain: 'lojaflorescer.com.br', status: 'verified', dkim_status: 'SUCCESS', mail_from_status: 'SUCCESS', senders_count: 1, dns_records: [],
  }] })],
  ['GET', /^\/channels\/(\d+)\/service$/, ({ locale }) => ({ service: serviceSettings(locale) })],

  // Caixa de entrada
  ['GET', /^\/direct_messages\/whatsapp\/assignees$/, ({ locale }) => ({ people: PEOPLE, teams: TEAMS(locale) })],
  ['GET', /^\/user\/inbox_preferences$/, () => ({
    sound_messages: true, sound_scope: 'all', sound_mentions: true, desktop_notifications: true,
    default_sort: 'recent', start_filter: 'all', enter_sends: true,
  })],
  ['GET', /^\/direct_messages\/conversation_rules$/, () => ({ default: { read_on: 'open', typing_indicator: true }, channels: {} })],
  ['GET', /^\/direct_messages\/ai_agent\/channels$/, () => ({ channels: [{ channel: 'whatsapp', id_channel: 301 }, { channel: 'instagram', id_channel: INSTAGRAM.id }] })],
  ['GET', /^\/direct_messages\/lists$/, ({ locale }) => ({
    lists: LISTS(locale).map((list, index) => ({ ...list, created_at: isoDaysAgo(90), updated_at: isoDaysAgo(5), customers_count: [14, 6, 9][index] })),
  })],
  ['GET', /^\/direct_messages\/urgency$/, ({ locale }) => ({ default: URGENCY(locale), channels: {} })],
  ['GET', /^\/direct_messages\/whatsapp\/conversations$/, ({ query, locale }) => {
    const page = paginate(listConversations(locale, query), query);
    return { data: { conversations: page.data }, meta: page.meta };
  }],
  ['GET', /^\/direct_messages\/whatsapp\/conversations\/(\d+)\/messages$/, ({ match, locale }) => messagesOf(locale, Number(match[1]))],
  ['GET', /^\/direct_messages\/whatsapp\/conversations\/(\d+)\/windows$/, () => ({
    windows: WHATSAPP_NUMBERS.map((number) => ({ id_channel: number.id, open: number.id === 301, expires_at: number.id === 301 ? isoDaysAgo(-1) : null })),
  })],
  ['GET', /^\/direct_messages\/quick_answers$/, ({ locale }) => ({ quick_answers: QUICK_ANSWERS(locale) })],
  ['GET', /^\/direct_messages\/close_reasons$/, ({ locale }) => CLOSE_REASONS(locale)],
  ['GET', /^\/surveys\/options$/, () => ({ surveys: [] })],
  ['GET', /^\/tickets\/connections$/, () => ({ connections: [] })],
  ['GET', /^\/surveys\/customers\/\d+$/, () => ({ responses: [] })],
  // Aviso de "digitando…": a resposta não é lida
  ['POST', /^\/direct_messages\/whatsapp\/typing$/, () => ({})],
  ['POST', /^\/direct_messages\/whatsapp\/conversations\/\d+\/agent_typing$/, () => ({})],
  ['GET', /^\/direct_messages\/stickers$/, () => ({ stickers: [] })],
  ['GET', /^\/direct_messages\/customer_blocks$/, () => ({ contacts: [] })],
  ['GET', /^\/direct_messages\/contacts(\/recent)?$/, () => ({
    contacts: CUSTOMERS.slice(0, 8).map((c) => ({ id: c.id, name: c.name, phone: c.phone, email: c.email, image: null, in_service: false, open_channels: [] })),
  })],
];

