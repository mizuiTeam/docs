// Rotas simuladas só das telas da aba Pagamentos do Creaty. Ficam antes das rotas gerais do
// Creaty (mock/routes/creaty.mjs), então também servem para ajustar uma resposta de lá.
import sharp from 'sharp';
import { DEMO, isoDaysAgo, dateDaysAgo, seeded } from '../data.mjs';
import { routes as creatyRoutes } from './creaty.mjs';

const es = (locale, pt, esText) => (locale === 'es' ? esText : pt);

/** A resposta da rota geral do Creaty para o mesmo caminho (para reaproveitar a loja fictícia) */
function base(verb, path, ctx) {
  for (const [routeVerb, pattern, handler] of creatyRoutes) {
    if (routeVerb !== verb) continue;
    const match = path.match(pattern);
    if (match) return handler({ ...ctx, match, path, query: ctx.query ?? new URLSearchParams() });
  }
  return null;
}

/** Os saldos do ciclo (a mesma lista da tela Pagamentos) */
const balances = (ctx) => base('GET', '/creaty/payouts', { ...ctx, query: new URLSearchParams('per_page=50') }).balances.items;

/** Lote novo da planilha do banco, esperando a loja marcar como pago */
const BANK_BATCH = 'b-1003';
/** Lote novo do PIX pelo Creaty, esperando o QR Code ser pago */
const PIX_BATCH = 'b-1004';

function newBatch(ctx, id, method, status) {
  const payable = balances(ctx).filter((row) => row.pix_key_hint && !row.below_minimum);
  const total = payable.reduce((sum, row) => sum + row.total_cents, 0);
  return {
    id,
    created_at: isoDaysAgo(0),
    range: { from: dateDaysAgo(40), to: dateDaysAgo(-9) },
    method,
    status,
    total_cents: total,
    count: payable.length,
    failed: 0,
    notify: true,
    // Sem tarifas nem taxa no print: o valor do QR é só o que as creators recebem
    charge: method === 'pix'
      ? { charge_cents: total, payouts_cents: total, fee_cents: 0, cost_cents: 0, credit_cents: 0, expires_at: isoDaysAgo(-1), funded_at: null }
      : null,
    created_by: DEMO.ownerName,
    items: payable.map((row) => ({
      affiliate: row.affiliate, commission_cents: row.commission_cents, fee_cents: row.fee_cents, prize_cents: row.prize_cents,
      total_cents: row.total_cents, status: 'processing', pix_key_hint: row.pix_key_hint, e2e_id: null, failure: null, paid_at: null,
    })),
  };
}

/** Um QR Code de enfeite (não é lido por nenhum app de banco): quadrados de canto e módulos sorteados */
let qrCache;
async function fakeQr() {
  if (qrCache) return qrCache;
  const modules = 29;
  const scale = 8;
  const quiet = 2;
  const size = (modules + quiet * 2) * scale;
  const random = seeded(29);
  const dark = Array.from({ length: modules }, () => Array.from({ length: modules }, () => random() > 0.5));
  const finder = (top, left) => {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const ring = y === 0 || y === 6 || x === 0 || x === 6;
        const core = y >= 2 && y <= 4 && x >= 2 && x <= 4;
        dark[top + y][left + x] = ring || core;
      }
    }
    for (let i = -1; i <= 7; i += 1) {
      for (const [y, x] of [[top - 1, left + i], [top + 7, left + i], [top + i, left - 1], [top + i, left + 7]]) {
        if (y >= 0 && x >= 0 && y < modules && x < modules) dark[y][x] = false;
      }
    }
  };
  finder(0, 0);
  finder(0, modules - 7);
  finder(modules - 7, 0);
  const pixels = Buffer.alloc(size * size * 3, 255);
  for (let y = 0; y < modules; y += 1) {
    for (let x = 0; x < modules; x += 1) {
      if (!dark[y][x]) continue;
      for (let dy = 0; dy < scale; dy += 1) {
        for (let dx = 0; dx < scale; dx += 1) {
          const offset = (((y + quiet) * scale + dy) * size + (x + quiet) * scale + dx) * 3;
          pixels[offset] = 17;
          pixels[offset + 1] = 17;
          pixels[offset + 2] = 17;
        }
      }
    }
  }
  qrCache = (await sharp(pixels, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer()).toString('base64');
  return qrCache;
}

