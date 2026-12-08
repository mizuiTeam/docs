// Rotas simuladas da área: clientes-metricas. Esta área é dona dos clientes, dos campos
// personalizados e das segmentações (outras áreas usam esses endpoints), da Matriz RFM e das
// métricas da loja.
import { CUSTOMERS, PRODUCTS, NOW, isoDaysAgo, dateDaysAgo, seeded } from '../data.mjs';

const tr = (locale, pt, es) => (locale === 'es' ? es : pt);
const PAGE_META = (total, perPage, page) => ({
  timestamp: NOW.toISOString(),
  pagination: {
    total,
    per_page: perPage,
    current_page: page,
    last_page: Math.max(1, Math.ceil(total / perPage)),
    from: total ? (page - 1) * perPage + 1 : 0,
    to: Math.min(total, page * perPage),
    has_more: page * perPage < total,
  },
});
const pageOf = (items, query, key, extra = {}) => {
  const perPage = Number(query.get('limit') || query.get('per_page') || 15);
  const page = Number(query.get('page') || 1);
  return {
    data: { [key]: items.slice((page - 1) * perPage, page * perPage), limit: perPage, page, total: items.length, ...extra },
    meta: PAGE_META(items.length, perPage, page),
  };
};

/* ---------- Clientes ---------- */

// Base total que a loja "tem" (a lista mostra 60 cadastros, o total conta a base inteira)
const BASE_TOTAL = 8412;
const ORIGINS = ['platform', 'platform', 'platform', 'cashbacks', 'lead_captures', 'platform', 'evaluations', 'whatsapp', 'warnme', 'import', 'platform', 'manual', 'segmentation_form', 'instagram'];
const ORIGIN_LABELS = { lead_captures: 'Pop-up 10% OFF', evaluations: 'Vestido Midi Floral', warnme: 'Calça Pantalona Preta', segmentation_form: 'Lista VIP de lançamentos' };
const RFM = ['champion', 'loyal', 'potential_loyal', 'new_customer', 'promising', 'needs_attention', 'at_risk', 'cannot_lose', 'hibernating', 'lost'];

