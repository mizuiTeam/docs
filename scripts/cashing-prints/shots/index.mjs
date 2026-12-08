// Os prints, por área. Cada item: { id, path, out, prepare?, clip?, viewport?, fullPage?, locales?, direct?, mock? }.
// `mock`: ajustes da resposta simulada só neste print (veja createRouter em mock/router.mjs).
// `out` é o caminho dentro de content/images, sem extensão; em espanhol vai para content/images/es/.
import { shots as inicio } from './inicio.mjs';
import { shots as conversaoOfertas } from './conversao-ofertas.mjs';
import { shots as conversaoLoja } from './conversao-loja.mjs';
import { shots as conversao1 } from './conversao-1.mjs';
import { shots as conversao2 } from './conversao-2.mjs';
import { shots as posVendaAutomacoes } from './pos-venda-automacoes.mjs';
import { shots as posVendaCampanhas } from './pos-venda-campanhas.mjs';
import { shots as posVenda2 } from './pos-venda-2.mjs';
import { shots as conversas } from './conversas.mjs';
import { shots as conversas2 } from './conversas-2.mjs';
import { shots as clientesMetricas } from './clientes-metricas.mjs';
import { shots as clientes2 } from './clientes-2.mjs';
import { shots as creatyComecar } from './creaty-comecar.mjs';
import { shots as creatyCreators } from './creaty-creators.mjs';
import { shots as creatyVendas } from './creaty-vendas.mjs';
import { shots as creatyPrograma } from './creaty-programa.mjs';
import { shots as creatyPagamentos } from './creaty-pagamentos.mjs';
import { shots as creatyEngajamento } from './creaty-engajamento.mjs';
import { shots as creatyConteudo } from './creaty-conteudo.mjs';
import { shots as contaIntegracoes } from './conta-integracoes.mjs';
import { shots as integracoes } from './integracoes.mjs';

export const shots = [...inicio, ...conversaoOfertas, ...conversaoLoja, ...conversao1, ...conversao2, ...posVendaAutomacoes, ...posVendaCampanhas, ...posVenda2, ...conversas, ...conversas2, ...clientesMetricas, ...clientes2, ...creatyComecar, ...creatyCreators, ...creatyVendas, ...creatyPrograma, ...creatyPagamentos, ...creatyEngajamento, ...creatyConteudo, ...contaIntegracoes, ...integracoes];
