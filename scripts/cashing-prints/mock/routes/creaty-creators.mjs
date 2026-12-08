// Rotas simuladas só das telas da aba Creators do Creaty. Ficam antes das rotas gerais do
// Creaty (mock/routes/creaty.mjs), então também servem para ajustar uma resposta de lá.
//
// Aqui: as segmentações de creators (/creaty/segmentations), com o catálogo de condições como a
// API devolve (lang/pt_BR e lang/es de segmentations.php, grupos creator_*), e as creators de cada
// segmentação.
import { isoDaysAgo } from '../data.mjs';
import { creatyMocks } from './creaty.mjs';

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);

/** Página no formato do Creaty: { items, pagination } */
function page(items, query, perPage = 15) {
  const per = Number(query?.get?.('per_page') || perPage);
  const current = Number(query?.get?.('page') || 1);
  return {
    items: items.slice((current - 1) * per, current * per),
    pagination: { page: current, per_page: per, total: items.length, last_page: Math.max(1, Math.ceil(items.length / per)) },
  };
}

const OPS = {
  pt: { is: 'É', is_not: 'Não é', in: 'Está em', not_in: 'Não está em', equal: 'Igual a', greater_than: 'Maior que', greater_equal: 'Maior ou igual a', less_than: 'Menor que', less_equal: 'Menor ou igual a', between: 'Entre', on: 'Em', before: 'Antes de', after: 'Depois de', from: 'De', to: 'Até' },
  es: { is: 'Es', is_not: 'No es', in: 'Está en', not_in: 'No está en', equal: 'Igual a', greater_than: 'Mayor que', greater_equal: 'Mayor o igual a', less_than: 'Menor que', less_equal: 'Menor o igual a', between: 'Entre', on: 'En', before: 'Antes de', after: 'Después de', from: 'De', to: 'Hasta' },
};

// [grupo, chave, rótulo pt, descrição pt, rótulo es, descrição es, tipo]
const CRITERIA = [
  ['creator_profile', 'gender', 'Gênero', 'Gênero informado pela creator no app.', 'Género', 'Género informado por la creator en la app.', 'gender'],
  ['creator_profile', 'age', 'Idade', 'Idade da creator, pela data de nascimento.', 'Edad', 'Edad de la creator, por la fecha de nacimiento.', 'number'],
  ['creator_profile', 'followers', 'Seguidores', 'Seguidores somados do Instagram e do TikTok conectados.', 'Seguidores', 'Seguidores sumados de Instagram y TikTok conectados.', 'number'],
  ['creator_profile', 'instagram_connected', 'Instagram conectado', 'Se a creator conectou o Instagram no app.', 'Instagram conectado', 'Si la creator conectó Instagram en la app.', 'bool'],
  ['creator_program', 'status', 'Status no programa', 'Ativa, pausada, convidada ou aguardando aprovação.', 'Estado en el programa', 'Activa, pausada, invitada o esperando aprobación.', 'status'],
  ['creator_program', 'tier', 'Nível', 'Nível da creator no programa.', 'Nivel', 'Nivel de la creator en el programa.', 'tier'],
  ['creator_program', 'app_access', 'Acesso ao app', 'Se a creator vê a sua marca no app.', 'Acceso a la app', 'Si la creator ve tu marca en la app.', 'bool'],
  ['creator_program', 'has_pix', 'Tem chave PIX', 'Se a creator tem chave PIX para receber.', 'Tiene clave PIX', 'Si la creator tiene clave PIX para cobrar.', 'bool'],
  ['creator_sales', 'sales_count', 'Quantidade de vendas', 'Vendas válidas da creator, de todos os tempos.', 'Cantidad de ventas', 'Ventas válidas de la creator, de todos los tiempos.', 'number'],
  ['creator_sales', 'sales_total', 'Total vendido (R$)', 'Receita das vendas válidas da creator, de todos os tempos.', 'Total vendido (R$)', 'Ingresos de las ventas válidas de la creator, de todos los tiempos.', 'money'],
  ['creator_sales', 'commission_total', 'Comissão total (R$)', 'Comissão das vendas válidas da creator, de todos os tempos.', 'Comisión total (R$)', 'Comisión de las ventas válidas de la creator, de todos los tiempos.', 'money'],
  ['creator_sales', 'days_without_sale', 'Dias sem vender', 'Dias desde a última venda válida; quem nunca vendeu conta desde a entrada no programa.', 'Días sin vender', 'Días desde la última venta válida; quien nunca vendió cuenta desde la entrada al programa.', 'number'],
  ['creator_content', 'mentions_count', 'Quantidade de menções', 'Menções válidas da creator à sua marca.', 'Cantidad de menciones', 'Menciones válidas de la creator a tu marca.', 'number'],
  ['creator_content', 'reach_total', 'Alcance total', 'Alcance somado das menções válidas da creator.', 'Alcance total', 'Alcance sumado de las menciones válidas de la creator.', 'number'],
  ['creator_engagement', 'points', 'Pontos', 'Pontos confirmados da creator na sua marca.', 'Puntos', 'Puntos confirmados de la creator en tu marca.', 'number'],
];

