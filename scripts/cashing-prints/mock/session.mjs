// A sessão de demonstração: a dona da loja fictícia, com o plano completo (Escala nos dois eixos).
// Sem `entitlements`, o painel trata tudo como incluído; como dona, todas as permissões valem.
import { DEMO, isoDaysAgo } from './data.mjs';

export function userMe(locale) {
  return {
    id: DEMO.ownerId,
    name: DEMO.ownerName,
    email: DEMO.ownerEmail,
    image: '',
    created_at: isoDaysAgo(420),
    locale: locale === 'es' ? 'es' : 'pt_BR',
    language: locale === 'es' ? 'es' : 'br',
    theme: 'light',
    beta: 0,
    is_tester: false,
    retrospective: { open: false, seen: true },
    phone: '5511999990000',
    plan: {
      id: 12,
      name: 'Escala',
      price: '997.00',
      status: 'active',
      next_billing_at: isoDaysAgo(-18),
      sync: 1,
      onboarding_at: isoDaysAgo(400),
      expired: false,
      levels: { acquisition: 'scale', after_sales: 'scale' },
      has_card: null,
      trial: null,
      preview: null,
    },
    entitlements: {},
    account: {
      id: DEMO.ownerId,
      name: DEMO.storeName,
      role: 'owner',
      own: true,
      store_url: DEMO.storeUrl,
      country: 'br',
      currency: 'BRL',
      team: null,
    },
    accounts_count: 1,
    permissions: [],
    channels: null,
    inbox_channels: { account: true, numbers: [] },
    whatsapp_alerts: [],
    onboarding: {
      required: false,
      status: 'done',
      step: null,
      // Uma conta atual (depois do onboarding): o menu sem o painel de creators anterior
      products: ['conversion', 'after_sales', 'conversations', 'creaty'],
    },
    creaty_trial: null,
  };
}
