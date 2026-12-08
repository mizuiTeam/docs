// Rotas simuladas da área: integracoes (catálogo de Aplicativos, conectar plataformas e ERPs, Linear
// e os apps de IA). Os canais (números de WhatsApp, Instagram, e-mail) são da área conversas.
import fs from 'node:fs';
import path from 'node:path';
import { DEMO, isoDaysAgo } from '../data.mjs';
import { routes as contaIntegracoes } from './conta-integracoes.mjs';

/* ---------- Logos ---------- */

const LOGOS = path.resolve(import.meta.dirname, '../../../../content/images/logos/plataformas');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

/** A logo da central (content/images/logos) embutida: o print não depende de rede */
const logo = (file) => `data:${MIME[path.extname(file)]};base64,${fs.readFileSync(path.join(LOGOS, file)).toString('base64')}`;

/** Ícone genérico (não é marca) para os canais sem logo própria: fundo na cor e símbolo branco */
const icon = (color, symbol) => `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/>${symbol}</svg>`,
).toString('base64')}`;

const ENVELOPE = '<rect x="14" y="20" width="36" height="25" rx="4" fill="none" stroke="#fff" stroke-width="4"/><path d="M16 23l16 12 16-12" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>';
const BUBBLE = '<path d="M14 20a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H28l-9 8v-8h1a6 6 0 0 1-6-6z" fill="#fff"/><circle cx="24" cy="28" r="2.6" fill="#0EA5E9"/><circle cx="32" cy="28" r="2.6" fill="#0EA5E9"/><circle cx="40" cy="28" r="2.6" fill="#0EA5E9"/>';

/* ---------- Catálogo (/integrations/v2) ---------- */

// Os nomes das categorias vêm do banco, em português, nos dois idiomas (como a API manda hoje)
const CATEGORIES = {
  ecommerce: { id: 1, name: 'E-commerce', slug: 'ecommerce', color: 'purple', allows_multiple: false },
  marketing: { id: 3, name: 'Marketing', slug: 'marketing', color: 'green', allows_multiple: true },
  projects: { id: 4, name: 'Gestão de Projetos', slug: 'gestao-de-projetos', color: 'blue', allows_multiple: true },
  erp: { id: 2, name: 'ERP', slug: 'erp', color: 'orange', allows_multiple: false },
};

/** Uma conexão da loja: "Y-m-d H:i:s", como a API manda */
const connection = (id, idStore, days) => ({
  id,
  id_store: idStore,
  connected_at: isoDaysAgo(days).slice(0, 19).replace('T', ' '),
});

// Na ordem do catálogo: a ordem das categorias é a dos chips
const APPS = [
  { id: 1, name: 'nuvemshop', image: logo('nuvemshop.jpeg'), category: 'ecommerce', store: '2841093' },
  { id: 2, name: 'bagy', image: logo('bagy.jpeg'), category: 'ecommerce', store: '58214' },
  { id: 3, name: 'tray', image: logo('tray.jpg'), category: 'ecommerce', store: '1049372' },
  { id: 4, name: 'yampi', image: logo('yampi.png'), category: 'ecommerce', store: 'lojaflorescer' },
  { id: 5, name: 'lojaintegrada', image: logo('loja-integrada.png'), category: 'ecommerce', store: '318427' },
  { id: 6, name: 'shopify', image: logo('shopify.png'), category: 'ecommerce', soon: true },
  { id: 10, name: 'instagram', image: '/assets/images/integracoes/instagram.svg', category: 'marketing', active: true, store: '17841400000000000' },
  { id: 11, name: 'whatsapp', image: '/assets/images/brands/whatsapp.svg', category: 'marketing', active: true, store: null },
  { id: 12, name: 'email', image: icon('#7C3AED', ENVELOPE), category: 'marketing', active: true, store: null },
  { id: 13, name: 'sms', image: icon('#0EA5E9', BUBBLE), category: 'marketing' },
  { id: 20, name: 'linear', image: null, category: 'projects', active: true, store: null },
  { id: 30, name: 'bling', image: null, category: 'erp', store: '7203918400' },
  { id: 31, name: 'olist', image: null, category: 'erp', store: '936102' },
];

/** O app como a API manda; `connected` liga os nomes dados (prints do estado conectado) */
function partner(app, connected = []) {
  const active = Boolean(app.active) || connected.includes(app.name);
  return {
    id: app.id,
    name: app.name,
    image: app.image,
    category: CATEGORIES[app.category],
    coming_soon: Boolean(app.soon),
    active,
    integrations: active ? [connection(700 + app.id, app.store ?? null, app.category === 'marketing' ? 210 : 45)] : [],
  };
}

export const catalog = (connected = []) => APPS.map((app) => partner(app, connected));

/**
 * Ajuste de um print (o `mock` do shot): liga (`on`) ou desliga (`off`) apps do catálogo, para
 * mostrar uma plataforma conectada ou o Linear antes de conectar
 */
export const withApps = ({ on = [], off = [] } = {}) => [
  'GET', /^\/integrations\/v2$/,
  () => ({ partners: catalog(on).map((app) => (off.includes(app.name) ? { ...app, active: false, integrations: [] } : app)) }),
];

/** Também o detalhe (`/integrations/v2/{id}`) com o app ligado: o painel lateral lê os dois */
export const withAppDetail = ({ on = [], off = [] } = {}) => [
  'GET', /^\/integrations\/v2\/(\d+)$/,
  (result) => {
    const app = result?.data ?? result;
    const active = on.includes(app.name) || (app.active && !off.includes(app.name));
    const base = APPS.find((item) => item.id === app.id);
    return { ...app, active, integrations: active ? [connection(700 + app.id, base?.store ?? null, 45)] : [] };
  },
];

/* ---------- Campos de conexão (installFields de cada plataforma, no backend) ---------- */

const field = (name, label, placeholder, { type = 'text', required = true, value = null, maxLength = 255 } = {}) => ({
  name, label, placeholder, type, default: value, required, readonly: type === 'copy', secret: type === 'password',
  validation: { type: 'string', is_url: false, is_email: false, pattern: null, patternFlags: null, minLength: null, maxLength, minValue: null, maxValue: null },
});

// Os rótulos vêm do backend em português, também no painel em espanhol
const FIELDS = {
  bagy: [field('access_token', 'Token de acesso', 'Informe o token de API gerado no painel da Bagy', { type: 'password', maxLength: 4096 })],
  tray: [
    field('store_url', 'URL da loja', 'Informe a URL da sua loja Tray'),
    field('code', 'Código de autorização', 'Informe o código gerado pela Tray'),
  ],
  lojaintegrada: [
    field('store_url', 'URL da loja', 'Informe a URL da sua loja na Loja Integrada'),
    field('access_token', 'Chave de API', 'Informe a chave de API gerada no painel da Loja Integrada', { type: 'password' }),
  ],
  olist: [
    field('redirect_url', 'URL de redirecionamento (cole no aplicativo criado no Olist)', null, { type: 'copy', required: false, value: 'https://api.cashing.com.br/integrations/oauth/olist/callback' }),
    field('client_id', 'Client ID', 'Gerado ao salvar o aplicativo no Olist'),
    field('client_secret', 'Client Secret', 'Gerado ao salvar o aplicativo no Olist', { type: 'password', maxLength: 1024 }),
  ],
  shopify: [field('store_url', 'Endereço da loja na Shopify', 'minhaloja.myshopify.com')],
};

const detail = (id) => {
  const app = APPS.find((item) => item.id === id) ?? APPS[0];
  return { ...partner(app), fields: FIELDS[app.name] ?? [] };
};

/* ---------- Configurações do ERP ---------- */

const situation = (id, name, paid, inherited = null) => ({ id, name, inherited, paid });

const ERP = {
  bling: {
    company: { name: 'Florescer Moda Ltda.', document: '00.000.000/0001-00' },
    channels: (locale) => [
      { id: '204118', name: locale === 'es' ? 'Tienda Nuvemshop' : 'Loja Nuvemshop', type: 'Nuvemshop', import: false, default: false, is_ecommerce: true, overridden: false, active: true },
      { id: '204122', name: 'Shopee Florescer', type: 'Shopee', import: true, default: true, is_ecommerce: false, overridden: false, active: true },
      { id: '204131', name: 'Mercado Livre', type: 'Mercado Livre', import: true, default: true, is_ecommerce: false, overridden: false, active: true },
      { id: '0', name: null, type: null, import: true, default: true, is_ecommerce: false, overridden: false, active: true },
    ],
    situations: [
      situation(6, 'Em aberto', false), situation(9, 'Atendido', true), situation(15, 'Em andamento', true),
      situation(24, 'Verificado', true), situation(12, 'Cancelado', false), situation(21001, 'Pago e embalado', true, 9),
    ],
    paid: [9, 15, 24],
    webhook_url: null,
  },
  olist: {
    company: { name: 'Florescer Moda Ltda.', document: '00.000.000/0001-00' },
    channels: (locale) => [
      { id: '11', name: locale === 'es' ? 'Tienda Nuvemshop' : 'Loja Nuvemshop', type: 'Nuvemshop', import: false, default: false, is_ecommerce: true, overridden: false, active: true },
      { id: '12', name: 'Amazon', type: 'Amazon', import: true, default: true, is_ecommerce: false, overridden: false, active: true },
      { id: '0', name: null, type: null, import: true, default: true, is_ecommerce: false, overridden: false, active: true },
    ],
    situations: [
      situation(1, 'Em aberto', false), situation(2, 'Aprovado', true), situation(3, 'Preparando envio', true),
      situation(4, 'Faturado', true), situation(5, 'Enviado', true), situation(6, 'Entregue', true), situation(7, 'Cancelado', false),
    ],
    paid: [2, 3, 4, 5, 6],
    webhook_url: 'https://api.cashing.com.br/webhooks/olist/EXEMPLO-endereco-ficticio',
  },
};

/** As configurações do ERP: o Bling por padrão; o print do Olist ajusta com `erpSettings('olist')` */
export const erpSettings = (platform = 'bling', locale = 'pt') => {
  const erp = ERP[platform];
  return {
    platform,
    company: erp.company,
    connected_at: isoDaysAgo(45),
    ecommerce: 'nuvemshop',
    ecommerce_name: 'Nuvemshop',
    catalog: { value: 'auto', effective: 'ecommerce' },
    channels: erp.channels(locale),
    situations: erp.situations,
    paid_situations: erp.paid,
    paid_situations_default: true,
    import_customers: true,
    webhook_url: erp.webhook_url,
  };
};

/* ---------- Linear ---------- */

/** O Linear conectado (`/tickets/connections` é da área conversas: os prints ajustam com este) */
export const LINEAR_CONNECTIONS = {
  connections: [{
    provider: 'linear',
    workspace: { id: 'ws-florescer', name: 'Florescer', url: 'https://linear.app/florescer-exemplo' },
    default_team_id: 'team-atd',
    connected_by: { id: DEMO.ownerId, name: DEMO.ownerName, image: null },
    connected_at: isoDaysAgo(30),
    updated_at: isoDaysAgo(30),
  }],
  providers: ['linear'],
};

export const NO_TICKET_CONNECTIONS = { connections: [], providers: ['linear'] };

const STATUSES = (locale) => [
  { id: 'st-backlog', name: 'Backlog', type: 'backlog', color: '#bec2c8' },
  { id: 'st-todo', name: locale === 'es' ? 'Por hacer' : 'A fazer', type: 'todo', color: '#e2e2e2' },
  { id: 'st-progress', name: locale === 'es' ? 'En curso' : 'Em andamento', type: 'in_progress', color: '#f2c94c' },
  { id: 'st-done', name: locale === 'es' ? 'Hecho' : 'Concluído', type: 'done', color: '#5e6ad2' },
  { id: 'st-canceled', name: locale === 'es' ? 'Cancelado' : 'Cancelado', type: 'canceled', color: '#95a2b3' },
];

const TEAMS = (locale) => [
  { id: 'team-atd', name: locale === 'es' ? 'Atención' : 'Atendimento', key: 'ATD', statuses: STATUSES(locale), labels: [{ id: 'lb-troca', name: locale === 'es' ? 'Cambio' : 'Troca', color: '#f2994a' }, { id: 'lb-entrega', name: locale === 'es' ? 'Entrega' : 'Entrega', color: '#4ea7fc' }] },
  { id: 'team-log', name: locale === 'es' ? 'Logística' : 'Logística', key: 'LOG', statuses: STATUSES(locale), labels: [] },
];

const MEMBERS = [
  { id: 'mb-ana', name: DEMO.ownerName, image: null },
  { id: 'mb-carla', name: 'Carla Mendes', image: null },
  { id: 'mb-rafael', name: 'Rafael Lima', image: null },
];

const ticket = (locale, id, key, title, statusIndex, priority, assignee, days, team = 0) => ({
  id,
  id_customer: 0,
  provider: 'linear',
  key,
  title,
  url: `https://linear.app/florescer-exemplo/issue/${key}`,
  status: STATUSES(locale)[statusIndex],
  priority,
  assignee: assignee === null ? null : MEMBERS[assignee],
  team: (({ id: teamId, name, key: teamKey }) => ({ id: teamId, name, key: teamKey }))(TEAMS(locale)[team]),
  author: { id: DEMO.ownerId, name: DEMO.ownerName, image: null },
  created_at: isoDaysAgo(days),
  updated_at: isoDaysAgo(Math.max(0, days - 1)),
  synced_at: isoDaysAgo(0, 1),
});

