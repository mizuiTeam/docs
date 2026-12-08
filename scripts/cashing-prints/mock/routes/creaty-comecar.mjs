// Rotas simuladas só das telas da aba Começar do Creaty. Ficam antes das rotas gerais do
// Creaty (mock/routes/creaty.mjs), então também servem para ajustar uma resposta de lá.
import { isoDaysAgo } from '../data.mjs';

const SLUG = 'lojaflorescer';

// Os cadastros de cada canal de Onde divulgar, como em GET /creaty/share (signups_by_origin)
const SIGNUPS = { instagram: 21, store_site: 12, whatsapp: 8, tiktok: 5, email: 0, qr: 0 };

export const routes = [
  // Divulgar programa: abrir um canal registra (ou devolve) o link com a origem daquele canal
  ['POST', /^\/creaty\/share\/links$/, ({ body }) => {
    const origin = body?.origin ?? 'instagram';
    const campaign = body?.campaign ?? null;
    const signups = SIGNUPS[origin] ?? 0;
    return {
      id: `link-${origin}${campaign ? `-${campaign}` : ''}`,
      origin,
      campaign,
      path: `/${SLUG}?ref=${origin}&utm_medium=${origin}`,
      visits: signups * 40,
      signups,
      approved: Math.round(signups * 0.7),
      revenue_cents: signups * 18_990,
      created_at: isoDaysAgo(60),
      created: false,
    };
  }],
];
