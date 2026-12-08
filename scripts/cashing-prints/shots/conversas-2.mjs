// Prints da área: conversas-2, as páginas de Conversas separadas por recurso (Caixa de entrada,
// Agente de IA, Equipe e regras). Os números de WhatsApp continuam em ./conversas.mjs.
import { highlight, areaOf, t, openInPanel } from '../helpers.mjs';
import { NOW } from '../mock/data.mjs';

// As sessões das conversas da simulação (mock/routes/conversas.mjs), para abrir direto pela URL
const MARIANA = '/conversations/9b1c0000-5e2a-4c1d-9f00-00000000100';
const JULIANA = '/conversations/9b1c0001-5e2a-4c1d-9f00-00000000101';
const CAMILA = '/conversations/9b1c0003-5e2a-4c1d-9f00-00000000103';
// A Patrícia escreveu há mais de 24 horas: a conversa está fora da janela do WhatsApp
const PATRICIA = '/conversations/9b1c0006-5e2a-4c1d-9f00-00000000106';
const AI_CHANNEL = '/conversations?ai=whatsapp:301';
const SERVICE = '/integrations/whatsapp/301/service';

const ROOT = 'cashing/recursos/conversas';
const BOX = `${ROOT}/caixa-de-entrada`;
const AI = `${ROOT}/agente-de-ia`;
const RULES = `${ROOT}/equipe-e-regras`;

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
const moreOptions = (page, locale) => button(page, t(locale, 'Mais opções', 'Más opciones'));
const attach = (page, locale) => button(page, t(locale, 'Anexar', 'Adjuntar'));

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

/** A conversa aberta (à direita da lista), do ponto `top` até o pé da tela */
async function conversationBottom(page, top) {
  const viewport = page.viewportSize();
  const list = await listColumn(page).boundingBox();
  const x = list.x + list.width;
  const y = Math.max(0, top);
  return { x, y, width: viewport.width - x, height: viewport.height - y };
}

/** Abre um item de Mais opções, no topo da lista */
async function openMore(page, locale, pt, es) {
  await moreOptions(page, locale).click();
  await page.waitForTimeout(400);
  await menuItem(page, t(locale, pt, es)).click();
  await page.waitForTimeout(700);
}

/**
 * O cartão de uma seção de uma tela de configuração: o bloco que contém o título, subindo até o
 * primeiro elemento com borda arredondada
 */
const sectionCard = (page, title) => page
  .getByText(title, { exact: true })
  .first()
  .locator('xpath=ancestor::*[contains(@class, "rounded")][1]');