const tickets = (locale, customer) => [
  ticket(locale, 8101, 'ATD-142', locale === 'es' ? 'Cambio de talla del Vestido Midi Floral' : 'Troca de tamanho do Vestido Midi Floral', 2, 2, 1, 1),
  ticket(locale, 8102, 'LOG-58', locale === 'es' ? 'Pedido #10482 con retraso en la entrega' : 'Pedido #10482 com atraso na entrega', 1, 1, 2, 3, 1),
  ticket(locale, 8103, 'ATD-117', locale === 'es' ? 'Cupón BEMVINDA10 no aplicado' : 'Cupom BEMVINDA10 não aplicado', 3, 3, 0, 20),
].map((item) => ({ ...item, id_customer: customer }));

/* ---------- Apps de IA (/user/connected_apps) e autorização (/oauth/authorizations) ---------- */

const AI_CATALOG = [
  ['claude', 'Claude', 'Anthropic', 'oauth'], ['claude_code', 'Claude Code', 'Anthropic', 'oauth'],
  ['chatgpt', 'ChatGPT', 'OpenAI', 'oauth'], ['codex', 'Codex', 'OpenAI', 'oauth'],
  ['gemini_cli', 'Gemini CLI', 'Google', 'oauth'], ['cursor', 'Cursor', 'Anysphere', 'oauth'],
  ['vscode', 'Visual Studio Code', 'Microsoft', 'oauth'], ['grok', 'Grok', 'xAI', 'token'],
].map(([key, name, vendor, connection]) => ({ key, name, vendor, connection }));

