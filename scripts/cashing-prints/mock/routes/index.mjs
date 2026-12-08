// Rotas simuladas da API, por área. Cada item: [verbo, padrão do caminho, (ctx) => resposta].
// A primeira rota que casa responde: as de uma área não devem cobrir caminhos de outra.
import { routes as core } from './core.mjs';
import { routes as primeirosPassos } from './primeiros-passos.mjs';
import { routes as conversaoOfertas } from './conversao-ofertas.mjs';
import { routes as conversaoLoja } from './conversao-loja.mjs';
import { routes as posVendaAutomacoes } from './pos-venda-automacoes.mjs';
import { routes as posVendaCampanhas } from './pos-venda-campanhas.mjs';
import { routes as conversas } from './conversas.mjs';
import { routes as clientesMetricas } from './clientes-metricas.mjs';
import { routes as creaty } from './creaty.mjs';
import { routes as contaIntegracoes } from './conta-integracoes.mjs';

export const routes = [...core, ...primeirosPassos, ...conversaoOfertas, ...conversaoLoja, ...posVendaAutomacoes, ...posVendaCampanhas, ...conversas, ...clientesMetricas, ...creaty, ...contaIntegracoes];
