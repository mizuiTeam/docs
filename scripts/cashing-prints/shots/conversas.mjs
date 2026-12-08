// Prints da área: conversas (caixa de entrada, agente de IA) e os números de WhatsApp.
import { highlight, areaOf, t, openInPanel } from '../helpers.mjs';
import { NOW } from '../mock/data.mjs';

// A sessão da conversa da Mariana (a primeira da lista), para abrir direto pela URL
const MARIANA = '/conversations/9b1c0000-5e2a-4c1d-9f00-00000000100';
const CAMILA = '/conversations/9b1c0003-5e2a-4c1d-9f00-00000000103';

/**
 * A caixa de entrada mostra "há quanto tempo" (urgência, janela de 24 horas): o relógio da página
 * vai para a data fixa dos prints e a tela abre de novo. Também esconde a tarja de conexão em
 * tempo real, que não existe sem o servidor de eventos.
 */
async function freeze(page, path) {
  // Algumas telas tiram o parâmetro da URL ao abrir (?ai=…): quem passa o caminho abre ele de novo
  const current = new URL(page.url());
  const target = path ?? `${current.pathname}${current.search}`;
  await page.clock.setFixedTime(NOW);
  // Entra pelo início e navega por dentro do painel, como o shoot.mjs (o endereço direto deixa os gráficos em branco)
  await page.goto(`${current.origin}/`);
  await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$router), null, { timeout: 60_000 });
  await openInPanel(page, target);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], .animate-pulse'), null, { timeout: 8000 }).catch(() => {});
  await page.addStyleTag({ content: '[role="status"][aria-live="polite"].rounded-full { display: none !important; }' });
  await page.waitForTimeout(500);
}

const button = (page, name) => page.getByRole('button', { name, exact: false }).first();
/** O botão de opções da conversa no topo dela (o da lista abre o mesmo menu) */
const headerOptions = (page, locale) => page.getByRole('button', { name: t(locale, 'Opções da conversa', 'Opciones de la conversación') }).last();
const menuItem = (page, name) => page.getByRole('menuitem', { name, exact: false }).first();

const BOX = 'cashing/recursos/conversas/caixa-de-entrada';
const AI = 'cashing/recursos/conversas/agente-de-ia';
const WA = 'cashing/recursos/pos-venda/whatsapp-api';

const JULIANA = '/conversations/9b1c0001-5e2a-4c1d-9f00-00000000101';
// A coluna da esquerda da caixa de entrada: a lista, ou o painel aberto no lugar dela
const listColumn = (page) => page.locator('[data-fill] > div.border-r').first();
const dialog = (page) => page.getByRole('dialog').last();

/** A coluna das conversas inteira, do topo ao pé da tela */
async function listArea(page) {
  const box = await listColumn(page).boundingBox();
  return { x: box.x, y: 0, width: box.width, height: page.viewportSize().height };
}

/** Um menu aberto e o botão que o abriu */
async function menuArea(page, trigger, padding = 16) {
  return areaOf(page, [trigger, page.getByRole('menu').last()], padding);
}