const MCP_URL = 'https://api.cashing.com.br/mcp';

const CLAUDE_CONNECTION = {
  id: 502, name: 'Claude', abilities: ['customers:read', 'orders:read', 'analytics:read', 'segments:read', 'segments:write'],
  oauth: true, app: 'claude', authorized_by: DEMO.ownerName, status: 'active',
  last_used_at: isoDaysAgo(1), expires_at: null, revoked_at: null, created_at: isoDaysAgo(14),
};

/** As IAs: o Claude conectado pela dona e pela Carla. `{ connected: false }`: nenhuma conectada */
export const connectedApps = ({ connected = true } = {}) => ({
  connections: connected ? [CLAUDE_CONNECTION] : [],
  catalog: AI_CATALOG,
  mcp_url: MCP_URL,
  team: connected ? [{ app: 'claude', people: [{ id: DEMO.ownerId, name: DEMO.ownerName, image: null }, { id: 900007, name: 'Carla Mendes', image: null }] }] : [],
});

/** O catálogo de permissões dos tokens, o mesmo da tela de Tokens de API (área conta-integracoes) */
function abilitiesOf(locale) {
  const route = contaIntegracoes.find(([verb, pattern]) => verb === 'GET' && pattern.test('/integrations/api-tokens'));
  return route[2]({ locale, query: new URLSearchParams() }).data.abilities;
}