function criteria(locale) {
  const ops = OPS[locale === 'es' ? 'es' : 'pt'];
  const op = (value, inputs) => ({ value, label: ops[value], inputs });
  const numeric = (extra = {}) => {
    const single = [{ name: 'value', type: 'number', ...extra }];
    return [
      op('greater_than', single), op('greater_equal', single), op('less_than', single), op('less_equal', single),
      op('between', [{ name: 'start_value', type: 'number', label: ops.from, ...extra }, { name: 'end_value', type: 'number', label: ops.to, ...extra }]),
      op('equal', single),
    ];
  };
  const membership = (name, options) => [
    op('is', [{ name, type: 'select', options }]),
    op('in', [{ name, type: 'multiselect', options }]),
    op('is_not', [{ name, type: 'select', options }]),
    op('not_in', [{ name, type: 'multiselect', options }]),
  ];
  const tiers = [
    { value: '1', label: tr(locale, 'Bronze', 'Bronce') },
    { value: '2', label: tr(locale, 'Prata', 'Plata') },
    { value: '3', label: tr(locale, 'Ouro', 'Oro') },
  ];
  const operatorsOf = {
    number: () => numeric(),
    money: () => numeric({ money: true }),
    bool: (key) => [op('is', [{ name: key, type: 'boolean' }])],
    gender: () => membership('gender', [
      { value: 'female', label: tr(locale, 'Feminino', 'Femenino') },
      { value: 'male', label: tr(locale, 'Masculino', 'Masculino') },
    ]),
    status: () => membership('status', [
      { value: 'active', label: tr(locale, 'Ativa', 'Activa') },
      { value: 'paused', label: tr(locale, 'Pausada', 'Pausada') },
      { value: 'invited', label: tr(locale, 'Convidada', 'Invitada') },
      { value: 'pending', label: tr(locale, 'Aguardando aprovação', 'Esperando aprobación') },
    ]),
    tier: () => membership('tier', tiers),
  };
  const result = {};
  for (const [group, key, labelPt, descPt, labelEs, descEs, type] of CRITERIA) {
    result[group] ??= {};
    result[group][key] = {
      label: tr(locale, labelPt, labelEs),
      description: tr(locale, descPt, descEs),
      operators: operatorsOf[type](key),
    };
  }
  return result;
}

// [id, nome pt, nome es, descrição pt, descrição es, creators, ligada, horas desde a atualização]
const SEGMENTS = [
  [301, 'Top vendedoras', 'Las que más venden', 'Quem já vendeu R$ 1.000 ou mais desde que entrou.', 'Quien ya vendió R$ 1.000 o más desde que entró.', 6, true, 2],
  [302, 'Sem vender há 30 dias', 'Sin vender hace 30 días', 'Para chamar de volta com uma campanha.', 'Para volver a llamarlas con una campaña.', 3, true, 3],
  [303, 'Ouro com Instagram', 'Oro con Instagram', 'Nível Ouro e Instagram conectado: convidar para os lançamentos.', 'Nivel Oro e Instagram conectado: invitar a los lanzamientos.', 2, true, 5],
  [304, 'Sem chave PIX', 'Sin clave PIX', 'Lembrar de cadastrar a chave para receber.', 'Recordar registrar la clave para cobrar.', 2, true, 6],
  [305, 'Novas no programa', 'Nuevas en el programa', 'Quem entrou no programa no último mês.', 'Quien entró al programa en el último mes.', 4, false, 30],
];