const PEOPLE = CUSTOMERS.map((customer, index) => {
  const origin = ORIGINS[index % ORIGINS.length];
  const rfm = customer.orders >= 5 && customer.last_order_days < 30 ? 'champion'
    : customer.orders >= 4 ? 'loyal'
    : customer.last_order_days > 90 ? (customer.orders >= 3 ? 'cannot_lose' : 'hibernating')
    : customer.last_order_days > 60 ? 'at_risk'
    : customer.orders === 1 && customer.last_order_days < 20 ? 'new_customer'
    : RFM[(index * 3) % RFM.length];
  // O saldo é o que o extrato soma: compras + avaliação + ajuste manual − resgate
  const points = Math.round(customer.spent * 0.05) + 150;
  return {
    ...customer,
    origin,
    rfm,
    points,
    future: index % 3 === 0 ? 35 : 0,
    gender: index < 20 ? 'female' : index < 30 ? (index < 20 ? 'female' : 'male') : 'female',
    birthday: `19${80 + (index % 20)}-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
    document: `${String(100 + index).padStart(3, '0')}.456.789-${String(10 + (index % 89)).padStart(2, '0')}`,
  };
}).map((person) => ({ ...person, gender: ['Lucas', 'Pedro', 'Rafael', 'Thiago', 'Bruno', 'Felipe', 'Gustavo', 'Rodrigo', 'Vinícius', 'Eduardo'].includes(person.first_name) ? 'male' : 'female' }));

const SORTERS = {
  created_at: (a, b) => a.created_days - b.created_days,
  name: (a, b) => a.name.localeCompare(b.name),
  total_spent: (a, b) => a.spent - b.spent,
  orders_count: (a, b) => a.orders - b.orders,
  last_order_at: (a, b) => b.last_order_days - a.last_order_days,
};

const exploreItem = (person) => ({
  id: person.id,
  name: person.name,
  email: person.email,
  phone: person.phone,
  image: null,
  created_at: isoDaysAgo(person.created_days, 3),
  origin: { type: person.origin, id: ORIGIN_LABELS[person.origin] ? 300 + person.id % 7 : null, label: ORIGIN_LABELS[person.origin] ?? null },
  rfm_segment: person.rfm,
  orders_count: person.orders,
  total_spent: person.spent,
  last_order_at: isoDaysAgo(person.last_order_days, 5),
  cashback_balances: { balance: person.points, future_balance: person.future },
});

/** O perfil RFM pedido nos critérios da lista (`conditions`, JSON), quando há */
function rfmOf(conditions) {
  if (!conditions || conditions === '[]') return null;
  try {
    const found = JSON.stringify(JSON.parse(conditions)).match(/"rfm_segment":"([a-z_]+)"/);
    return found ? found[1] : null;
  } catch {
    return null;
  }
}

function listCustomers(query) {
  let rows = [...PEOPLE];
  const q = (query.get('q') || query.get('search') || '').toLowerCase();
  if (q) rows = rows.filter((person) => `${person.name} ${person.email} ${person.phone}`.toLowerCase().includes(q));
  const origin = query.get('origin');
  if (origin && origin !== 'all') rows = rows.filter((person) => person.origin === origin);
  const conditions = query.get('conditions');
  // O perfil RFM (o painel de um segmento da Matriz RFM) filtra pelo perfil; os outros critérios,
  // pelos bons clientes (total gasto acima de R$ 500)
  const rfmFilter = rfmOf(conditions);
  if (rfmFilter) rows = rows.filter((person) => person.rfm === rfmFilter);
  else if (conditions && conditions !== '[]') rows = rows.filter((person) => person.spent > 500);
  const sort = query.get('sort') || 'created_at';
  const direction = query.get('direction') || query.get('order') || 'desc';
  rows.sort(SORTERS[sort] ?? SORTERS.created_at);
  if (direction === 'desc') rows.reverse();
  const filtered = Boolean(q || (origin && origin !== 'all') || (conditions && conditions !== '[]'));
  const result = pageOf(rows.map(exploreItem), query, 'customers');
  // Sem filtro, o total é a base inteira da loja (a lista mostra só as primeiras páginas)
  if (!filtered) {
    result.data.total = BASE_TOTAL;
    result.meta = PAGE_META(BASE_TOTAL, result.data.limit, result.data.page);
  } else if (rfmFilter) {
    const total = RFM_SEGMENTS.find(([segment]) => segment === rfmFilter)?.[1] ?? rows.length;
    result.data.total = total;
    result.meta = PAGE_META(total, result.data.limit, result.data.page);
  } else if (conditions && conditions !== '[]') {
    result.data.total = 1243;
    result.meta = PAGE_META(1243, result.data.limit, result.data.page);
  }
  return result;
}

const personOf = (id) => PEOPLE.find((person) => person.id === Number(id)) ?? PEOPLE[0];

const PROPERTY_VALUES = (person) => ({
  tamanho: ['P', 'M', 'G', 'M'][person.id % 4],
  estilo_preferido: [['Casual', 'Romântico'], ['Clássico'], ['Casual'], ['Moderno', 'Casual']][person.id % 4],
  aceita_novidades_whatsapp: person.id % 5 !== 0,
  inicio_clube: dateDaysAgo(person.created_days - 10),
});

function customerDetail(id) {
  const person = personOf(id);
  return {
    customer: {
      id: person.id,
      id_user: 900001,
      id_customer: 880000 + person.id,
      id_group: null,
      name: person.name,
      email: person.email,
      phone: person.phone,
      identification: person.document.replace(/\D/g, ''),
      created_at: isoDaysAgo(person.created_days, 3),
      updated_at: isoDaysAgo(2),
      deleted_at: null,
      gender: person.gender,
      groups: [],
      average: Math.round((person.spent / person.orders) * 100) / 100,
      orders: person.orders,
      conversion: 0,
      sales: [{ date: isoDaysAgo(person.last_order_days) }],
      reports: [],
      cashback_balances: { balance: person.points, future_balance: person.future },
      image: null,
      birthday: person.birthday,
      owner_type: person.origin,
      lead_capture: person.origin === 'lead_captures' ? { id: 301, type: 'popup', name: 'Pop-up 10% OFF' } : null,
      properties: PROPERTY_VALUES(person),
    },
  };
}

function ordersOf(person) {
  const random = seeded(person.id);
  return Array.from({ length: person.orders }, (_, index) => {
    const products = [PRODUCTS[Math.floor(random() * PRODUCTS.length)], PRODUCTS[Math.floor(random() * PRODUCTS.length)]]
      .slice(0, 1 + (index % 2));
    const total = products.reduce((sum, product) => sum + product.price, 0);
    const days = person.last_order_days + index * 41;
    return {
      id: person.id * 10 + index,
      id_order: 40000 + person.id * 10 + index,
      number: 18420 - index * 37 - (person.id % 50),
      payment_status: index === 0 && person.id % 6 === 0 ? 'pending' : 'paid',
      total: total.toFixed(2),
      origin_created_at: isoDaysAgo(days, 4),
      products: products.map((product) => ({ id_order: 40000 + person.id * 10 + index, name: product.name, image: product.image })),
    };
  });
}

function metricsOf(person, query) {
  const include = query.get('include');
  if (include === 'chart') {
    const random = seeded(person.id + 3);
    const chart = {};
    for (let month = 1; month <= 12; month += 1) {
      const orders = month <= 11 && random() > 0.55 ? 1 + Math.floor(random() * 2) : 0;
      chart[String(month)] = { orders, total: Math.round(orders * (140 + random() * 120) * 100) / 100 };
    }
    return { chart };
  }
  const average = Math.round((person.spent / person.orders) * 100) / 100;
  return {
    cards: {
      total_orders: person.orders,
      total_amount_spent: person.spent,
      last_purchase_date: dateDaysAgo(person.last_order_days),
      average_order_value: average,
      source: 'metrics',
      predicted_ltv: Math.round(average * 2.6 * 100) / 100,
      churn_risk_score: Math.min(92, 12 + person.last_order_days),
      predicted_churn_at: dateDaysAgo(-90 + person.last_order_days),
      purchase_interval_days: 38 + (person.id % 20),
    },
  };
}

function insightsOf(person) {
  const scores = { champion: [5, 5, 5], loyal: [4, 5, 4], potential_loyal: [4, 3, 3], new_customer: [5, 1, 2], promising: [4, 1, 2], needs_attention: [3, 3, 3], at_risk: [2, 4, 4], cannot_lose: [1, 5, 5], hibernating: [2, 2, 2], lost: [1, 1, 1] }[person.rfm];
  const top = [PRODUCTS[person.id % 12], PRODUCTS[(person.id + 4) % 12], PRODUCTS[(person.id + 7) % 12]];
  return {
    insights: {
      allowed: true,
      rfm: { segment: person.rfm, recency: scores[0], frequency: scores[1], monetary: scores[2] },
      categories: [
        { name: 'Vestidos', orders: 3, share: 46 },
        { name: 'Blusas', orders: 2, share: 31 },
        { name: 'Acessórios', orders: 1, share: 23 },
      ],
      products: top.map((product, index) => ({ name: product.name, orders: 3 - index, revenue: Math.round(product.price * (3 - index) * 100) / 100 })),
      calculated_at: isoDaysAgo(0, 2),
    },
  };
}

function statementOf(person) {
  const entries = [
    { direction: 'credit', source: 'purchase', points: person.points - 110, days: person.last_order_days + 40 },
    { direction: 'credit', source: 'evaluation', points: 50, days: person.last_order_days + 30 },
    { direction: 'debit', source: 'redeem', points: 40, days: person.last_order_days + 10 },
    ...(person.future ? [{ direction: 'future', source: 'purchase', points: person.future, days: person.last_order_days }] : []),
    { direction: 'credit', source: 'manual_adjustment', points: 100, days: 6 },
  ];
  return {
    balance: person.points,
    future_balance: person.future,
    entries: entries.map((entry, index) => ({
      id: person.id * 100 + index,
      id_progress: person.id * 100 + index,
      direction: entry.direction,
      source: entry.source,
      points: entry.points,
      occurred_at: isoDaysAgo(entry.days),
      available_at: entry.direction === 'future' ? isoDaysAgo(-7) : isoDaysAgo(entry.days),
      expire_at: entry.direction === 'debit' ? null : isoDaysAgo(entry.days - 180),
    })),
  };
}

/* ---------- Campos personalizados ---------- */

const PROPERTIES = (locale) => [
  ['tamanho', tr(locale, 'Tamanho que veste', 'Talla que usa'), 'enum', ['PP', 'P', 'M', 'G', 'GG'], tr(locale, 'O tamanho de roupa que a cliente costuma comprar.', 'La talla de ropa que la clienta suele comprar.')],
  ['estilo_preferido', tr(locale, 'Estilo preferido', 'Estilo preferido'), 'multi_enum', ['Casual', 'Clássico', 'Romântico', 'Moderno'], null],
  ['aceita_novidades_whatsapp', tr(locale, 'Quer novidades no WhatsApp', 'Quiere novedades por WhatsApp'), 'boolean', null, null],
  ['inicio_clube', tr(locale, 'Entrada no Clube Florescer', 'Ingreso al Club Florescer'), 'date', null, tr(locale, 'Data em que entrou no clube de vantagens.', 'Fecha en que entró al club de beneficios.')],
  ['numero_calcado', tr(locale, 'Número do calçado', 'Número de calzado'), 'number', null, null],
  ['como_conheceu', tr(locale, 'Como conheceu a loja', 'Cómo conoció la tienda'), 'string', null, null],
].map(([key, label, type, options, description], index) => ({
  key,
  label,
  description,
  type,
  options,
  operators: [],
  created_at: isoDaysAgo(200 - index * 20),
  updated_at: isoDaysAgo(30 - index),
}));

/* ---------- Critérios (segmentações e filtros da lista) ---------- */

const L = {
  pt: {
    groups: {},
    op: { is: 'É', is_not: 'Não é', in: 'Está em', not_in: 'Não está em', equal: 'Igual a', greater_than: 'Maior que', greater_equal: 'Maior ou igual a', less_than: 'Menor que', less_equal: 'Menor ou igual a', between: 'Entre', on: 'Em', before: 'Antes de', after: 'Depois de', last_x: 'Últimos X', next_days: 'Nos próximos N dias', contains: 'Contém', is_filled: 'Está preenchido', is_empty: 'Está vazio' },
    unit: { day: 'Dias', week: 'Semanas', month: 'Meses', year: 'Anos' },
    rfm: { champion: 'Campeão', loyal: 'Fiel', potential_loyal: 'Fiel em potencial', new_customer: 'Novo', promising: 'Promissor', needs_attention: 'Precisa de atenção', at_risk: 'Em risco', cannot_lose: 'Não pode perder', hibernating: 'Hibernando', lost: 'Perdido' },
    gender: { male: 'Masculino', female: 'Feminino', none: 'Não identificado' },
    status: { paid: 'Pago', processing: 'Aguardando Pagamento', shipped: 'Enviado', delivered: 'Entregue', canceled: 'Cancelado', abandoned: 'Carrinho abandonado' },
    months: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
    from: 'De', to: 'Até',
  },
  es: {
    op: { is: 'Es', is_not: 'No es', in: 'Está en', not_in: 'No está en', equal: 'Igual a', greater_than: 'Mayor que', greater_equal: 'Mayor o igual a', less_than: 'Menor que', less_equal: 'Menor o igual a', between: 'Entre', on: 'En', before: 'Antes de', after: 'Después de', last_x: 'Últimos X', next_days: 'En los próximos N días', contains: 'Contiene', is_filled: 'Está completo', is_empty: 'Está vacío' },
    unit: { day: 'Días', week: 'Semanas', month: 'Meses', year: 'Años' },
    rfm: { champion: 'Campeón', loyal: 'Fiel', potential_loyal: 'Fiel en potencia', new_customer: 'Nuevo', promising: 'Prometedor', needs_attention: 'Necesita atención', at_risk: 'En riesgo', cannot_lose: 'No se puede perder', hibernating: 'Hibernando', lost: 'Perdido' },
    gender: { male: 'Masculino', female: 'Femenino', none: 'No identificado' },
    status: { paid: 'Pagado', processing: 'Esperando pago', shipped: 'Enviado', delivered: 'Entregado', canceled: 'Cancelado', abandoned: 'Carrito abandonado' },
    months: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    from: 'De', to: 'Hasta',
  },
};

// Rótulos e descrições como a API devolve (lang/pt_BR e lang/es de segmentations.php)
const CRITERIA_TEXT = {
  "pt": {
    "purchase": {
      "last_order_value": [
        "Valor da última compra (R$)",
        "Filtra pelo valor pago na última compra do cliente."
      ],
      "purchase_date": [
        "Data da compra",
        "Filtra por compras realizadas em um período específico."
      ],
      "order_status": [
        "Status do pedido",
        "Filtra pelo status do último pedido do cliente."
      ],
      "items_qtd": [
        "Quantidade de itens comprados",
        "Filtra pelo número de itens somados no(s) pedido(s)."
      ],
      "total_value": [
        "Valor total em compras (R$)",
        "Filtra pelo total gasto pelo cliente no período/LTV."
      ],
      "days_since_last_purchase": [
        "Tempo desde a última compra",
        "Filtra clientes pelo tempo decorrido desde a última compra."
      ],
      "payment_method": [
        "Forma de pagamento",
        "Filtra pela forma de pagamento usada na compra."
      ]
    },
    "customers": {
      "rfm_segment": [
        "Perfil RFM",
        "O perfil do cliente pela recência, frequência e valor das compras (campeão, fiel, em risco...)."
      ],
      "gender": [
        "Sexo / Gênero",
        "Filtra pelo gênero cadastrado do cliente."
      ],
      "birthday_month": [
        "Mês de aniversário",
        "Filtra clientes pelo mês de aniversário."
      ],
      "all_customers": [
        "Todos os clientes",
        "Inclui todos os clientes da loja, sem filtro."
      ],
      "active_customer": [
        "Cliente ativo",
        "Filtra pelos clientes ativos na loja."
      ],
      "new_customer": [
        "Cliente novo",
        "Filtra pelos clientes novos na loja."
      ],
      "city": [
        "Cidade",
        "Filtra pela cidade registrada nas compras do cliente."
      ],
      "state": [
        "Estado",
        "Filtra pelo estado registrado nas compras do cliente."
      ],
      "custom_property": [
        "Propriedade personalizada",
        "Filtra pelo valor de uma propriedade personalizada do cliente (catálogo de propriedades da loja)."
      ]
    },
    "products": {
      "category": [
        "Categoria do produto",
        "Filtra pela categoria dos produtos comprados."
      ],
      "product": [
        "Produto selecionado",
        "Filtra pelos produtos comprados."
      ]
    },
    "coupons": {
      "coupon_used": [
        "Usou cupom",
        "Filtra clientes que utilizaram cupons."
      ]
    },
    "cashback": {
      "points_balance": [
        "Saldo de pontos de cashback",
        "Pontos que o cliente pode resgatar hoje (liberados e não vencidos)."
      ],
      "points_expiring": [
        "Pontos de cashback a vencer",
        "Clientes com pontos que vencem nos próximos N dias."
      ]
    },
    "leads": {
      "capture_date": [
        "Data de captura",
        "Filtra pela data em que o lead foi capturado."
      ]
    }
  },
  "es": {
    "purchase": {
      "last_order_value": [
        "Valor de la última compra ($)",
        "Filtra por el monto pagado en la última compra del cliente."
      ],
      "purchase_date": [
        "Fecha de la compra",
        "Filtra por compras realizadas en un período específico."
      ],
      "order_status": [
        "Estado del pedido",
        "Filtra por el estado del último pedido del cliente."
      ],
      "items_qtd": [
        "Cantidad de artículos comprados",
        "Filtra por el número de artículos sumados en el/los pedido(s)."
      ],
      "total_value": [
        "Valor total en compras ($)",
        "Filtra por el total gastado por el cliente en el período/LTV."
      ],
      "days_since_last_purchase": [
        "Tiempo desde la última compra",
        "Filtra clientes por el tiempo transcurrido desde su última compra."
      ],
      "payment_method": [
        "Forma de pago",
        "Filtra por la forma de pago usada en la compra."
      ]
    },
    "customers": {
      "rfm_segment": [
        "Perfil RFM",
        "El perfil del cliente por la recencia, frecuencia y valor de las compras (campeón, fiel, en riesgo...)."
      ],
      "gender": [
        "Sexo / Género",
        "Filtra por el género registrado del cliente."
      ],
      "birthday_month": [
        "Mes de cumpleaños",
        "Filtra clientes por su mes de cumpleaños."
      ],
      "all_customers": [
        "Todos los clientes",
        "Incluye a todos los clientes de la tienda, sin filtro."
      ],
      "active_customer": [
        "Cliente activo",
        "Filtra por los clientes activos de la tienda."
      ],
      "new_customer": [
        "Cliente nuevo",
        "Filtra por los clientes nuevos de la tienda."
      ],
      "city": [
        "Ciudad",
        "Filtra por la ciudad registrada en las compras del cliente."
      ],
      "state": [
        "Estado",
        "Filtra por el estado registrado en las compras del cliente."
      ],
      "custom_property": [
        "Propiedad personalizada",
        "Filtra por el valor de una propiedad personalizada del cliente (catálogo de propiedades de la tienda)."
      ]
    },
    "products": {
      "category": [
        "Categoría del producto",
        "Filtra por la categoría de los productos comprados."
      ],
      "product": [
        "Producto",
        "Filtra por los productos comprados."
      ]
    },
    "coupons": {
      "coupon_used": [
        "Usó cupón",
        "Filtra clientes que utilizaron cupones."
      ]
    },
    "cashback": {
      "points_balance": [
        "Saldo de puntos de cashback",
        "Puntos que el cliente puede canjear hoy (liberados y no vencidos)."
      ],
      "points_expiring": [
        "Puntos de cashback por vencer",
        "Clientes con puntos que vencen en los próximos N días."
      ]
    },
    "leads": {
      "capture_date": [
        "Fecha de captura",
        "Filtra por la fecha en que se capturó el lead."
      ]
    }
  }
};

function criteria(locale) {
  const l = L[locale === 'es' ? 'es' : 'pt'];
  const text = CRITERIA_TEXT[locale === 'es' ? 'es' : 'pt'];
  const op = (value, inputs) => ({ value, label: l.op[value], inputs });
  const numeric = (extra = {}) => {
    const single = [{ name: 'value', type: 'number', ...extra }];
    return [
      op('greater_than', single), op('greater_equal', single), op('less_than', single), op('less_equal', single),
      op('between', [{ name: 'start_value', type: 'number', label: l.from, ...extra }, { name: 'end_value', type: 'number', label: l.to, ...extra }]),
      op('equal', single),
    ];
  };
  const options = (map) => Object.entries(map).map(([value, label]) => ({ value, label }));
  const membership = (name, list) => [
    op('is', [{ name, type: 'select', options: list }]),
    op('in', [{ name, type: 'multiselect', options: list }]),
    op('is_not', [{ name, type: 'select', options: list }]),
    op('not_in', [{ name, type: 'multiselect', options: list }]),
  ];
  const unit = [{ name: 'value', type: 'number' }, { name: 'unit', type: 'select', options: options(l.unit) }];
  const date = [op('on', [{ name: 'value', type: 'date' }]), op('before', [{ name: 'value', type: 'date' }]), op('after', [{ name: 'value', type: 'date' }]), op('last_x', unit)];
  const bool = (name) => [op('is', [{ name, type: 'boolean' }])];
  const ops = {
    purchase: {
      last_order_value: numeric({ money: true }),
      purchase_date: date,
      order_status: membership('order_status', options(l.status)),
      items_qtd: numeric(),
      total_value: numeric({ money: true }),
      days_since_last_purchase: ['greater_than', 'greater_equal', 'less_than', 'less_equal', 'equal'].map((value) => op(value, unit)),
      payment_method: membership('payment_method', [{ value: 'pix', label: 'Pix' }, { value: 'credit_card', label: tr(locale, 'Cartão de crédito', 'Tarjeta de crédito') }, { value: 'boleto', label: 'Boleto' }]),
    },
    customers: {
      rfm_segment: membership('rfm_segment', options(l.rfm)),
      gender: membership('gender', options(l.gender)),
      birthday_month: membership('month', l.months.map((label, index) => ({ value: String(index + 1), label }))),
      all_customers: [op('is', [])],
      active_customer: bool('active_customer'),
      new_customer: bool('new_customer'),
      city: membership('city', ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba', 'Porto Alegre'].map((name) => ({ value: name, label: name }))),
      state: membership('state', ['SP', 'RJ', 'MG', 'PR', 'RS', 'BA', 'PE', 'CE', 'GO'].map((uf) => ({ value: uf, label: uf }))),
      custom_property: [op('is', [
        { name: 'property', type: 'select', options: PROPERTIES(locale).map((property) => ({ value: property.key, label: property.label })) },
        { name: 'value', type: 'text', typeFrom: 'property' },
      ])],
    },
    products: {
      category: membership('category', ['Vestidos', 'Blusas', 'Calças', 'Saias', 'Acessórios', 'Calçados'].map((name) => ({ value: name, label: name }))),
      product: membership('product', PRODUCTS.map((product) => ({ value: String(product.id), label: product.name }))),
    },
    coupons: { coupon_used: bool('coupon_used') },
    cashback: { points_balance: numeric(), points_expiring: [op('next_days', [{ name: 'days', type: 'number' }, { name: 'min_points', type: 'number', optional: true }])] },
    leads: { capture_date: date },
  };
  const result = {};
  for (const [group, items] of Object.entries(ops)) {
    result[group] = {};
    for (const [key, operators] of Object.entries(items)) {
      const [label, description] = text[group][key];
      result[group][key] = { label, description, operators };
    }
  }
  return result;
}

/* ---------- Segmentações ---------- */

const SEGMENTS = (locale) => [
  [801, tr(locale, 'Clientes fiéis', 'Clientes fieles'), tr(locale, 'Gastaram mais de R$ 500 e seguem comprando.', 'Gastaron más de R$ 500 y siguen comprando.'), 'dynamic', 1243, true, 0.1],
  [802, tr(locale, 'Sumiram há 60 dias', 'Desaparecieron hace 60 días'), tr(locale, 'Bons clientes que não compram há mais de 60 dias.', 'Buenos clientes que no compran hace más de 60 días.'), 'dynamic', 684, true, 0.2],
  [803, tr(locale, 'Aniversariantes do mês', 'Cumpleañeros del mes'), '', 'dynamic', 702, true, 0.3],
  [804, tr(locale, 'Carrinho abandonado', 'Carrito abandonado'), '', 'dynamic', 319, true, 0.05],
  [805, tr(locale, 'Lista VIP de lançamentos', 'Lista VIP de lanzamientos'), tr(locale, 'Quem se inscreveu pelo formulário do site.', 'Quienes se inscribieron por el formulario del sitio.'), 'capture', 1587, true, null],
  [806, tr(locale, 'Clientes da feira de verão', 'Clientes de la feria de verano'), '', 'static', 214, true, null],
  [807, tr(locale, 'Clientes campeões (RFM)', 'Clientes campeones (RFM)'), '', 'dynamic', 412, true, 0.4],
  [808, tr(locale, 'Indicações da equipe', 'Referidos del equipo'), '', 'manual', 37, false, null],
].map(([id, title, description, type, count, status, hoursAgo], index) => ({
  id,
  id_user: 900001,
  title,
  description,
  status,
  type,
  customers_count: count,
  execution_finished_at: hoursAgo === null ? null : isoDaysAgo(0, hoursAgo + index * 0.3),
  created_at: isoDaysAgo(160 - index * 15),
  updated_at: isoDaysAgo(3 + index),
  deleted_at: null,
}));

const condition = (id, segmentation, module, moduleType, operator, values, join = 'and') => ({
  id, id_segmentation: segmentation, module, module_type: moduleType, operator, conditional_type: join, values,
  created_at: isoDaysAgo(100), updated_at: isoDaysAgo(3),
});

function segmentationDetail(id, locale) {
  const base = SEGMENTS(locale).find((segment) => segment.id === Number(id)) ?? SEGMENTS(locale)[0];
  const conditions = {
    801: [condition(1, 801, 'purchase', 'total_value', 'greater_than', { value: 500 }), condition(2, 801, 'customers', 'active_customer', 'is', { active_customer: true })],
    802: [condition(3, 802, 'purchase', 'total_value', 'greater_than', { value: 500 }), condition(4, 802, 'purchase', 'days_since_last_purchase', 'greater_than', { value: 60, unit: 'day' })],
    803: [condition(5, 803, 'customers', 'birthday_month', 'is', { month: String(NOW.getMonth() + 1) })],
    804: [condition(6, 804, 'purchase', 'order_status', 'is', { order_status: 'abandoned' })],
    807: [condition(7, 807, 'customers', 'rfm_segment', 'is', { rfm_segment: 'champion' })],
  }[base.id] ?? [];
  const imports = base.type === 'static'
    ? [{ id: 51, id_segmentation: base.id, status: 'completed', filename: 'clientes-feira-verao.xlsx', total_rows: 220, processed_rows: 220, imported_rows: 214, failed_rows: 6, created_at: isoDaysAgo(40), finished_at: isoDaysAgo(40) }]
    : undefined;
  return { segmentation: { ...base, conditions, ...(imports ? { imports } : {}) } };
}

function segmentationCustomers(id, locale, query) {
  const base = SEGMENTS(locale).find((segment) => segment.id === Number(id)) ?? SEGMENTS(locale)[0];
  const people = PEOPLE.filter((person) => person.spent > 400).map((person) => ({
    id: person.id, id_nuvemshop: 880000 + person.id, name: person.name, email: person.email, phone: person.phone, image: '',
    membership_type: base.type === 'dynamic' ? 'dynamic' : base.type === 'capture' ? 'form' : 'manual',
  }));
  const result = pageOf(people, query, 'customers', { id_segmentation: base.id, segmentation_name: base.title });
  result.data.total = base.customers_count;
  result.meta = PAGE_META(base.customers_count, result.data.limit, result.data.page);
  return result;
}

/* ---------- Matriz RFM ---------- */

const RFM_SEGMENTS = [
  ['champion', 412, 186420.5], ['loyal', 938, 254310.9], ['potential_loyal', 1104, 168240.3], ['new_customer', 521, 61820.4],
  ['promising', 466, 49870.2], ['needs_attention', 702, 98210.7], ['at_risk', 845, 141380.6], ['cannot_lose', 163, 72540.1],
  ['hibernating', 1290, 104320.8], ['lost', 1311, 69810.5],
];

function rfmMatrix(locale) {
  const l = L[locale === 'es' ? 'es' : 'pt'];
  const random = seeded(21);
  const matrix = [5, 4, 3, 2, 1].map((r) => ({
    r_score: r,
    cells: [1, 2, 3, 4, 5].map((f) => ({ f_score: f, count: Math.round((40 + random() * 380) * (r >= 4 && f >= 4 ? 0.8 : 1)) })),
  }));
  return {
    matrix,
    segments: RFM_SEGMENTS.map(([segment, customers, revenue]) => ({ segment, label: l.rfm[segment], customers, revenue })),
  };
}

/* ---------- Métricas ---------- */

const DAY_MS = 24 * 60 * 60 * 1000;
const ymd = (date) => date.toISOString().slice(0, 10);

/** O período pedido (from/to) ou os últimos 30 dias até hoje; e o anterior do mesmo tamanho */
function periodOf(query) {
  const to = query.get('to') || query.get('end') || dateDaysAgo(1);
  const span = { today: 1, yesterday: 1, last_7_days: 7 }[query.get('period')] ?? 30;
  const from = query.get('from') || query.get('start') || ymd(new Date(new Date(to).getTime() - (span - 1) * DAY_MS));
  const days = Math.max(1, Math.round((new Date(to) - new Date(from)) / DAY_MS) + 1);
  const previousTo = ymd(new Date(new Date(from).getTime() - DAY_MS));
  const previousFrom = ymd(new Date(new Date(from).getTime() - days * DAY_MS));
  const list = Array.from({ length: days }, (_, index) => ymd(new Date(new Date(from).getTime() + index * DAY_MS)));
  const previousList = Array.from({ length: days }, (_, index) => ymd(new Date(new Date(previousFrom).getTime() + index * DAY_MS)));
  return { from, to, days, previousFrom, previousTo, list, previousList, period: query.get('period') };
}

/** Uma série diária com fim de semana mais forte, crescimento leve e um pico de campanha */
function daily(dates, base, seed, { growth = 0.004, noise = 0.25, decimals = 2 } = {}) {
  const random = seeded(seed);
  return dates.map((day, index) => {
    const weekday = new Date(`${day}T12:00:00`).getDay();
    const weekend = weekday === 0 || weekday === 6 ? 1.18 : weekday === 1 ? 1.08 : 1;
    const peak = index % 14 === 9 ? 1.55 : 1;
    const value = base * weekend * peak * (1 + growth * index) * (1 - noise / 2 + random() * noise);
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  });
}
/** A série com a soma exata do total (o gráfico e o cartão batem) */
const toTotal = (values, total, decimals = 2) => {
  const current = values.reduce((acc, value) => acc + value, 0) || 1;
  const factor = 10 ** decimals;
  return values.map((value) => Math.round((value * total) / current * factor) / factor);
};
const sum = (values) => Math.round(values.reduce((total, value) => total + value, 0) * 100) / 100;
const pair = (current, previous) => ({ current, previous });

// As frentes e as ferramentas, com os números das telas de cada ferramenta (30 dias): vendas e
// pedidos no período e no anterior
const FRONTS = {
  conversion: [['coupons', 38450.9, 31220.4, 214, 181], ['shipping', 21980.5, 17890.2, 168, 140], ['gifts', 12640.3, 8810.0, 74, 52], ['offers', 9870.6, 7650.1, 61, 49]],
  after_sales: [['automations', 41230.8, 34110.5, 236, 198], ['campaigns', 22310.4, 18450.9, 128, 102], ['cashback', 15420.0, 12980.7, 97, 81]],
  creaty: [],
};
const CREATY = [14320.5, 11210.8, 88, 71];
const STORE = { revenue: [412870.4, 368540.2], orders: [2486, 2251] };

function overview(query) {
  const p = periodOf(query);
  const s = p.days / 30;
  const m = (value) => Math.round(value * s * 100) / 100;
  const n = (value) => Math.round(value * s);
  const front = (key) => {
    const tools = FRONTS[key];
    const totals = key === 'creaty' ? CREATY : tools.reduce((acc, [, r1, r0, o1, o0]) => [acc[0] + r1, acc[1] + r0, acc[2] + o1, acc[3] + o0], [0, 0, 0, 0]);
    return {
      key,
      revenue: pair(m(totals[0]), m(totals[1])),
      orders: pair(n(totals[2]), n(totals[3])),
      tools: tools.map(([tool, r1, , o1]) => ({ key: tool, orders: n(o1), revenue: m(r1) })),
    };
  };
  const fronts = ['conversion', 'after_sales', 'creaty'].map(front);
  const cashing = [0, 1].map((index) => fronts.reduce((acc, item) => acc + (index ? item.revenue.previous : item.revenue.current), 0));
  const cashingOrders = [0, 1].map((index) => fronts.reduce((acc, item) => acc + (index ? item.orders.previous : item.orders.current), 0));
  const revenue = [m(STORE.revenue[0]), m(STORE.revenue[1])];
  const orders = [n(STORE.orders[0]), n(STORE.orders[1])];
  const revenueSeries = toTotal(daily(p.list, 1000, 3), revenue[0]);
  const cashingSeries = toTotal(revenueSeries.map((value, index) => value * (0.38 + (index % 7) * 0.01)), cashing[0]);
  const percent = (part, total) => Math.round((part / total) * 1000) / 10;
  const plan = m(997);
  return {
    period: { period: p.period ?? 'last_30_days', from: p.from, to: p.to, previous_from: p.previousFrom, previous_to: p.previousTo },
    summary: {
      revenue: pair(revenue[0], revenue[1]),
      orders: pair(orders[0], orders[1]),
      ticket: pair(Math.round((revenue[0] / orders[0]) * 100) / 100, Math.round((revenue[1] / orders[1]) * 100) / 100),
      cashing_revenue: pair(Math.round(cashing[0] * 100) / 100, Math.round(cashing[1] * 100) / 100),
      cashing_orders: pair(cashingOrders[0], cashingOrders[1]),
      cashing_share: pair(percent(cashing[0], revenue[0]), percent(cashing[1], revenue[1])),
      cashing_order_share: pair(percent(cashingOrders[0], orders[0]), percent(cashingOrders[1], orders[1])),
      ticket_cashing: 189.4,
      ticket_without_cashing: 151.2,
      customers: { current: n(2118), previous: n(1962), returning: n(804), new: n(1314) },
      ltv: pair(486.3, 462.9),
      repeat_rate: pair(38, 34.6),
    },
    investment: { plan: 'Escala', cost: plan, return: Math.round((cashing[0] / plan) * 100) / 100 },
    fronts,
    series: p.list.map((day, index) => ({ day, revenue: revenueSeries[index], cashing: cashingSeries[index] })),
  };
}

// As ferramentas com página de métricas: [ferramenta, vendas, vendas antes, pedidos, pedidos antes,
// número principal (chave, formato, atual, anterior)], com os números das telas de cada uma
const FRONT_TOOLS = {
  conversion: [
    ['coupons', 38450.9, 31220.4, 214, 181],
    ['gifts', 12640.3, 8810.0, 74, 52],
    ['offers', 9870.6, 7650.1, 61, 49],
    ['discounts', 18320.7, 14905.2, 88, 71],
    ['warn_me', 9874.3, 7420.8, 52, 41, ['recovered_revenue', 'money', 9874.3, 7420.8]],
    ['evaluations', null, null, null, null, ['reviews', 'count', 214, 176]],
    ['leads', null, null, null, null, ['leads', 'count', 846, 702]],
    ['measurement_guide', 27410.6, 21980.4, 143, 118, ['orders', 'count', 143, 118]],
    ['virtual_try_on', 23620.9, 16480.3, 118, 86, ['try_ons', 'count', 1874, 1402]],
  ],
  after_sales: [
    ['automations', 41230.8, 34110.5, 236, 198],
    ['campaigns', 22310.4, 18450.9, 128, 102],
    ['cashback', 15420.0, 12980.7, 97, 81],
  ],
};

function frontOverview(frontKey, query) {
  const p = periodOf(query);
  const s = p.days / 30;
  const m = (value) => Math.round(value * s * 100) / 100;
  const n = (value) => Math.round(value * s);
  const front = overview(query).fronts.find((item) => item.key === frontKey);
  const storeRevenue = [m(STORE.revenue[0]), m(STORE.revenue[1])];
  const series = toTotal(daily(p.list, 1000, frontKey === 'conversion' ? 5 : 6), front.revenue.current);
  return {
    revenue: front.revenue,
    orders: front.orders,
    revenue_share: pair(Math.round((front.revenue.current / storeRevenue[0]) * 1000) / 10, Math.round((front.revenue.previous / storeRevenue[1]) * 1000) / 10),
    store_revenue: pair(storeRevenue[0], storeRevenue[1]),
    series: p.list.map((day, index) => [day, series[index]]),
    features: (FRONT_TOOLS[frontKey] ?? []).map(([feature, r1, r0, o1, o0, headline], index) => {
      const [key, format, h1, h0] = headline ?? ['revenue', 'money', r1, r0];
      const current = format === 'money' ? m(h1) : n(h1);
      const points = toTotal(daily(p.list, 1000, 40 + index), current, format === 'count' ? 0 : 2);
      return {
        feature,
        headline: { key, format, current, previous: format === 'money' ? m(h0) : n(h0) },
        revenue: r1 === null ? null : pair(m(r1), m(r0)),
        orders: o1 === null ? null : pair(n(o1), n(o0)),
        points: p.list.map((day, dayIndex) => [day, points[dayIndex]]),
      };
    }),
  };
}

const kpi = (key, format, current, previous, extra = {}) => ({ key, format, current, previous, ...extra });
const seriesOf = (p, key, format, base, seed) => ({ key, format, points: p.list.map((day, index) => [day, daily(p.list, base, seed, { decimals: format === 'count' ? 0 : 2 })[index]]) });

function toolReport(front, feature, query, locale) {
  const p = periodOf(query);
  const s = p.days / 30;
  const money = (value) => Math.round(value * s * 100) / 100;
  const count = (value) => Math.round(value * s);
  const empty = { feature, kpis: [], series: [], lift: [], funnel: [], breakdown: null, rankings: [] };
  const reports = {
    coupons: () => ({
      kpis: [kpi('revenue', 'money', money(26810.4), money(22140.7)), kpi('orders', 'count', count(162), count(139)), kpi('discount_given', 'money', money(2984.6), money(2610.2)), kpi('return_per_discount', 'ratio', 9, 8.5)],
      series: [seriesOf(p, 'revenue', 'money', 26810.4 / 30, 11), seriesOf(p, 'order_share', 'percent', 6.5, 12)],
      lift: [{ key: 'ticket', format: 'money', with: 165.5, without: 148.2 }, { key: 'items_per_order', format: 'ratio', with: 2.1, without: 1.6 }, { key: 'new_customer_rate', format: 'percent', with: 41, without: 33 }],
      breakdown: { key: 'coupon_types', format: 'money', chart: 'donut', items: [{ label: 'percentage', value: money(14820.3) }, { label: 'shipping', value: money(6930.1) }, { label: 'absolute', value: money(3640) }, { label: 'gifts', value: money(1420) }] },
      rankings: [{ key: 'top_coupons', columns: [{ key: 'coupon', format: 'text' }, { key: 'uses', format: 'count' }, { key: 'revenue', format: 'money' }, { key: 'discount_given', format: 'money' }, { key: 'ticket', format: 'money' }, { key: 'return_per_discount', format: 'ratio' }], rows: [
        { coupon: 'BEMVINDA10', uses: count(64), revenue: money(10230.5), discount_given: money(1023.1), ticket: 159.9, return_per_discount: 10 },
        { coupon: 'FRETEGRATIS', uses: count(48), revenue: money(8120.3), discount_given: money(912.4), ticket: 169.2, return_per_discount: 8.9 },
        { coupon: 'VOLTA15', uses: count(29), revenue: money(5310.9), discount_given: money(796.6), ticket: 183.1, return_per_discount: 6.7 },
        { coupon: 'ANIVER20', uses: count(21), revenue: money(3148.7), discount_given: money(252.5), ticket: 149.9, return_per_discount: 12.5 },
      ] }],
    }),
    cashback: () => ({
      kpis: [kpi('revenue', 'money', money(12690.5), money(10420.8)), kpi('orders', 'count', count(74), count(63)), kpi('cashback_issued', 'money', money(3120.4), money(2890.1)), kpi('cashback_redeemed', 'money', money(1486.2), money(1203.5)), kpi('redemption_rate', 'percent', 47.6, 41.6)],
      series: [seriesOf(p, 'revenue', 'money', 12690.5 / 30, 21), seriesOf(p, 'cashback_redeemed', 'money', 1486.2 / 30, 22)],
      lift: [{ key: 'ticket', format: 'money', with: 171.5, without: 152.3 }, { key: 'repeat_rate', format: 'percent', with: 46, without: 31 }],
      funnel: [{ key: 'earned', value: count(932) }, { key: 'came_back', value: count(318) }, { key: 'redeemed', value: count(174) }],
      breakdown: { key: 'balance_status', format: 'money', chart: 'donut', items: [{ label: 'redeemed', value: money(1486.2) }, { label: 'available', value: 6230.9 }, { label: 'expired', value: money(402.7) }] },
      rankings: [
        { key: 'expiring_balance', drill: 'expiring_balance', columns: [{ key: 'expires_in', format: 'text' }, { key: 'customers', format: 'count' }, { key: 'balance', format: 'money' }], rows: [
          { expires_in: 'expires_7', drill_key: 'expires_7', customers: 38, balance: 412.6 },
          { expires_in: 'expires_15', drill_key: 'expires_15', customers: 54, balance: 598.1 },
          { expires_in: 'expires_30', drill_key: 'expires_30', customers: 97, balance: 1036.4 },
        ] },
        { key: 'top_missions', columns: [{ key: 'mission', format: 'text' }, { key: 'customers', format: 'count' }, { key: 'cashback_issued', format: 'money' }], rows: [
          { mission: 'order_evaluation', customers: count(121), cashback_issued: money(605) },
          { mission: 'complete_profile', customers: count(88), cashback_issued: money(440) },
          { mission: 'follow_instagram', customers: count(64), cashback_issued: money(192) },
        ] },
      ],
    }),
    automations: () => ({
      kpis: [kpi('revenue', 'money', money(41230.8), money(34110.5)), kpi('orders', 'count', count(236), count(198)), kpi('messages_sent', 'count', count(6840), count(6120))],
      series: [seriesOf(p, 'revenue', 'money', 41230.8 / 30, 31), seriesOf(p, 'messages_sent', 'count', 228, 32)],
      funnel: [{ key: 'sent', value: count(6840) }, { key: 'delivered', value: count(6612) }, { key: 'read', value: count(4980) }, { key: 'clicked', value: count(1120) }, { key: 'purchased', value: count(236) }],
      breakdown: { key: 'messages_by_channel', format: 'count', chart: 'donut', items: [{ label: 'whatsapp', value: count(5210) }, { label: 'email', value: count(1630) }] },
      rankings: [{ key: 'top_automations', columns: [{ key: 'automation', format: 'text' }, { key: 'messages_sent', format: 'count' }, { key: 'orders', format: 'count' }, { key: 'revenue', format: 'money' }], rows: [
        { automation: tr(locale, 'Carrinho abandonado', 'Carrito abandonado'), messages_sent: count(2140), orders: count(98), revenue: money(17940.8) },
        { automation: tr(locale, 'Boas-vindas', 'Bienvenida'), messages_sent: count(1820), orders: count(61), revenue: money(10210.4) },
        { automation: tr(locale, 'Recompra 45 dias', 'Recompra 45 días'), messages_sent: count(1530), orders: count(46), revenue: money(8090.2) },
        { automation: tr(locale, 'Aniversário', 'Cumpleaños'), messages_sent: count(1350), orders: count(31), revenue: money(4989.4) },
      ] }],
    }),
    campaigns: () => ({
      kpis: [kpi('revenue', 'money', money(22310.4), money(18450.9)), kpi('orders', 'count', count(128), count(102)), kpi('messages_sent', 'count', count(9420), count(8810))],
      series: [seriesOf(p, 'revenue', 'money', 22310.4 / 30, 41), seriesOf(p, 'orders', 'count', 4.3, 42)],
      funnel: [{ key: 'sent', value: count(9420) }, { key: 'delivered', value: count(9105) }, { key: 'read', value: count(6830) }, { key: 'clicked', value: count(1240) }, { key: 'purchased', value: count(128) }],
      breakdown: { key: 'revenue_by_channel', format: 'money', chart: 'donut', items: [{ label: 'whatsapp', value: money(17620.9) }, { label: 'email', value: money(4689.5) }] },
      rankings: [{ key: 'top_campaigns', columns: [{ key: 'campaign', format: 'text' }, { key: 'messages_sent', format: 'count' }, { key: 'orders', format: 'count' }, { key: 'revenue', format: 'money' }], rows: [
        { campaign: tr(locale, 'Coleção de Verão', 'Colección de Verano'), messages_sent: count(4210), orders: count(66), revenue: money(11840.3) },
        { campaign: tr(locale, 'Volta às compras', 'Vuelve a comprar'), messages_sent: count(3120), orders: count(42), revenue: money(7230.9) },
        { campaign: 'Black Friday VIP', messages_sent: count(2090), orders: count(20), revenue: money(3239.2) },
      ] }],
    }),
  };
  const build = reports[feature];
  if (!build) {
    const tool = (FRONT_TOOLS[front] ?? []).find(([key]) => key === feature);
    if (!tool) return empty;
    const [, r1, r0, o1, o0] = tool;
    return { ...empty, kpis: [kpi('revenue', 'money', money(r1 ?? 0), money(r0 ?? 0)), kpi('orders', 'count', count(o1 ?? 0), count(o0 ?? 0))], series: [seriesOf(p, 'revenue', 'money', (r1 ?? 0) / 30, 51)] };
  }
  return { ...empty, ...build() };
}

// Os totais de 30 dias que a Visão geral mostra: o painel personalizado soma o mesmo
const TOTALS_30 = {
  revenue: 412870.4, orders: 2486, customers: 2118, new_customers: 1314, returning_customers: 804,
  cashing_revenue: 176224, cashing_orders: 1066, coupon_uses: 214, cashback_redeemed: 1180.6, cashback_issued: 2870.45,
};
// Período anterior, igual ao da Visão geral
const PREVIOUS_30 = { revenue: 368540.2, orders: 2251, customers: 1962 };
// Médias do período (métricas que não somam)
const AVERAGES_30 = { ticket: [166.08, 163.72], repeat_rate: [38, 34.6] };

/** GET /stats/metrics: cada métrica pedida, por dia ou em itens */
function metricsData(query) {
  const p = periodOf(query);
  const keys = (query.get('metrics') || '').split(',').filter(Boolean);
  const bases = {
    revenue: [13760, 'money'], orders: [83, 'count'], ticket: [166.1, 'money'], items_per_order: [1.8, 'ratio'], units_sold: [149, 'count'],
    discount_total: [610, 'money'], cancel_rate: [3.1, 'percent'], customers: [71, 'count'], new_customers: [44, 'count'], returning_customers: [27, 'count'],
    repeat_rate: [38, 'percent'], purchase_frequency: [1.4, 'ratio'], days_between_orders: [47, 'days'], ltv: [486, 'money'],
    new_customer_revenue: [7840, 'money'], returning_customer_revenue: [5920, 'money'], cashing_revenue: [5390, 'money'], cashing_share: [39, 'percent'],
    cashing_orders: [32, 'count'], plan_return: [5.4, 'ratio'], conversion_revenue: [2260, 'money'], coupon_uses: [14, 'count'], free_shipping_orders: [6, 'count'],
    after_sales_revenue: [2540, 'money'], messages_sent: [540, 'count'], campaign_click_rate: [13, 'percent'], cashback_issued: [104, 'money'], cashback_redeemed: [50, 'money'],
    creaty_revenue: [590, 'money'], creaty_orders: [4, 'count'], active_creators: [23, 'count'], creaty_commission: [59, 'money'],
  };
  const items = {
    revenue_by_payment: [['pix', 182340.5], ['card', 201220.8], ['boleto', 21430.1], ['other', 7879]],
    revenue_by_state: [['SP', 168230.4], ['RJ', 71230.1], ['MG', 52110.8], ['PR', 33980.2], ['RS', 29870.6], ['BA', 18940.3]],
    top_products: PRODUCTS.slice(0, 6).map((product, index) => [product.name, Math.round(product.price * (140 - index * 18) * 100) / 100, 140 - index * 18, 152 - index * 19]),
    customers_new_vs_returning: [['new', 1314], ['returning', 804]],
    revenue_by_age: [['18_24', 41230.5], ['25_34', 148320.8], ['35_44', 121870.2], ['45_54', 63210.9], ['55_64', 21430.1], ['unknown', 16807.9]],
    revenue_by_front: [['conversion', 67680.3], ['after_sales', 75720.9], ['creaty', 17722.3]],
    revenue_by_tool: [['automations', 30460.7], ['coupons', 26810.4], ['campaigns', 20310.2], ['cashback', 12690.5], ['gifts', 7580.9], ['offers', 5830.2]],
    top_coupons: [['BEMVINDA10', 10230.5, 64], ['FRETEGRATIS', 8120.3, 48], ['VOLTA15', 5310.9, 29], ['ANIVER20', 3148.7, 21]],
    coupon_uses_by_coupon: [['BEMVINDA10', 64], ['FRETEGRATIS', 48], ['VOLTA15', 29], ['ANIVER20', 21]],
    top_campaigns: [['Coleção de Verão', 10840.3, 58], ['Volta às compras', 6230.9, 37], ['Black Friday VIP', 3239, 17]],
    top_creators: [['@bia.estilo', 6210.4, 31], ['@carol.looks', 4980.2, 24], ['@manu.moda', 3120.8, 16]],
  };
  Object.values(items).forEach((list) => list.sort((a, b) => b[1] - a[1]));
  const metrics = {};
  keys.forEach((key, index) => {
    if (items[key]) {
      metrics[key] = { key, kind: 'items', items: items[key].map(([label, value, secondary, units]) => ({ label, value, ...(secondary !== undefined ? { secondary } : {}), ...(units !== undefined ? { units } : {}) })) };
      return;
    }
    const [base, format] = bases[key] ?? [100, 'count'];
    const options = { decimals: format === 'count' ? 0 : format === 'ratio' ? 1 : 2, noise: ['percent', 'ratio', 'days', 'money'].includes(format) && base < 600 ? 0.1 : 0.25 };
    const [average30, previousAverage30] = AVERAGES_30[key] ?? [];
    const target = TOTALS_30[key] ?? (average30 && average30 * 30);
    const previousTarget = PREVIOUS_30[key] ?? (previousAverage30 && previousAverage30 * 30);
    const raw = daily(p.list, base, 60 + index, options);
    const points = target ? toTotal(raw, target * (p.days / 30), options.decimals) : raw;
    const previousRaw = daily(p.previousList, base * 0.9, 90 + index, options);
    const previous = previousTarget ? toTotal(previousRaw, previousTarget * (p.days / 30), options.decimals) : previousRaw;
    const additive = !['ticket', 'items_per_order', 'cancel_rate', 'repeat_rate', 'purchase_frequency', 'days_between_orders', 'ltv', 'cashing_share', 'plan_return', 'campaign_click_rate', 'active_creators'].includes(key);
    const average = (values) => Math.round((values.reduce((total, value) => total + value, 0) / values.length) * 100) / 100;
    metrics[key] = {
      key, kind: 'series',
      points: p.list.map((day, dayIndex) => [day, points[dayIndex]]),
      previous_points: p.previousList.map((day, dayIndex) => [day, previous[dayIndex]]),
      total: additive ? sum(points) : average(points),
      previous_total: additive ? sum(previous) : average(previous),
    };
  });
  return { metrics };
}

const DASHBOARDS = (locale) => [{
  id: 'painel-segunda',
  name: tr(locale, 'Resumo de segunda-feira', 'Resumen del lunes'),
  description: tr(locale, 'Os números que a equipe olha toda semana.', 'Los números que el equipo mira cada semana.'),
  createdAt: isoDaysAgo(40),
  updatedAt: isoDaysAgo(2),
  widgets: [
    ['kpi', ['revenue'], 'sm', true], ['kpi', ['orders'], 'sm', true], ['kpi', ['ticket'], 'sm', true], ['kpi', ['repeat_rate'], 'sm', true],
    ['combo', ['revenue', 'orders'], 'lg', true], ['donut', ['customers_new_vs_returning'], 'sm', false],
    ['table', ['top_products'], 'md', false], ['donut', ['revenue_by_payment'], 'md', false],
  ].map(([type, metrics, size, compare], index) => ({ id: `w${index + 1}`, type, metrics, size, compare, title: null })),
}];

/* ---------- Métricas do atendimento (Conversas) ---------- */

// A mesma equipe e as mesmas equipes da caixa de entrada (conversas.mjs)
const SERVICE_TEAMS = (locale) => [
  { id: 41, name: tr(locale, 'Atendimento', 'Atención') },
  { id: 43, name: tr(locale, 'Loja virtual', 'Tienda online') },
];
const SERVICE_PEOPLE = (locale) => {
  const [service, store] = SERVICE_TEAMS(locale);
  return [
    { id: 900003, name: 'Bruno Rocha', image: null, role: 'member', active: true, teams: [service] },
    { id: 900004, name: 'Juliana Prado', image: null, role: 'member', active: true, teams: [service, store] },
    { id: 900002, name: 'Carla Mendes', image: null, role: 'admin', active: true, teams: [store] },
    { id: 900001, name: 'Ana Souza', image: null, role: 'owner', active: true, teams: [] },
  ];
};
const SERVICE_SLA = { first_response_minutes: 15, resolution_hours: 24 };
const dur = (count, avg, median, p90) => ({ count, avg, median, p90 });

function serviceKpis(scale = 1, worse = false) {
  const n = (value) => Math.round(value * scale * (worse ? 0.9 : 1));
  const t = (value) => Math.round(value * (worse ? 1.18 : 1));
  return {
    conversations: n(1284), customers: n(1102), active: 37, inbound: n(6420), human: n(4980), automated: n(2310),
    messages_per_conversation: 10.6,
    first_response: dur(n(1240), t(1150), t(420), t(3600)),
    reply_time: dur(n(4980), t(680), t(300), t(1800)),
    assignment_time: dur(n(960), t(540), t(180), t(1500)),
    resolution: dur(n(1190), t(14400), t(7200), t(43200)),
    sla_first_response: worse ? 81.2 : 86.4,
    sla_resolution: worse ? 88.1 : 91.2,
    unanswered: n(18), unanswered_open: 4, closed: n(1190), closed_without_reply: n(12),
    closed_by_type: { manual: n(842), inactive: n(336), unanswered: n(12) },
    reopened: n(71), reopen_rate: worse ? 7.1 : 6, first_contact_resolution: worse ? 86.3 : 88.5, transfers: n(96),
  };
}

// Os números de cada pessoa no período: [mensagens, conversas, respostas (mediana s), 1ª resposta
// (mediana s), assumir (mediana s), na meta %, encerrou, até encerrar (mediana s), atribuídas,
// transferências, tickets]
const PERSON_FIGURES = {
  900003: [1840, 486, 240, 360, 150, 91.4, 452, 6300, 470, 31, 12],
  900004: [1610, 412, 270, 390, 170, 89.2, 389, 6900, 402, 28, 15],
  900002: [1020, 268, 420, 610, 260, 80.5, 241, 8400, 254, 22, 11],
  900001: [510, 118, 780, 1340, 540, 63.1, 108, 11200, 96, 15, 8],
};
function figures([messages, conversations, reply, first, pickup, sla, closed, resolution, assigned, transfers, tickets], scale = 1, worse = false) {
  const n = (value) => Math.round(value * scale * (worse ? 0.9 : 1));
  const t = (value) => Math.round(value * (worse ? 1.15 : 1));
  return {
    messages: n(messages), conversations: n(conversations),
    replies: dur(n(messages * 0.82), t(reply * 1.6), t(reply), t(reply * 5)),
    first_response: dur(n(conversations * 0.95), t(first * 2.2), t(first), t(first * 7)),
    pickup: dur(n(assigned), t(pickup * 2), t(pickup), t(pickup * 6)),
    sla: worse ? Math.round((sla - 4.2) * 10) / 10 : sla,
    closed: n(closed), resolution: dur(n(closed), t(resolution * 1.8), t(resolution), t(resolution * 5)),
    assigned: n(assigned), transfers: n(transfers), tickets: n(tickets),
  };
}
const sumFigures = (list) => {
  const total = (key) => list.reduce((acc, item) => acc + item[key], 0);
  return {
    messages: total('messages'), conversations: total('conversations'),
    replies: dur(list.reduce((acc, item) => acc + item.replies.count, 0), 680, 300, 1800),
    first_response: dur(list.reduce((acc, item) => acc + item.first_response.count, 0), 1150, 420, 3600),
    pickup: dur(total('assigned'), 540, 180, 1500), sla: 86.4,
    closed: total('closed'), resolution: dur(total('closed'), 14400, 7200, 43200),
    assigned: total('assigned'), transfers: total('transfers'), tickets: total('tickets'),
  };
};
// Carga de agora de cada pessoa: [abertos, esperando, fora da meta, maior espera (s)]
const PERSON_LOAD = { 900003: [12, 3, 0, 540], 900004: [10, 2, 1, 1260], 900002: [7, 1, 0, 300], 900001: [3, 1, 1, 2280] };
const load = ([open, waiting, breaching, oldest]) => ({ open, waiting, breaching, oldest_wait: oldest });

// Mensagens recebidas por dia da semana (domingo a sábado) e hora: picos às 11h e às 20h
const heatmapOf = (seed, scale = 1) => {
  const random = seeded(seed);
  return Array.from({ length: 7 }, (_, day) => Array.from({ length: 24 }, (_, hour) => {
    const shape = hour < 7 ? 0.05 : hour < 9 ? 0.4 : Math.exp(-((hour - 11) ** 2) / 8) + 0.9 * Math.exp(-((hour - 20) ** 2) / 6) + 0.35;
    const weekday = day === 0 ? 0.55 : day === 6 ? 0.75 : 1;
    return Math.round(shape * weekday * 42 * scale * (0.8 + random() * 0.4));
  }));
};

const waitingList = (locale) => {
  const people = SERVICE_PEOPLE(locale);
  const [service] = SERVICE_TEAMS(locale);
  return [
    [2280, people[3], null, true], [1260, people[1], service, true], [960, null, service, false], [840, people[0], service, false],
    [620, null, null, false], [540, people[0], service, false], [410, people[1], service, false], [300, people[2], null, false], [180, people[0], service, false],
  ].map(([waited, assignee, team, breaching], index) => ({
    id_session: `sess-${7100 + index}`,
    channel: index === 4 ? 'email' : 'whatsapp',
    customer: { id: CUSTOMERS[index * 3].id, name: CUSTOMERS[index * 3].name },
    assignee, team,
    waiting_since: new Date(Date.now() - waited * 1000).toISOString(),
    waited, breaching,
  }));
};
const QUEUE_SUMMARY = { open: 37, waiting: 9, breaching: 2, oldest_wait: 2280, unassigned: 5, unassigned_waiting: 2, avg_wait: 840, median_wait: 540 };

function serviceOverview(query, locale) {
  const p = periodOf(query);
  const s = p.days / 30;
  const random = seeded(71);
  const series = p.list.map((day) => {
    const weekday = new Date(`${day}T12:00:00`).getDay();
    const base = (weekday === 0 ? 24 : weekday === 6 ? 33 : 47) * (0.85 + random() * 0.3);
    return {
      day, conversations: Math.round(base), closed: Math.round(base * 0.93),
      first_response: Math.round(360 + random() * 180), reply_time: Math.round(250 + random() * 110),
      sla: Math.round((82 + random() * 9) * 10) / 10,
      inbound: Math.round(base * 5), human: Math.round(base * 3.9), automated: Math.round(base * 1.8),
    };
  });
  const heatmap = heatmapOf(72, s);
  const people = SERVICE_PEOPLE(locale);
  const whatsapp = serviceKpis(s * 0.88);
  const email = serviceKpis(s * 0.12);
  return {
    sla: SERVICE_SLA,
    business_hours: true,
    kpis: { current: serviceKpis(s), previous: serviceKpis(s, true) },
    series,
    first_response_buckets: [['under_5m', 520], ['under_15m', 551], ['under_1h', 115], ['under_4h', 40], ['under_24h', 11], ['over_24h', 3], ['unanswered', 18]].map(([key, count]) => ({ key, count: Math.round(count * s) })),
    by_hour: Array.from({ length: 24 }, (_, hour) => ({
      hour,
      conversations: Math.round(heatmap.reduce((acc, row) => acc + row[hour], 0) / 5),
      first_response: hour < 8 || hour > 22 ? null : Math.round(hour === 12 || hour === 13 ? 1500 + hour * 14 : 330 + (hour % 5) * 45),
    })),
    heatmap,
    channels: [{ ...whatsapp, channel: 'whatsapp' }, { ...email, channel: 'email', first_response: dur(Math.round(150 * s), 3900, 2700, 9000), sla_first_response: 71.5 }],
    agents: people.map((person) => {
      const f = figures(PERSON_FIGURES[person.id], s);
      return { person, replies: f.replies.count, reply_time: f.replies.median, first_response: f.first_response.median, sla: f.sla, conversations: f.conversations };
    }),
    queue: QUEUE_SUMMARY,
    tickets: { open: 14, created: pair(Math.round(46 * s), Math.round(39 * s)), resolved: pair(Math.round(41 * s), Math.round(35 * s)), stale: 3 },
    bottlenecks: [
      { key: 'breaching', tone: 'danger', params: { count: 2, oldest: 2280 } },
      { key: 'slow_hours', tone: 'warning', params: { hours: [12, 13], first_response: 1682 } },
      { key: 'reason_reopened', tone: 'warning', params: { name: tr(locale, 'Troca', 'Cambio'), value: 14 } },
    ],
  };
}

function serviceAgents(query, locale) {
  const s = periodOf(query).days / 30;
  const agents = SERVICE_PEOPLE(locale).map((person) => ({
    person,
    current: figures(PERSON_FIGURES[person.id], s),
    previous: figures(PERSON_FIGURES[person.id], s, true),
    now: load(PERSON_LOAD[person.id]),
  }));
  return {
    sla: SERVICE_SLA,
    account: sumFigures(agents.map((agent) => agent.current)),
    agents,
    unidentified: { current: figures([86, 31, 520, 900, 0, 70.2, 0, 0, 0, 0, 0], s), previous: figures([102, 36, 560, 980, 0, 66, 0, 0, 0, 0, 0], s) },
  };
}

function serviceAgent(id, query, locale) {
  const p = periodOf(query);
  const s = p.days / 30;
  const person = SERVICE_PEOPLE(locale).find((item) => item.id === Number(id));
  if (!person) return { __status: 404, body: { message: 'Not found' } };
  const current = figures(PERSON_FIGURES[person.id], s);
  const random = seeded(Number(id) % 97);
  return {
    person, sla: SERVICE_SLA, current,
    previous: figures(PERSON_FIGURES[person.id], s, true),
    account: sumFigures(SERVICE_PEOPLE(locale).map((item) => figures(PERSON_FIGURES[item.id], s))),
    series: p.list.map((day) => {
      const messages = Math.round((current.messages / p.days) * (0.7 + random() * 0.6));
      return { day, messages, replies: Math.round(messages * 0.82), reply_time: Math.round(current.replies.median * (0.8 + random() * 0.4)), closed: Math.round((current.closed / p.days) * (0.7 + random() * 0.6)) };
    }),
    heatmap: heatmapOf(Number(id) % 89, s * 0.35),
    reply_buckets: [['under_5m', 0.58], ['under_15m', 0.27], ['under_1h', 0.1], ['under_4h', 0.04], ['under_24h', 0.01], ['over_24h', 0]].map(([key, part]) => ({ key, count: Math.round(current.replies.count * part) })),
    channels: [
      { channel: 'whatsapp', messages: Math.round(current.messages * 0.9), replies: Math.round(current.replies.count * 0.9), reply_time: current.replies.median },
      { channel: 'email', messages: Math.round(current.messages * 0.1), replies: Math.round(current.replies.count * 0.1), reply_time: current.replies.median * 6 },
    ],
    now: load(PERSON_LOAD[person.id]),
    waiting: waitingList(locale).filter((item) => item.assignee?.id === person.id),
  };
}

function serviceTeams(query, locale) {
  const s = periodOf(query).days / 30;
  const people = SERVICE_PEOPLE(locale);
  const teams = SERVICE_TEAMS(locale).map((team, index) => {
    const members = people.filter((person) => person.teams.some((item) => item.id === team.id)).map((person) => ({ person, current: figures(PERSON_FIGURES[person.id], s) }));
    const current = sumFigures(members.map((member) => member.current));
    const previous = sumFigures(members.map((member) => figures(PERSON_FIGURES[member.person.id], s, true)));
    return {
      team, members,
      current: { ...current, sla: index ? 84.1 : 90.3, replies: dur(current.replies.count, 600, index ? 330 : 255, 1600), received: Math.round(current.conversations * 1.04) },
      previous: { ...previous, sla: index ? 79.8 : 86.2, replies: dur(previous.replies.count, 700, index ? 390 : 300, 1900), received: Math.round(previous.conversations * 1.04) },
      now: { ...load(index ? [10, 3, 1, 1260] : [22, 5, 1, 1260]), unassigned: index ? 1 : 3 },
    };
  });
  return { sla: SERVICE_SLA, account: sumFigures(people.map((person) => figures(PERSON_FIGURES[person.id], s))), teams };
}

function serviceQueue(locale) {
  const people = SERVICE_PEOPLE(locale);
  const [service, store] = SERVICE_TEAMS(locale);
  return {
    sla: SERVICE_SLA,
    summary: QUEUE_SUMMARY,
    aging: [['under_5m', 3], ['under_15m', 4], ['under_1h', 2], ['under_4h', 0], ['under_24h', 0], ['over_24h', 0]].map(([key, count]) => ({ key, count })),
    agents: people.map((person) => ({ person, ...load(PERSON_LOAD[person.id]) })),
    teams: [{ team: service, ...load([22, 5, 1, 1260]), unassigned: 3 }, { team: store, ...load([10, 3, 1, 1260]), unassigned: 1 }],
    channels: [{ channel: 'whatsapp', ...load([33, 8, 2, 2280]) }, { channel: 'email', ...load([4, 1, 0, 620]) }],
    waiting: waitingList(locale),
  };
}

const TOPICS = {
  pt: {
    words: [['troca', 412, 365], ['tamanho', 388, 342], ['entrega', 351, 377], ['rastreio', 296, 281], ['pix', 214, 188], ['cupom', 187, 142], ['vestido', 165, 120], ['prazo', 158, 171], ['estoque', 121, 98], ['devolução', 104, 112], ['frete', 97, 109], ['cashback', 82, 51]],
    phrases: [['onde está meu pedido', 241, 236], ['trocar o tamanho', 198, 171], ['código de rastreio', 176, 168], ['vai voltar ao estoque', 94, 72], ['cupom não funcionou', 61, 48], ['prazo de entrega', 58, 66]],
  },
  es: {
    words: [['cambio', 412, 365], ['talla', 388, 342], ['entrega', 351, 377], ['seguimiento', 296, 281], ['pix', 214, 188], ['cupón', 187, 142], ['vestido', 165, 120], ['plazo', 158, 171], ['stock', 121, 98], ['devolución', 104, 112], ['envío', 97, 109], ['cashback', 82, 51]],
    phrases: [['dónde está mi pedido', 241, 236], ['cambiar la talla', 198, 171], ['código de seguimiento', 176, 168], ['vuelve a haber stock', 94, 72], ['el cupón no funcionó', 61, 48], ['plazo de entrega', 58, 66]],
  },
};
const serviceTopics = (locale) => {
  const set = TOPICS[locale === 'es' ? 'es' : 'pt'];
  const term = ([value, count, previous]) => ({ term: value, count, previous });
  return { messages: pair(6420, 5810), limited: false, words: set.words.map(term), phrases: set.phrases.map(term) };
};
const serviceReasons = (locale) => ({
  reasons: [
    [1, tr(locale, 'Troca', 'Cambio'), 268, 231, 9000, 14],
    [2, tr(locale, 'Entrega', 'Entrega'), 214, 228, 5400, 6],
    [3, tr(locale, 'Dúvida sobre produto', 'Duda sobre producto'), 152, 131, 2700, 3],
    [4, tr(locale, 'Pagamento', 'Pago'), 96, 88, 3600, 4],
    [5, tr(locale, 'Cupom e cashback', 'Cupón y cashback'), 63, 47, 2400, 5],
    [null, null, 49, 61, 4800, 8],
  ].map(([id, name, count, previous, resolution, reopen]) => ({
    id, name, count, previous, share: Math.round((count / 842) * 1000) / 10,
    resolution: dur(count, resolution * 1.7, resolution, resolution * 5), reopen_rate: reopen,
  })),
});

export const routes = [
  ['GET', /^\/integrations\/sync\/active$/, () => ({ active: false })],

  // Clientes
  ['GET', /^\/customers\/v2$/, ({ query }) => listCustomers(query)],
  ['GET', /^\/customers$/, ({ query }) => pageOf(PEOPLE.map((person) => ({ ...exploreItem(person), total_amount_spent: person.spent.toFixed(2), points: person.points })), query, 'customers', { groups: {}, q: '' })],
  ['POST', /^\/customers\/search$/, () => ({ customers: PEOPLE.slice(0, 10).map((person) => ({ id: person.id, name: person.name, email: person.email, image: null })) })],
  ['GET', /^\/customers\/settings$/, ({ locale }) => ({ settings: { birthday: true, birthday_label: tr(locale, 'Data de aniversário (ganhe um presente!)', 'Fecha de cumpleaños (¡gana un regalo!)') } })],
  ['GET', /^\/customers\/metrics\/rfm-matrix$/, ({ locale }) => rfmMatrix(locale)],
  ['GET', /^\/customers\/properties$/, ({ locale, query }) => {
    const list = PROPERTIES(locale);
    if (query.get('page') || query.get('limit')) return pageOf(list, query, 'properties', { max: 200 });
    return { properties: list, max: 200 };
  }],
  ['GET', /^\/customers\/properties\/([a-z0-9_]+)$/, ({ match, locale }) => {
    const property = PROPERTIES(locale).find((item) => item.key === match[1]) ?? PROPERTIES(locale)[0];
    return { property: { ...property, usage: { customers: 3184, segmentations: [{ id: 801, name: tr(locale, 'Clientes fiéis', 'Clientes fieles') }] } } };
  }],
  ['GET', /^\/customers\/(\d+)$/, ({ match }) => customerDetail(match[1])],
  ['GET', /^\/customers\/(\d+)\/metrics$/, ({ match, query }) => metricsOf(personOf(match[1]), query)],
  ['GET', /^\/customers\/(\d+)\/orders$/, ({ match, query }) => pageOf(ordersOf(personOf(match[1])), query, 'orders')],
  ['GET', /^\/customers\/(\d+)\/insights$/, ({ match }) => insightsOf(personOf(match[1]))],
  ['GET', /^\/customers\/(\d+)\/notes$/, () => ({ notes: [] })],
  ['GET', /^\/customers\/(\d+)\/panel$/, ({ match }) => {
    const person = personOf(match[1]);
    return { customer: { name: person.name, phone: person.phone, email: person.email, image: null, identification: null, birthday: person.birthday, created_at: isoDaysAgo(person.created_days), owner_type: person.origin, tags: [], last_purchase_date: dateDaysAgo(person.last_order_days), total_orders: person.orders, total_spent: person.spent, cashback: { balance: person.points, future_balance: person.future, expiring: null }, properties: PROPERTY_VALUES(person) } };
  }],
  ['GET', /^\/cashbacks\/statement$/, ({ query }) => {
    const statement = statementOf(personOf(query.get('id_customer')));
    const direction = query.get('direction');
    if (direction && direction !== 'all') statement.entries = statement.entries.filter((entry) => entry.direction === direction);
    return statement;
  }],

  // Segmentações
  ['GET', /^\/segmentations$/, ({ locale, query }) => pageOf(SEGMENTS(locale), query, 'segmentations', { status: 'active' })],
  ['GET', /^\/segmentations\/all$/, ({ locale }) => ({ segmentations: SEGMENTS(locale).filter((segment) => segment.status).map((segment) => ({ id: segment.id, name: segment.title, customers_count: segment.customers_count, members_count: segment.customers_count })) })],
  ['GET', /^\/segmentations\/criteria$/, ({ locale }) => ({ criteria: criteria(locale) })],
  ['POST', /^\/segmentations\/estimate$/, ({ body }) => {
    const conditions = (body?.conditions ?? []).filter((item) => item.module_type);
    return { count: conditions.length ? Math.max(126, 1243 - (conditions.length - 1) * 559) : 0 };
  }],
  ['GET', /^\/segmentations\/(\d+)$/, ({ match, locale }) => segmentationDetail(match[1], locale)],
  ['GET', /^\/segmentations\/(\d+)\/customers$/, ({ match, locale, query }) => segmentationCustomers(match[1], locale, query)],
  ['GET', /^\/segmentations\/(\d+)\/customers\/available$/, ({ match, locale, query }) => {
    const result = segmentationCustomers(match[1], locale, query);
    const inList = query.get('membership') !== 'out';
    result.data.customers = result.data.customers.map((customer, index) => ({
      ...customer,
      is_member: inList,
      // Numa lista por critérios, alguns foram fixados à mão
      membership_type: inList ? (customer.membership_type === 'dynamic' && index % 5 === 4 ? 'manual' : customer.membership_type) : null,
    }));
    return result;
  }],
  ['GET', /^\/segmentations\/(\d+)\/form$/, () => ({ form: null })],
  // Métricas
  ['GET', /^\/stats\/dashboard$/, ({ query }) => overview(query)],
  ['GET', /^\/stats\/metrics$/, ({ query }) => metricsData(query)],
  ['GET', /^\/stats\/after_sales\/cashback\/expiring$/, ({ query }) => pageOf(PEOPLE.slice(0, 38).map((person, index) => ({ id: String(person.id), name: person.name, email: person.email, balance: Math.round((4 + (index % 9) * 1.7) * 100) / 100, expires_at: dateDaysAgo(-(1 + (index % 7))), phone: person.phone })), query, 'customers')],
  ['GET', /^\/stats\/(conversion|after_sales)$/, ({ match, query }) => frontOverview(match[1], query)],
  ['GET', /^\/stats\/(conversion|after_sales)\/([a-z_]+)$/, ({ match, query, locale }) => toolReport(match[1], match[2], query, locale)],
  // Métricas do atendimento
  ['GET', /^\/stats\/conversations$/, ({ query, locale }) => serviceOverview(query, locale)],
  ['GET', /^\/stats\/conversations\/agents$/, ({ query, locale }) => serviceAgents(query, locale)],
  ['GET', /^\/stats\/conversations\/agents\/(\d+)$/, ({ match, query, locale }) => serviceAgent(match[1], query, locale)],
  ['GET', /^\/stats\/conversations\/teams$/, ({ query, locale }) => serviceTeams(query, locale)],
  ['GET', /^\/stats\/conversations\/queue$/, ({ locale }) => serviceQueue(locale)],
  ['GET', /^\/stats\/conversations\/topics$/, ({ locale }) => serviceTopics(locale)],
  ['GET', /^\/stats\/conversations\/reasons$/, ({ locale }) => serviceReasons(locale)],
  ['GET', /^\/stats\/conversations\/filters$/, ({ locale }) => ({ teams: SERVICE_TEAMS(locale), people: SERVICE_PEOPLE(locale).map(({ id, name, image }) => ({ id, name, image })) })],
  ['GET', /^\/dashboards$/, ({ locale }) => ({ dashboards: DASHBOARDS(locale) })],
];