/**
 * O pedido de acesso de um app: o Claude (site verificado) por padrão; `app` e `local` mudam o app
 * e mostram o aviso de app instalado no computador
 */
export const authorization = (locale, { app = 'claude', local = false } = {}) => {
  const info = AI_CATALOG.find((item) => item.key === app);
  const catalog = abilitiesOf(locale);
  return {
    authorization: {
      app: { ...info, trust: local ? 'local' : 'verified', declared_name: local ? info.name : null },
      redirect: local ? `${app}://oauth/callback` : (app === 'chatgpt' ? 'chatgpt.com' : 'claude.ai'),
      actor: { name: DEMO.ownerName, owner: true },
      abilities: catalog.filter((ability) => !ability.sensitive).map((ability) => ability.value),
      catalog,
      restricted: false,
    },
  };
};

/* ---------- Rotas ---------- */

export const routes = [
  ['GET', /^\/integrations\/v2$/, () => ({ partners: catalog() })],
  ['GET', /^\/integrations\/v2\/(\d+)$/, ({ match }) => detail(Number(match[1]))],
  // A plataforma de OAuth (Nuvemshop, Bling) mandaria o navegador autorizar lá: o print fica no painel
  ['POST', /^\/integrations\/install$/, () => ({})],
  ['POST', /^\/integrations\/uninstall$/, () => ({})],
  ['POST', /^\/integrations\/sync$/, () => ({})],
  ['GET', /^\/integrations\/erp\/settings$/, ({ locale }) => ({ settings: erpSettings('bling', locale) })],
  ['PUT', /^\/integrations\/erp\/settings$/, ({ locale }) => ({ settings: erpSettings('bling', locale) })],
  ['GET', /^\/user\/connected_apps$/, () => connectedApps()],

  // Linear (as conexões, `/tickets/connections`, são da área conversas)
  ['GET', /^\/tickets\/connections\/linear\/options$/, ({ locale }) => ({ options: { teams: TEAMS(locale), members: MEMBERS, default_team_id: 'team-atd' } })],
  ['GET', /^\/tickets\/customers\/(\d+)$/, ({ match, locale }) => ({ tickets: tickets(locale, Number(match[1])) })],
  ['GET', /^\/tickets\/templates$/, () => ({ templates: [] })],

  // Autorização de um app de IA
  ['GET', /^\/oauth\/authorizations$/, ({ locale }) => authorization(locale)],
];