export const shots = [
  // ─── Caixa de entrada › Conhecer a caixa de entrada ──────
  {
    id: 'conversas2-visao-geral',
    path: MARIANA,
    out: `${BOX}/visao-geral/caixa-de-entrada`,
    prepare: async (page) => freeze(page),
  },
  {
    id: 'conversas2-atalhos',
    path: '/conversations',
    out: `${BOX}/visao-geral/atalhos-da-lista`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Não lidas', 'No leídas') }).first(), { padding: 4 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-mais-opcoes',
    path: '/conversations',
    out: `${BOX}/visao-geral/mais-opcoes`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await moreOptions(page, locale).click();
      await page.waitForTimeout(400);
    },
    clip: async (page, { locale }) => menuArea(page, moreOptions(page, locale)),
  },

  // ─── Caixa de entrada › Responder mensagens ──────────────
  {
    id: 'conversas2-anexos',
    path: MARIANA,
    out: `${BOX}/responder-mensagens/menu-de-anexos`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, attach(page, locale), { step: 1, padding: 2 });
      await attach(page, locale).click();
      await page.waitForTimeout(400);
      await highlight(page, menuItem(page, t(locale, 'Fotos e vídeos', 'Fotos y videos')), { step: 2, padding: 2 });
    },
    clip: async (page, { locale }) => areaOf(page, [attach(page, locale), page.getByRole('menu').last(), page.getByRole('textbox').last()], 24),
  },
  {
    id: 'conversas2-opcoes-mensagem',
    path: MARIANA,
    out: `${BOX}/responder-mensagens/opcoes-da-mensagem`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      const bubble = page.getByText(t(locale, 'Queria saber se ainda dá para trocar', 'Quería saber si todavía puedo cambiar'), { exact: false }).first();
      await bubble.hover();
      await page.waitForTimeout(300);
      const options = page.getByRole('button', { name: t(locale, 'Opções da mensagem', 'Opciones del mensaje') }).nth(2);
      await options.click();
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => areaOf(page, [page.getByRole('menu').last(), page.getByText(t(locale, 'Queria saber se ainda dá para trocar', 'Quería saber si todavía puedo cambiar'), { exact: false }).last()], 32),
  },

  // ─── Caixa de entrada › Começar uma conversa ─────────────
  {
    id: 'conversas2-nova-conversa',
    path: '/conversations',
    out: `${BOX}/comecar-uma-conversa/nova-conversa`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Nova conversa', 'Nueva conversación')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-fora-da-janela',
    path: PATRICIA,
    out: `${BOX}/comecar-uma-conversa/fora-da-janela-de-24-horas`,
    // A conversa da Patrícia fica com a dona da conta, para o campo de mensagem aparecer
    mock: [['GET', /^\/direct_messages\/whatsapp\/conversations$/, (response) => ({
      ...response,
      data: {
        conversations: response.data.conversations.map((item) => (item.id_session === PATRICIA.split('/').pop()
          ? { ...item, assignment: null, abilities: { reply: true, take: false, transfer: true, close: true, following: false } }
          : item)),
      },
    })]],
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, button(page, t(locale, 'Enviar template', 'Enviar plantilla')), { padding: 4 });
    },
    clip: async (page, { locale }) => {
      const box = await button(page, t(locale, 'Enviar template', 'Enviar plantilla')).boundingBox();
      return conversationBottom(page, box.y - 120);
    },
  },

  // ─── Caixa de entrada › Assumir, transferir e encerrar ───
  {
    id: 'conversas2-assumir',
    path: JULIANA,
    out: `${BOX}/assumir-transferir-e-encerrar/assumir-conversa`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, page.getByRole('button', { name: t(locale, 'Assumir', 'Asumir'), exact: true }).last());
    },
  },
  {
    id: 'conversas2-opcoes',
    path: MARIANA,
    out: `${BOX}/assumir-transferir-e-encerrar/opcoes-da-conversa`,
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
    id: 'conversas2-transferir',
    path: MARIANA,
    out: `${BOX}/assumir-transferir-e-encerrar/transferir-atendimento`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await headerOptions(page, locale).click();
      await menuItem(page, t(locale, 'Transferir atendimento', 'Transferir atención')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas2-encerrar',
    path: MARIANA,
    out: `${BOX}/assumir-transferir-e-encerrar/encerrar-atendimento`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await headerOptions(page, locale).click();
      await menuItem(page, t(locale, 'Encerrar atendimento', 'Cerrar atención')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },

  // ─── Caixa de entrada › Notas internas ───────────────────
  {
    id: 'conversas2-nota',
    path: MARIANA,
    out: `${BOX}/notas-internas/nota-interna`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await attach(page, locale).click();
      await page.waitForTimeout(400);
      await highlight(page, page.getByText('Nota interna', { exact: true }).last(), { padding: 8 });
    },
    clip: async (page, { locale }) => areaOf(page, [attach(page, locale), page.getByText(t(locale, 'Fotos e vídeos', 'Fotos y videos')).first(), page.getByRole('textbox').last()], 24),
  },
  {
    id: 'conversas2-nota-escrever',
    path: MARIANA,
    out: `${BOX}/notas-internas/escrever-nota-interna`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await attach(page, locale).click();
      await page.getByText('Nota interna', { exact: true }).last().click();
      await page.waitForTimeout(400);
      await page.keyboard.type(t(locale, 'Troca aprovada. Já pedi a etiqueta de devolução. ', 'Cambio aprobado. Ya pedí la etiqueta de devolución. '));
      await page.waitForTimeout(300);
    },
    clip: async (page) => {
      const box = await page.getByRole('textbox').last().boundingBox();
      return conversationBottom(page, box.y - 200);
    },
  },

  // ─── Caixa de entrada › Respostas rápidas ────────────────
  {
    id: 'conversas2-respostas-rapidas',
    path: '/conversations',
    out: `${BOX}/respostas-rapidas/respostas-rapidas`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await openMore(page, locale, 'Respostas rápidas', 'Respuestas rápidas');
      await highlight(page, page.getByRole('button', { name: t(locale, 'Nova resposta rápida', 'Nueva respuesta rápida') }).first(), { padding: 4 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-resposta-nova',
    path: '/conversations',
    out: `${BOX}/respostas-rapidas/nova-resposta-rapida`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await openMore(page, locale, 'Respostas rápidas', 'Respuestas rápidas');
      await page.getByRole('button', { name: t(locale, 'Nova resposta rápida', 'Nueva respuesta rápida') }).first().click();
      await page.waitForTimeout(500);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-responder',
    path: MARIANA,
    out: `${BOX}/respostas-rapidas/responder-com-resposta-rapida`,
    prepare: async (page) => {
      await freeze(page);
      await page.getByRole('textbox').last().click();
      await page.keyboard.type('/');
      await page.waitForTimeout(600);
    },
    clip: async (page, { locale }) => areaOf(page, [page.getByText(t(locale, 'Respostas rápidas', 'Respuestas rápidas')).last(), page.getByRole('textbox').last(), page.getByText(t(locale, 'O pedido é o #10482', 'El pedido es el #10482')).first()], 20),
  },

  // ─── Caixa de entrada › Encontrar conversas ──────────────
  {
    id: 'conversas2-filtrar',
    path: '/conversations',
    out: `${BOX}/encontrar-conversas/filtrar-e-ordenar`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await button(page, t(locale, 'Filtrar e ordenar', 'Filtrar y ordenar')).click();
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => areaOf(page, [button(page, t(locale, 'Filtrar e ordenar', 'Filtrar y ordenar')), page.getByRole('dialog').last()]),
  },

  // ─── Caixa de entrada › Listas de clientes ───────────────
  {
    id: 'conversas2-listas',
    path: '/conversations',
    out: `${BOX}/listas-de-clientes/listas`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await openMore(page, locale, 'Listas', 'Listas');
    },
    clip: async (page) => listArea(page),
  },

  // ─── Caixa de entrada › Dados do cliente ─────────────────
  {
    id: 'conversas2-contato',
    path: MARIANA,
    out: `${BOX}/dados-do-cliente/painel-do-contato`,
    prepare: async (page) => {
      await freeze(page);
      await page.locator('button:has(> span.relative.shrink-0)').last().click();
      await page.waitForTimeout(800);
    },
  },
  {
    id: 'conversas2-bloquear',
    path: MARIANA,
    out: `${BOX}/dados-do-cliente/bloquear-contato`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await headerOptions(page, locale).click();
      await page.waitForTimeout(300);
      await menuItem(page, t(locale, 'Bloquear contato', 'Bloquear contacto')).click();
      await page.waitForTimeout(600);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas2-bloqueados',
    path: '/conversations',
    out: `${BOX}/dados-do-cliente/contatos-bloqueados`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await openMore(page, locale, 'Contatos bloqueados', 'Contactos bloqueados');
    },
    clip: async (page) => ({ ...(await listArea(page)), height: 340 }),
  },

  // ─── Caixa de entrada › Preferências ─────────────────────
  {
    id: 'conversas2-preferencias',
    path: '/conversations',
    out: `${BOX}/preferencias/preferencias`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await openMore(page, locale, 'Preferências', 'Preferencias');
    },
    clip: async (page) => listArea(page),
  },

  // ─── Equipe e regras ─────────────────────────────────────
  {
    id: 'conversas2-motivos',
    path: '/conversations',
    out: `${RULES}/motivos-de-atendimento/motivos-de-atendimento`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await openMore(page, locale, 'Motivos de atendimento', 'Motivos de atención');
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas2-regras-metas',
    path: SERVICE,
    out: `${RULES}/regras-do-numero/metas-e-etiquetas-de-urgencia`,
    viewport: { width: 1366, height: 1400 },
    clip: async (page, { locale }) => areaOf(page, [sectionCard(page, t(locale, 'Metas', 'Metas')), sectionCard(page, t(locale, 'Etiquetas de urgência', 'Etiquetas de urgencia'))], 12),
  },
  {
    id: 'conversas2-regras-conversas',
    path: SERVICE,
    out: `${RULES}/regras-do-numero/conversas-do-numero`,
    viewport: { width: 1366, height: 2600 },
    clip: async (page, { locale }) => areaOf(page, [sectionCard(page, t(locale, 'Assinatura de quem atende', 'Firma de quien atiende')), sectionCard(page, t(locale, 'Quem vê as conversas', 'Quién ve las conversaciones'))], 12),
  },
  {
    id: 'conversas2-regras-encerramento',
    path: SERVICE,
    out: `${RULES}/regras-do-numero/encerramento-automatico`,
    viewport: { width: 1366, height: 3200 },
    clip: async (page, { locale }) => sectionCard(page, t(locale, 'Encerramento automático', 'Cierre automático')),
  },
  {
    id: 'conversas2-regras-horario',
    path: SERVICE,
    out: `${RULES}/horario-de-atendimento/horario-do-numero`,
    viewport: { width: 1366, height: 3200 },
    clip: async (page, { locale }) => sectionCard(page, t(locale, 'Horário de atendimento', 'Horario de atención')),
  },

  // ─── Agente de IA ────────────────────────────────────────
  {
    id: 'conversas2-ia-atendendo',
    path: CAMILA,
    out: `${AI}/o-que-e/ia-atendendo-na-conversa`,
    prepare: async (page) => freeze(page),
  },
  {
    id: 'conversas2-ia-abrir',
    path: '/conversations',
    out: `${AI}/ligar-num-canal/abrir-agente-de-ia`,
    prepare: async (page, { locale }) => {
      await freeze(page);
      await highlight(page, moreOptions(page, locale), { step: 1, padding: 2 });
      await moreOptions(page, locale).click();
      await page.waitForTimeout(400);
      await highlight(page, menuItem(page, 'Agente de IA'), { step: 2, padding: 2 });
    },
    clip: async (page, { locale }) => menuArea(page, moreOptions(page, locale), 24),
  },
  {
    id: 'conversas2-ia-visao-geral',
    path: '/conversations?ai=1',
    out: `${AI}/ligar-num-canal/agente-de-ia`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await highlight(page, button(page, t(locale, 'Adicionar canal', 'Agregar canal')), { padding: 4 });
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-ia-adicionar-canal',
    path: '/conversations?ai=1',
    out: `${AI}/ligar-num-canal/adicionar-canal`,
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
    id: 'conversas2-ia-canal',
    path: AI_CHANNEL,
    out: `${AI}/ligar-num-canal/configurar-canal`,
    viewport: { width: 1366, height: 1090 },
    prepare: async (page) => freeze(page, AI_CHANNEL),
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-ia-quando',
    path: AI_CHANNEL,
    out: `${AI}/quando-a-ia-atende/quando-a-ia-atende`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page, { locale }) => {
      await freeze(page, AI_CHANNEL);
      await button(page, t(locale, 'Datas com IA o dia todo', 'Fechas con IA todo el día')).click();
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => {
      const area = await listArea(page);
      const top = await page.getByText(t(locale, 'Quando a IA atende', 'Cuándo atiende la IA'), { exact: true }).first().boundingBox();
      const bottom = await button(page, t(locale, 'Passagem para a equipe', 'Pase al equipo')).boundingBox();
      const y = Math.max(0, top.y - 16);
      return { ...area, y, height: Math.min(area.height - y, bottom.y - 8 - y) };
    },
  },
  {
    id: 'conversas2-ia-base',
    path: '/conversations?ai=1',
    out: `${AI}/base-de-conhecimento/base-de-conhecimento`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await page.getByText(t(locale, 'fontes prontas', 'fuentes listas')).first().click();
      await page.waitForTimeout(800);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-ia-base-adicionar',
    path: '/conversations?ai=1',
    out: `${AI}/base-de-conhecimento/adicionar-fonte`,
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
    id: 'conversas2-ia-marca',
    path: '/conversations?ai=1',
    out: `${AI}/base-de-conhecimento/o-que-a-ia-le-da-marca`,
    prepare: async (page, { locale }) => {
      await freeze(page, '/conversations?ai=1');
      await page.getByText(t(locale, 'fontes prontas', 'fuentes listas')).first().click();
      await page.waitForTimeout(800);
      await page.getByRole('button', { name: t(locale, 'Adicionar', 'Agregar'), exact: true }).first().click();
      await page.waitForTimeout(500);
      await menuItem(page, t(locale, 'Marca', 'Marca')).click();
      await page.waitForTimeout(700);
    },
    clip: async (page) => dialog(page),
  },
  {
    id: 'conversas2-ia-teste',
    path: MARIANA,
    out: `${AI}/testar/testar-agente-de-ia`,
    prepare: async (page, { locale }) => {
      // O campo do teste usa o estado da conversa aberta (janela de 24 h): abre uma conversa
      // com a janela aberta antes, como faria quem atende
      await freeze(page);
      await moreOptions(page, locale).click();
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
  {
    id: 'conversas2-ia-passagem',
    path: AI_CHANNEL,
    out: `${AI}/passagem-para-a-equipe/passagem-para-a-equipe`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page, { locale }) => {
      await freeze(page, AI_CHANNEL);
      await button(page, t(locale, 'Passagem para a equipe', 'Pase al equipo')).click();
      await page.waitForTimeout(500);
    },
    clip: async (page) => listArea(page),
  },
  {
    id: 'conversas2-ia-conversa-parada',
    path: AI_CHANNEL,
    out: `${AI}/passagem-para-a-equipe/conversa-parada`,
    viewport: { width: 1366, height: 1500 },
    prepare: async (page, { locale }) => {
      await freeze(page, AI_CHANNEL);
      await button(page, t(locale, 'Conversa parada', 'Conversación detenida')).click();
      await page.waitForTimeout(500);
    },
    clip: async (page, { locale }) => {
      const area = await listArea(page);
      const top = await button(page, t(locale, 'Conversa parada', 'Conversación detenida')).boundingBox();
      const y = Math.max(0, top.y - 16);
      return { ...area, y, height: Math.min(area.height - y, 540) };
    },
  },
];