const segmentRow = (locale) => ([id, titlePt, titleEs, descPt, descEs, members, status, hours]) => ({
  id,
  title: tr(locale, titlePt, titleEs),
  description: tr(locale, descPt, descEs),
  status,
  members_count: members,
  execution_status: 'completed',
  synced_at: isoDaysAgo(0, hours),
  created_at: isoDaysAgo(60 - id % 10 * 7),
});

const condition = (id, segmentation, module, moduleType, operator, values, join = 'and') => ({
  id, id_segmentation: segmentation, module, module_type: moduleType, operator, conditional_type: join, values,
  created_at: isoDaysAgo(40), updated_at: isoDaysAgo(2),
});

const CONDITIONS = {
  301: [condition(1, 301, 'creator_sales', 'sales_total', 'greater_equal', { value: 1000 })],
  302: [condition(2, 302, 'creator_sales', 'days_without_sale', 'greater_equal', { value: 30 })],
  303: [
    condition(3, 303, 'creator_program', 'tier', 'is', { tier: '3' }),
    condition(4, 303, 'creator_profile', 'instagram_connected', 'is', { instagram_connected: true }),
  ],
  304: [condition(5, 304, 'creator_program', 'has_pix', 'is', { has_pix: false })],
  305: [condition(6, 305, 'creator_sales', 'sales_count', 'less_than', { value: 5 })],
};

/** As creators de cada segmentação: as ativas que fazem sentido para as condições */
const MEMBERS = { 301: [0, 1, 2, 3, 4, 5], 302: [8, 9, 15], 303: [0, 1], 304: [4, 9], 305: [6, 7, 8, 9] };

function members(locale, id) {
  const rows = creatyMocks.affiliates(locale);
  return (MEMBERS[id] ?? MEMBERS[301]).map((index) => {
    const row = rows[index];
    return {
      id: row.id, name: row.name, username: row.username, avatar: row.avatar, tier: row.tier,
      origin: row.origin, status: row.status, app_access: row.app_access,
      membership: 'dynamic',
    };
  });
}

function detail(locale, id) {
  const raw = SEGMENTS.find((item) => item[0] === Number(id)) ?? SEGMENTS[0];
  const { created_at: _created, ...row } = segmentRow(locale)(raw);
  return { ...row, conditions: CONDITIONS[raw[0]] ?? [] };
}

/** Quantas creators entram hoje: cada condição a mais estreita a lista */
function estimate(body) {
  const conditions = (body?.conditions ?? []).filter((item) => item.module_type);
  if (!conditions.length) return { count: 0 };
  return { count: conditions.length > 1 ? 2 : 6 };
}

export const routes = [
  ['GET', /^\/creaty\/segmentations$/, ({ locale, query }) => page(SEGMENTS.map(segmentRow(locale)), query)],
  ['GET', /^\/creaty\/segmentations\/criteria$/, ({ locale }) => ({ criteria: criteria(locale) })],
  ['GET', /^\/creaty\/segmentations\/criteria\/tiers$/, ({ locale }) => ({
    tiers: [
      { id: '1', name: tr(locale, 'Bronze', 'Bronce') },
      { id: '2', name: tr(locale, 'Prata', 'Plata') },
      { id: '3', name: tr(locale, 'Ouro', 'Oro') },
    ],
  })],
  ['POST', /^\/creaty\/segmentations\/estimate$/, ({ body }) => estimate(body)],
  ['GET', /^\/creaty\/segmentations\/(\d+)$/, ({ locale, match }) => detail(locale, match[1])],
  ['GET', /^\/creaty\/segmentations\/(\d+)\/creators$/, ({ locale, match, query }) => page(members(locale, Number(match[1])), query)],
];