export const shots = [
  {
    id: 'conversas-visao-geral',
    path: MARIANA,
    out: `${BOX}/caixa-de-entrada`,
    prepare: async (page) => freeze(page),
  },
  {
    id: 'conversas-atalhos',
    path: '/conversations',
    out: `${BOX}/atalhos-da-lista`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Não lidas', 'No leídas') }).first(), { padding: 4 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas-filtrar',
    path: '/conversations',
    out: `${BOX}/filtrar-e-ordenar`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Filtrar e ordenar', 'Filtrar y ordenar')).click();
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => areaOf(page, [button(page, t(locale, 'Filtrar e ordenar', 'Filtrar y ordenar')), page.getByRole('dialog').last()]),
  },
  {
    id: 'conversas-assumir',
    path: JULIANA,
    out: `${BOX}/assumir-conversa`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Assumir', 'Asumir'), exact: true }).last());
    },
  },
  {
    id: 'conversas-responder',
    path: MARIANA,
    out: `${BOX}/responder-com-resposta-rapida`,
    prepare: async (page) => {
      await freeze(page);
      await page.getByRole('textbox').last().click();
      await page.keyboard.type('/');
      await page.waitForTimeout(600);
    },
    clip: async (page, { locale }) => areaOf(page, [page.getByText(t(locale, 'Respostas rápidas', 'Respuestas rápidas')).last(), page.getByRole('textbox').last(), page.getByText(t(locale, 'O pedido é o #10482', 'El pedido es el #10482')).first()], 20),
  },
  {
    id: 'conversas-opcoes',
    path: MARIANA,
    out: `${BOX}/opcoes-da-conversa`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await headerOptions(page, locale).click();
      await page.waitForTimeout(400);
      await highlight(page, headerOptions(page, locale), { step: 1, padding: 2 });
      await highlight(page, menuItem(page, t(locale, 'Transferir atendimento', 'Transferir atención')), { step: 2, padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, headerOptions(page, locale), 24),
  },
  {
    id: 'conversas-transferir',
    path: MARIANA,
    out: `${BOX}/transferir-atendimento`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await headerOptions(page, locale).click();
      await menuItem(page, t(locale, 'Transferir atendimento', 'Transferir atención')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas-encerrar',
    path: MARIANA,
    out: `${BOX}/encerrar-atendimento`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await headerOptions(page, locale).click();
      await menuItem(page, t(locale, 'Encerrar atendimento', 'Cerrar atención')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas-nota',
    path: MARIANA,
    out: `${BOX}/nota-interna`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Anexar', 'Adjuntar')).click();
      await page.waitForTimeout(400);
      await highlight(page, page.getByText(t(locale, 'Nota interna', 'Nota interna'), { exact: true }).last(), { padding: 8 });
    },
    clip: async (page, { locale }) => areaOf(page, [button(page, t(locale, 'Anexar', 'Adjuntar')), page.getByText(t(locale, 'Fotos e vídeos', 'Fotos y videos')).first(), page.getByRole('textbox').last()], 24),
  },
  {
    id: 'conversas-nota-escrever',
    path: MARIANA,
    out: `${BOX}/escrever-nota-interna`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Anexar', 'Adjuntar')).click();
      await page.getByText(t(locale, 'Nota interna', 'Nota interna'), { exact: true }).last().click();
      await page.waitForTimeout(400);
      await page.keyboard.type(t(locale, 'Troca aprovada. Já pedi a etiqueta de devolução. ', 'Cambio aprobado. Ya pedí la etiqueta de devolución. '));
      await page.waitForTimeout(300);
    },
    clip: async (page) => {
      const viewport = page.viewportSize();
      const list = await listColumn(page).boundingBox();
      const box = await page.getByRole('textbox').last().boundingBox();
      const x = list.x + list.width;
      const y = Math.max(0, box.y - 200);
      return { x, y, width: viewport.width - x, height: viewport.height - y };
    },
  },
  {
    id: 'conversas-mais-opcoes',
    path: '/conversations',
    out: `${BOX}/mais-opcoes`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await page.waitForTimeout(400);
    },
    clip: async (page, { locale }) => menuArea(page, button(page, t(locale, 'Mais opções', 'Más opciones'))),
  },
  {
    id: 'conversas-respostas-rapidas',
    path: '/conversations',
    out: `${BOX}/respostas-rapidas`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await menuItem(page, t(locale, 'Respostas rápidas', 'Respuestas rápidas')).click();
      await page.waitForTimeout(600);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Nova resposta rápida', 'Nueva respuesta rápida') }).first(), { padding: 4 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas-resposta-nova',
    path: '/conversations',
    out: `${BOX}/nova-resposta-rapida`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await menuItem(page, t(locale, 'Respostas rápidas', 'Respuestas rápidas')).click();
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: t(locale, 'Nova resposta rápida', 'Nueva respuesta rápida') }).first().click();
      await page.waitForTimeout(500);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas-contato',
    path: MARIANA,
    out: `${BOX}/painel-do-contato`,
    prepare: async (page) => {
      await freeze(page);
      await page.locator('button:has(> span.relative.shrink-0)').last().click();
      await page.waitForTimeout(800);
    },
  },
  {
    id: 'conversas-listas',
    path: '/conversations',
    out: `${BOX}/listas`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await menuItem(page, 'Listas').click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas-motivos',
    path: '/conversations',
    out: `${BOX}/motivos-de-atendimento`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await menuItem(page, t(locale, 'Motivos de atendimento', 'Motivos de atención')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas-preferencias',
    path: '/conversations',
    out: `${BOX}/preferencias`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await menuItem(page, t(locale, 'Preferências', 'Preferencias')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas-nova-conversa',
    path: '/conversations',
    out: `${BOX}/nova-conversa`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Nova conversa', 'Nueva conversación')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => listArea(page),
  },

  // ─── Agente de IA ─────────────────────────────────────────
  {
    id: 'ia-abrir',
    path: '/conversations',
    out: `${AI}/abrir-agente-de-ia`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, button(page, t(locale, 'Mais opções', 'Más opciones')), { step: 1, padding: 2 });
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await page.waitForTimeout(400);
      await highlight(page, menuItem(page, t(locale, 'Agente de IA', 'Agente de IA')), { step: 2, padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, button(page, t(locale, 'Mais opções', 'Más opciones')), 24),
  },
  {
    id: 'ia-visao-geral',
    path: '/conversations?ai=1',
    out: `${AI}/agente-de-ia`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await highlight(page, button(page, t(locale, 'Adicionar canal', 'Agregar canal')), { padding: 4 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'ia-adicionar-canal',
    path: '/conversations?ai=1',
    out: `${AI}/adicionar-canal`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await button(page, t(locale, 'Adicionar canal', 'Agregar canal')).click();
      await page.waitForTimeout(600);
      const vendas = page.getByRole('radio', { name: 'Vendas' }).first();
      await vendas.click();
      await page.waitForTimeout(300);
      await highlight(page, vendas, { step: 1, padding: 2 });
      await highlight(page, page.getByRole('button', { name: t(locale, 'Adicionar Vendas', 'Agregar Vendas') }).last(), { step: 2, padding: 2 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'ia-canal',
    path: '/conversations?ai=whatsapp:301',
    out: `${AI}/configurar-canal`,
    viewport: { width: 1366, height: 1090 },
    prepare: async (page) => freeze(page, '/conversations?ai=whatsapp:301'),
    clip: async (page) => listArea(page),
  },
  {
    id: 'ia-passagem',
    path: '/conversations?ai=whatsapp:301',
    out: `${AI}/passagem-para-a-equipe`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=whatsapp:301');
      await button(page, t(locale, 'Passagem para a equipe', 'Pase al equipo')).click();
      await page.waitForTimeout(500);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'ia-base',
    path: '/conversations?ai=1',
    out: `${AI}/base-de-conhecimento`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await page.getByText(t(locale, 'fontes prontas', 'fuentes listas')).first().click();
      await page.waitForTimeout(800);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'ia-base-adicionar',
    path: '/conversations?ai=1',
    out: `${AI}/adicionar-fonte`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await page.getByText(t(locale, 'fontes prontas', 'fuentes listas')).first().click();
      await page.waitForTimeout(800);
      await page.getByRole('button', { name: t(locale, 'Adicionar', 'Agregar'), exact: true }).first().click();
      await page.waitForTimeout(500);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'ia-teste',
    path: MARIANA,
    out: `${AI}/testar-agente-de-ia`,
    prepare: async (page, { locale }) => {
      // O campo do teste usa o estado da conversa aberta (janela de 24 h): abre uma conversa
      // com a janela aberta antes, como faria quem atende
      await freeze(page);
      await button(page, t(locale, 'Mais opções', 'Más opciones')).click();
      await page.waitForTimeout(400);
      await menuItem(page, 'Agente de IA').click();
      await page.waitForTimeout(1500);
      await page.locator('div.absolute.inset-0.z-10').getByText('Atendimento', { exact: true }).first().click();
      await page.waitForTimeout(1500);
      await button(page, t(locale, 'Testar', 'Probar')).click();
      await page.waitForTimeout(1200);
      await page.locator('.ProseMirror').last().click();
      await page.keyboard.type(t(locale, 'Oi! Comprei um vestido e ficou pequeno. Consigo trocar?', '¡Hola! Compré un vestido y me quedó chico. ¿Puedo cambiarlo?'));
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2500);
    },
  },
  // ─── WhatsApp: os números da loja ─────────────────────────
  {
    id: 'whatsapp-numeros',
    path: '/integrations/whatsapp',
    out: `${WA}/canais-de-whatsapp`,
    prepare: async (page) => highlight(page, button(page, 'Conectar número'), { padding: 4 }),
  },
  {
    id: 'whatsapp-conectar',
    path: '/integrations/whatsapp',
    out: `${WA}/conectar-numero`,
    prepare: async (page) => {
      await button(page, 'Conectar número').click();
      await page.waitForTimeout(800);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'whatsapp-perfil',
    path: '/integrations/whatsapp/301',
    out: `${WA}/perfil-do-numero`,
  },
  {
    id: 'whatsapp-mais-acoes',
    path: '/integrations/whatsapp/301',
    out: `${WA}/mais-acoes-do-numero`,
    prepare: async (page, { locale }) => {
      const more = button(page, t(locale, 'Mais ações', 'Más acciones'));
      await highlight(page, more, { step: 1, padding: 2 });
      await more.click();
      await page.waitForTimeout(400);
      await highlight(page, menuItem(page, t(locale, 'Conexão com a Meta', 'Conexión con Meta')), { step: 2, padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, button(page, t(locale, 'Mais ações', 'Más acciones')), 24),
  },
  {
    id: 'whatsapp-conexao-meta',
    path: '/integrations/whatsapp/301',
    out: `${WA}/conexao-com-a-meta`,
    prepare: async (page, { locale }) => {
      await button(page, t(locale, 'Mais ações', 'Más acciones')).click();
      await menuItem(page, t(locale, 'Conexão com a Meta', 'Conexión con Meta')).click();
      await page.waitForTimeout(700);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'whatsapp-atendimento',
    path: '/integrations/whatsapp/301/service',
    out: `${WA}/atendimento-do-numero`,
    viewport: { width: 1366, height: 2600 },
    clip: async (page) => {
      const box = await page.locator('main').first().boundingBox();
      return { x: box.x, y: 0, width: box.width, height: Math.min(page.viewportSize().height, box.y + box.height) };
    },
  },
  {
    id: 'whatsapp-metricas',
    // Entra pela tela do número: abrir as métricas antes de o código da tela carregar monta os
    // gráficos fora da página ("Element not found"). Carrega a tela antes e só então navega
    path: '/integrations/whatsapp/301',
    out: `${WA}/metricas-do-numero`,
    viewport: { width: 1366, height: 1300 },
    prepare: async (page) => {
      const target = '/integrations/whatsapp/301/metrics';
      await page.evaluate(async (to) => {
        const route = document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$router.resolve(to);
        for (const record of route.matched) {
          const component = record.components?.default;
          if (typeof component === 'function') await component();
        }
      }, target);
      await openInPanel(page, target);
      await page.locator('.apexcharts-canvas').first().waitFor({ timeout: 15000 });
      await page.waitForTimeout(1500);
    },
  },
  {
    id: 'ia-atendendo',
    path: CAMILA,
    out: `${AI}/ia-atendendo-na-conversa`,
    prepare: async (page) => freeze(page),
  },
];

