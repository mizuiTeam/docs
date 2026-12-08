// Rotas simuladas da área: conversas-2 (as páginas de Conversas separadas por recurso). Só o que a
// área conversas não simula do jeito que estes prints precisam; o resto vem de ./conversas.mjs.
import { CUSTOMERS, isoDaysAgo } from '../data.mjs';

// Os contatos bloqueados (GET /direct_messages/customer_blocks): o painel Contatos bloqueados com
// gente, e não vazio
const blocked = (customer, days, by) => ({
  id_customer: customer.id,
  name: customer.name,
  phone: customer.phone,
  email: customer.email,
  image: null,
  blocked_at: isoDaysAgo(days),
  blocked_by: by,
});

export const routes = [
  ['GET', /^\/direct_messages\/customer_blocks$/, () => ({
    contacts: [
      blocked(CUSTOMERS[17], 12, { id: 900002, name: 'Carla Mendes' }),
      blocked(CUSTOMERS[19], 40, { id: 900003, name: 'Bruno Rocha' }),
    ],
  })],
];