/** O que forma o saldo de uma creator (a janela "Saldo da creator") */
function affiliatePayouts(ctx) {
  const list = balances(ctx);
  const row = list.find((item) => item.affiliate.id === ctx.match[1]) ?? list[0];
  const random = seeded(Number(row.affiliate.id) || 11);
  const sales = Array.from({ length: Math.min(row.orders, 6) }, (_, index) => {
    const revenue = Math.round((12990 + random() * 22000) / 10) * 10;
    return {
      order: String(28390 + index * 7),
      paid_at: isoDaysAgo(38 - index * 5),
      revenue_cents: revenue,
      commission_cents: Math.round(revenue * 0.12),
      fixed_cents: 0,
    };
  });
  return {
    balance: row,
    pending: {
      sales,
      sales_total: row.orders,
      monthly: [],
      fees: row.fee_cents ? [{ cents: row.fee_cents, due_at: isoDaysAgo(6) }] : [],
      prizes: row.prize_cents ? [{ kind: 'prize', cents: row.prize_cents, at: isoDaysAgo(12) }] : [],
    },
    history: [],
    next_monthly: null,
  };
}

/** A soma do saldo das primeiras creators da lista: o que um lote antigo de `count` creators pagou */
const paidTotal = (ctx, count) => balances(ctx).slice(0, count).reduce((sum, row) => sum + row.total_cents, 0);

/** O histórico com um lote da planilha ainda esperando a loja marcar como pago, no topo */
function history(ctx) {
  const list = base('GET', '/creaty/payouts/batches/history', { ...ctx, query: new URLSearchParams('per_page=50') });
  const pending = newBatch(ctx, BANK_BATCH, 'bank_file', 'processing');
  const { items, ...row } = pending;
  row.created_at = isoDaysAgo(1);
  // O total de cada lote antigo é a soma de quem ele pagou (a mesma do detalhe do lote)
  const all = [row, ...list.items.map((batch) => ({ ...batch, total_cents: paidTotal(ctx, batch.count) }))];
  return { items: all, pagination: { ...list.pagination, total: all.length } };
}

export const routes = [
  ['GET', /^\/creaty\/payouts\/affiliates\/([\w-]+)$/, (ctx) => affiliatePayouts(ctx)],
  ['GET', /^\/creaty\/payouts\/batches\/history$/, (ctx) => history(ctx)],
  ['POST', /^\/creaty\/payouts\/batches$/, (ctx) => {
    const method = ctx.body?.method ?? 'bank_file';
    if (method === 'pix') return strip(newBatch(ctx, PIX_BATCH, 'pix', 'awaiting'));
    if (method === 'manual') return { ...strip(newBatch(ctx, 'b-1005', 'manual', 'paid')), created_at: isoDaysAgo(0) };
    return strip(newBatch(ctx, BANK_BATCH, 'bank_file', 'processing'));
  }],
  ['GET', new RegExp(`^/creaty/payouts/batches/${PIX_BATCH}/charge$`), async (ctx) => {
    const batch = newBatch(ctx, PIX_BATCH, 'pix', 'awaiting');
    return {
      ...batch.charge,
      image: await fakeQr(),
      payload: '00020126580014br.gov.bcb.pix0136e3f1c2a4-7b9d-4c1e-9a6f-2d8b5e0c71a35204000053039865802BR5915LOJA DEMO MIZUI6009SAO PAULO62070503***63041D3F',
    };
  }],
  ['GET', new RegExp(`^/creaty/payouts/batches/${PIX_BATCH}$`), (ctx) => newBatch(ctx, PIX_BATCH, 'pix', 'awaiting')],
  ['GET', new RegExp(`^/creaty/payouts/batches/${BANK_BATCH}$`), (ctx) => ({ ...newBatch(ctx, BANK_BATCH, 'bank_file', 'processing'), created_at: isoDaysAgo(1) })],
  ['GET', /^\/creaty\/payouts\/batches\/(b-100[0-2])$/, (ctx) => {
    const batch = base('GET', ctx.path, ctx);
    return { ...batch, total_cents: paidTotal(ctx, batch.count) };
  }],
];

const strip = ({ items, ...batch }) => batch;

/** Ajustes de print: a loja com o PIX pelo Creaty oferecido e a conta de pagamentos em cada situação */
export const pixOffered = ['GET', /^\/creaty\/payouts$/, (result) => ({
  ...result, pix_offered: true, methods: ['pix', 'bank_file', 'manual'], pix_minimum_cents: 100,
})];

export const pixDefault = ['GET', /^\/creaty\/payouts$/, (result) => ({
  ...result, schedule: { ...result.schedule, method: 'pix' },
})];

export function account(status) {
  return ['GET', /^\/creaty\/payouts\/account$/, (_result, { locale }) => ({
    account: status === null ? null : {
      status,
      ready: status === 'approved',
      name: es(locale, 'Loja Florescer Ltda', 'Loja Florescer Ltda'),
      document_hint: '**.***.***/0001-**',
      onboarding_url: status === 'pending' ? 'https://exemplo.com/documentos' : null,
      fee: null,
      created_at: isoDaysAgo(2),
      approved_at: status === 'approved' ? isoDaysAgo(1) : null,
    },
  })];
}
