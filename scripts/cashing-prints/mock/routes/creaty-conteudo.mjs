// Rotas simuladas só das telas da aba Conteúdo do Creaty. Ficam antes das rotas gerais do
// Creaty (mock/routes/creaty.mjs), então também servem para ajustar uma resposta de lá.
// Tudo inventado: creators e @ fictícios da Loja Florescer, posts desenhados em SVG.
import { PRODUCTS, isoDaysAgo } from '../data.mjs';
import { creatyMocks } from './creaty.mjs';

const es = (locale, pt, esText) => (locale === 'es' ? esText : pt);

/** Página no formato do Creaty: { items, pagination } */
function page(items, query, perPage = 15) {
  const per = Number(query?.get?.('per_page') || perPage);
  const current = Number(query?.get?.('page') || 1);
  return {
    items: items.slice((current - 1) * per, current * per),
    pagination: { page: current, per_page: per, total: items.length, last_page: Math.max(1, Math.ceil(items.length / per)) },
  };
}

/** Foto do post desenhada aqui (degradê com o título): nenhum post de perfil real */
function postArt(title, index, w = 400, h = 500) {
  const pairs = [['#F472B6', '#7C3AED'], ['#F59E0B', '#EC4899'], ['#10B981', '#0EA5E9'], ['#8B5CF6', '#F59E0B']];
  const [a, b] = pairs[index % pairs.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><text x="${w / 2}" y="${h / 2}" font-family="Inter,Arial" font-size="${Math.round(w / 11)}" font-weight="700" text-anchor="middle" fill="#fff">${title}</text><text x="${w / 2}" y="${h / 2 + w / 8}" font-family="Inter,Arial" font-size="${Math.round(w / 22)}" text-anchor="middle" fill="#fff" opacity="0.85">Loja Florescer</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const summary = (row) => ({
  id: row.id, name: row.name, username: row.username, avatar: row.avatar, tier: row.tier,
  origin: row.origin, status: row.status, app_access: row.app_access,
});
const people = (locale) => creatyMocks.affiliates(locale).filter((row) => row.status === 'active');

/** O Instagram da loja conectado, com as hashtags da marca (GET /integrations/instagram) */
function instagram() {
  return {
    platform: 'instagram',
    available: true,
    connected: true,
    needs_reconnect: false,
    missing_permissions: [],
    account: { handle: 'lojaflorescer', name: 'Loja Florescer', picture: null, followers: 18400, connected_at: isoDaysAgo(60), synced_at: isoDaysAgo(0, 1) },
    accounts: [],
    hashtags: [{ tag: 'florescernaloja', posts: 48 }, { tag: 'lookflorescer', posts: 21 }],
    last_30_days: { mentions: 126, from_brand_account: 31 },
    checks: { messages: { granted: true, last_story_at: isoDaysAgo(0, 4) }, hashtags: { used: 2, limit: 30 }, inbox: { granted: true } },
  };
}

/** Posts públicos com as hashtags da loja (GET /creaty/social/instagram/hashtags/posts) */
function hashtagPosts(locale) {
  const rows = people(locale);
  const titles = [es(locale, 'Look do dia', 'Look del día'), es(locale, 'Provador', 'Probador'), es(locale, 'Recebidos', 'Recibidos'), es(locale, 'Verão', 'Verano')];
  return Array.from({ length: 10 }, (_, index) => {
    const person = index % 3 === 2 ? null : rows[index % rows.length];
    const tag = index % 4 === 3 ? 'lookflorescer' : 'florescernaloja';
    const image = postArt(titles[index % titles.length], index);
    return {
      id: `hp-${index + 1}`,
      platform: 'instagram',
      hashtag: tag,
      kind: index % 3 === 0 ? 'reel' : 'post',
      permalink: 'https://example.com/post',
      thumbnail: image,
      media: { url: image, type: 'image' },
      caption: es(locale, `Amei a coleção nova #${tag}`, `Me encantó la colección nueva #${tag}`),
      likes: 120 + index * 37,
      comments: 8 + index * 3,
      posted_at: isoDaysAgo(index, 2),
      deleted_at: null,
      affiliate: person ? summary(person) : null,
      author: { handle: person ? person.username : null, brand: false },
    };
  });
}

/** O post que a loja pediu para usar (licença) ou impulsionar, como o conteúdo aparece em Menções */
function mention(locale, person, kind, index) {
  const image = postArt(es(locale, 'Look do dia', 'Look del día'), index);
  return {
    id: `mt-${index + 1}`,
    affiliate: summary(person),
    author: { handle: person.username, member: 'program' },
    platform: 'instagram',
    kind,
    permalink: 'https://example.com/post',
    thumbnail: image,
    media: { url: image, type: 'image' },
    via: 'creator_feed',
    caption: es(locale, 'Meu vestido favorito da @lojaflorescer #publi', 'Mi vestido favorito de @lojaflorescer #publi'),
    posted_at: isoDaysAgo(index + 2, 3),
    metrics: { reach: 4900 + index * 870, views: 7800, likes: 390, comments: 24, shares: 11 },
    insights: true,
    disclosure: 'ok',
    status: 'valid',
    counts: { deliverables: [], points: 20 },
    usage: null,
    campaign: null,
    note: null,
    deleted_at: null,
  };
}

const REELS = { kind: 'reel', quantity: 2, requirements: { mention: true, hashtags: [], disclosure: true, link: false } };

/** As parcerias: um acordo, um pedido de direitos com contraproposta, um anúncio no ar e uma amostra */
function partnerships(locale) {
  const rows = people(locale);
  return [
    {
      id: 'pt-1', kind: 'license', status: 'negotiating', affiliate: summary(rows[2]),
      title: es(locale, 'Post do Vestido Midi Floral', 'Post del Vestido Midi Floral'), label: 'Contraproposta', fee_cents: 30000,
      preview: es(locale, 'Topo por R$ 400,00 por 90 dias, pode ser?', '¿Acepto por R$ 400,00 por 90 días, te parece?'),
      unread: true, awaiting_store: true, updated_at: isoDaysAgo(0, 2),
    },
    {
      id: 'pt-2', kind: 'deal', status: 'negotiating', affiliate: summary(rows[0]),
      title: es(locale, 'Reels da Coleção Verão', 'Reels de la Colección Verano'), label: 'Em conversa', fee_cents: 45000,
      preview: es(locale, 'Combinado! Posto os dois Reels até sexta.', '¡Trato hecho! Publico los dos Reels hasta el viernes.'),
      unread: false, awaiting_store: false, updated_at: isoDaysAgo(0, 6),
    },
    {
      id: 'pt-3', kind: 'boost', status: 'accepted', affiliate: summary(rows[1]),
      title: es(locale, 'Reels do provador', 'Reels del probador'), label: 'No ar', fee_cents: 20000,
      preview: es(locale, 'Código enviado, já pode subir o anúncio.', 'Código enviado, ya puedes subir el anuncio.'),
      unread: false, awaiting_store: false, updated_at: isoDaysAgo(2),
    },
    {
      id: 'pt-4', kind: 'sample', status: 'accepted', affiliate: summary(rows[5]),
      title: es(locale, 'Vestido da Coleção Verão', 'Vestido de la Colección Verano'), label: 'Aceita', fee_cents: null,
      preview: es(locale, 'Chegou! Amei a peça, posto essa semana.', '¡Llegó! Me encantó la prenda, la publico esta semana.'),
      unread: false, awaiting_store: false, updated_at: isoDaysAgo(3),
    },
  ];
}

function partnershipDetail(locale, id) {
  const list = partnerships(locale);
  const item = list.find((row) => row.id === id) ?? list[0];
  const rows = people(locale);
  const person = rows.find((row) => row.id === item.affiliate.id) ?? rows[0];
  const name = person.name.split(' ')[0];
  const messages = item.kind === 'license'
    ? [
      { id: 'm1', from: 'brand', text: es(locale, `Oi, ${name}! Amamos o seu post com o Vestido Midi Floral. Podemos usar nas redes da loja e na página do produto?`, `¡Hola, ${name}! Nos encantó tu post con el Vestido Midi Floral. ¿Podemos usarlo en las redes de la tienda y en la página del producto?`), sent_at: isoDaysAgo(1, 5) },
      { id: 'm2', from: 'me', text: es(locale, 'Oi! Que bom que gostaram. Topo por R$ 400,00 por 90 dias, pode ser?', '¡Hola! Qué bueno que les gustó. ¿Acepto por R$ 400,00 por 90 días, te parece?'), sent_at: isoDaysAgo(0, 2) },
    ]
    : [
      { id: 'm1', from: 'brand', text: es(locale, `Oi, ${name}! Queremos você no lançamento da coleção nova.`, `¡Hola, ${name}! Te queremos en el lanzamiento de la nueva colección.`), sent_at: isoDaysAgo(1, 5) },
      { id: 'm2', from: 'me', text: item.preview, sent_at: item.updated_at },
    ];
  return {
    ...item,
    messages,
    deal: item.kind === 'deal' ? { deliverables: [REELS], due_at: isoDaysAgo(-6) } : null,
    license: item.kind === 'license'
      ? {
        mention: mention(locale, person, 'post', 2), channels: ['organic_social', 'ecommerce'], duration_days: 60, credit: true,
        starts_at: null, ends_at: null, counter: { fee_cents: 40000, duration_days: 90 },
      }
      : null,
    boost: item.kind === 'boost'
      ? {
        mention: mention(locale, person, 'reel', 1), duration_days: 14, ad_commission: { percent: 14, fixed_cents: null },
        code_hint: 'AB12••••', link: 'https://example.com/anuncio', results: { clicks: 812, orders: 23, revenue_cents: 436770 }, counter: null,
      }
      : null,
    sample: item.kind === 'sample' ? { request_id: 'sr-4', status: 'shipped' } : null,
  };
}

/** Publicações da loja no app das creators (GET /creaty/publications) */
function publications(locale) {
  const silver = { level: 2, name: es(locale, 'Prata', 'Plata') };
  const product = PRODUCTS[0];
  return [
    {
      id: 'pb-1', kind: 'post', status: 'live', title: es(locale, 'Coleção Verão no ar', 'Colección Verano disponible'),
      text: es(locale, 'Os vestidos novos chegaram. Gere o seu link e mostre nos stories.', 'Llegaron los vestidos nuevos. Genera tu enlace y muéstralos en tus historias.'),
      image: product.image, target: { type: 'product', id: String(product.id), title: product.name },
      audience: { type: 'all', tier: null, campaign: null }, publish_at: isoDaysAgo(2), ends_at: null,
      stats: { reach: 38, clicks: 24, links: 17 },
    },
    {
      id: 'pb-2', kind: 'notice', status: 'ended', title: es(locale, 'Sentimos sua falta', 'Te extrañamos'),
      text: es(locale, 'Tem bônus de 15% na Coleção Verão. Que tal voltar a postar?', 'Hay un bono de 15% en la Colección Verano. ¿Qué tal si vuelves a publicar?'),
      image: null, target: null, audience: { type: 'idle', tier: null, campaign: null }, publish_at: isoDaysAgo(4), ends_at: null,
      stats: { reach: 9, clicks: 5, links: 3 }, push: true, push_metrics: { sent: 9, delivered: 9, opened: 6, dismissed: 1, suppressed: 0 },
    },
    {
      id: 'pb-3', kind: 'story', status: 'scheduled', title: es(locale, 'Bastidores do provador', 'Detrás de escena del probador'),
      text: es(locale, 'Amanhã tem peça nova no provador.', 'Mañana hay prenda nueva en el probador.'),
      image: PRODUCTS[3].image, target: { type: 'campaign', id: '301', title: es(locale, 'Coleção Verão', 'Colección Verano') },
      audience: { type: 'tier', tier: silver, campaign: null }, publish_at: isoDaysAgo(-1), ends_at: isoDaysAgo(-2),
      stats: { reach: 0, clicks: 0, links: 0 },
    },
  ];
}

export const routes = [
  ['GET', /^\/creaty\/social\/instagram\/hashtags\/posts$/, ({ locale, query }) => page(hashtagPosts(locale), query, 20)],
  ['GET', /^\/creaty\/partnerships$/, ({ locale, query }) => {
    const kind = query.get('kind');
    const list = partnerships(locale).filter((row) => !kind || kind === 'all' || row.kind === kind);
    return { ...page(list, query), awaiting: 1 };
  }],
  ['GET', /^\/creaty\/partnerships\/([\w-]+)$/, ({ locale, match }) => partnershipDetail(locale, match[1])],
  ['GET', /^\/creaty\/publications$/, ({ locale, query }) => {
    const kind = query.get('kind');
    const list = publications(locale).filter((row) => !kind || kind === 'all' || row.kind === kind);
    return { ...page(list, query), notices_today: 1 };
  }],
];

/** O Instagram da loja conectado: só nos prints das hashtags (a rota é da área de integrações) */
export const instagramStatus = instagram;
