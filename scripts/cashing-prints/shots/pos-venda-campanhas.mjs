// Prints da área: pos-venda-campanhas (mensagens prontas, campanhas, pesquisas e descadastramentos).
import { highlight, areaOf, t } from '../helpers.mjs';

// Telas de formulário são longas: uma janela alta mostra tudo sem rolar, e o `clip` recorta
const TALL = { width: 1366, height: 1900 };

/** Texto do rótulo em qualquer dos dois idiomas, exato */
const rx = (pt, es) => new RegExp(`^\\s*(${escape(pt)}|${escape(es)})\\s*$`);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Um botão da tela, seja ele um botão ou um link com cara de botão */
const action = (page, text) => page.locator('a, button').filter({ hasText: text }).first();

/** O cartão (UiCard) mais interno que contém o texto */
const cardOf = (page, text) => page.locator('.rounded-card').filter({ has: page.getByText(text) }).last();

/** O aviso de erro do modo de desenvolvimento do painel não entra no print */
const clean = (page) => page.evaluate(() => document.querySelectorAll('nuxt-error-overlay').forEach((node) => node.remove()));

/**
 * O gráfico às vezes não desenha na primeira montagem da tela (ApexCharts acusa "Element not
 * found"): trocar de aba e voltar monta o gráfico de novo, já com a tela pronta.
 */
async function redrawCharts(page, away, back) {
  await page.getByRole('tab', { name: away }).click();
  await page.waitForTimeout(600);
  await page.getByRole('tab', { name: back }).click();
  await page.waitForTimeout(1500);
}

const MAIN = 'main';
const MT = 'cashing/recursos/pos-venda/modelos-de-mensagem';
const CP = 'cashing/recursos/pos-venda/campanhas';
const PQ = 'cashing/recursos/pos-venda/pesquisas';
const DS = 'cashing/recursos/pos-venda/descadastramentos';

/** A área principal da tela (sem o menu), do topo até a altura pedida */
const mainArea = (height) => async (page) => {
  const box = await page.locator(MAIN).first().boundingBox();
  return { x: box.x, y: 0, width: Math.min(box.width, page.viewportSize().width - box.x), height };
};

/* ---------- Mensagens prontas ---------- */

const mensagens = [
  {
    id: 'mensagens-lista',
    path: '/message_templates',
    out: `${MT}/como-funciona/lista-de-mensagens-prontas`,
    prepare: async (page, { locale }) => {
      await clean(page);
      await highlight(page, action(page, rx('Cadastrar', 'Registrar')));
    },
    clip: mainArea(820),
  },
  {
    id: 'mensagens-escolher-canal',
    path: '/message_templates',
    out: `${MT}/como-funciona/escolher-o-canal`,
    prepare: async (page) => {
      await page.getByRole('button', { name: rx('Cadastrar', 'Registrar') }).click();
      await page.getByRole('dialog').waitFor();
      await page.waitForTimeout(500);
      await clean(page);
      await highlight(page, page.getByRole('dialog').getByText('WhatsApp', { exact: true }).locator('xpath=ancestor::*[self::button or self::label or @role="radio"][1]'));
    },
    clip: async (page) => areaOf(page, [page.getByRole('dialog')], 12),
  },
  {
    id: 'mensagens-escolher-pronta',
    path: '/message_templates/new?channel=whatsapp',
    out: `${MT}/como-funciona/escolher-mensagem-pronta`,
    prepare: async (page, { locale }) => {
      await clean(page);
      const starter = page.getByText(rx('Carrinho abandonado', 'Carrito abandonado')).first().locator('xpath=ancestor::*[contains(@class,"rounded")][1]');
      await highlight(page, starter, { step: 2 });
      await highlight(page, page.getByText(rx('Começar do zero', 'Empezar de cero')).first().locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), { step: 1 });
    },
    clip: mainArea(745),
  },
  {
    id: 'mensagens-nome-e-tipo',
    path: '/message_templates/new?channel=whatsapp&starter=abandoned_cart',
    out: `${MT}/como-funciona/nome-e-tipo-da-mensagem`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await clean(page);
      const card = cardOf(page, rx('Sobre a mensagem', 'Sobre el mensaje'));
      await highlight(page, card.getByRole('textbox').first(), { step: 1 });
      await highlight(page, card.getByText(rx('Que tipo de mensagem é esta?', '¿Qué tipo de mensaje es?')).locator('xpath=following-sibling::*[1]'), { step: 2 });
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Sobre a mensagem', 'Sobre el mensaje')), cardOf(page, rx('Prévia', 'Vista previa'))], 12),
  },
  {
    id: 'mensagens-texto-e-dados',
    path: '/message_templates/new?channel=whatsapp&starter=abandoned_cart',
    out: `${MT}/como-funciona/texto-e-dados-do-cliente`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await clean(page);
      const card = cardOf(page, rx('Mensagem', 'Mensaje'));
      await highlight(page, card.locator('[contenteditable]').filter({ hasText: /Vimos|dejaste/ }).first(), { step: 1 });
      await highlight(page, card.getByRole('button', { name: /Primeiro nome do cliente|Primer nombre del cliente/ }).first().locator('xpath=..'), { step: 2 });
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Mensagem', 'Mensaje'))], 12),
  },
  {
    id: 'mensagens-botoes-e-opcoes',
    path: '/message_templates/new?channel=whatsapp&starter=abandoned_cart',
    out: `${MT}/como-funciona/botoes-numeros-e-descadastro`,
    viewport: { width: 1366, height: 2600 },
    prepare: async (page) => {
      await page.getByText(rx('Botões', 'Botones')).first().click();
      await page.getByText(rx('Mais opções', 'Más opciones')).first().click();
      await page.waitForTimeout(600);
      await page.getByText(rx('Texto no rodapé', 'Texto en el pie')).first().click();
      await page.waitForTimeout(2500);
      await clean(page);
      await highlight(page, page.getByText(/^(Todos os números|Todos los números) \(2\)$/).first(), { step: 1, padding: 14 });
      const options = page.locator('div')
        .filter({ has: page.getByText(rx('Nenhuma', 'Ninguna')) })
        .filter({ has: page.getByText(rx('Texto no rodapé', 'Texto en el pie')) })
        .last();
      await highlight(page, options, { step: 2 });
      await highlight(page, page.getByRole('button', { name: rx('Enviar para aprovação', 'Enviar para aprobación') }), { step: 3 });
    },
    clip: async (page) => areaOf(page, [page.getByText(rx('Botões', 'Botones')).first().locator('xpath=ancestor::*[contains(@class,"rounded-card")][1]'), page.getByRole('button', { name: rx('Enviar para aprovação', 'Enviar para aprobación') })], 22),
  },
  {
    id: 'mensagens-recusada',
    path: '/message_templates/1206',
    out: `${MT}/como-funciona/mensagem-recusada`,
    prepare: async (page) => {
      await clean(page);
      const alert = page.getByText(rx('A Meta recusou esta mensagem', 'Meta rechazó este mensaje')).first().locator('xpath=ancestor::*[contains(@class,"rounded")][1]');
      await highlight(page, alert);
    },
    clip: mainArea(680),
  },
  {
    id: 'mensagens-email-galeria',
    path: '/message_templates/new?channel=email',
    out: `${MT}/como-funciona/escolher-modelo-de-email`,
    prepare: async (page) => {
      await page.waitForTimeout(1500);
      await clean(page);
    },
    clip: mainArea(820),
  },
  {
    id: 'mensagens-email-editor',
    path: '/message_templates/new?channel=email',
    out: `${MT}/como-funciona/editor-de-email`,
    prepare: async (page) => {
      await page.waitForTimeout(1000);
      await page.getByText('Black Friday', { exact: true }).first().click();
      await page.waitForTimeout(2500);
      await clean(page);
      await highlight(page, page.getByRole('button', { name: rx('Adicionar bloco', 'Agregar bloque') }).first(), { step: 1 });
      await highlight(page, page.getByRole('button', { name: rx('Concluir', 'Listo') }).first(), { step: 2 });
    },
  },
  {
    id: 'mensagens-email-caixa-de-entrada',
    path: '/message_templates/new?channel=email',
    out: `${MT}/como-funciona/assunto-e-remetente-do-email`,
    viewport: TALL,
    prepare: async (page) => {
      await page.waitForTimeout(1000);
      await page.getByText('Black Friday', { exact: true }).first().click();
      await page.waitForTimeout(2500);
      await page.getByRole('button', { name: rx('Concluir', 'Listo') }).first().click();
      await page.waitForTimeout(2000);
      await clean(page);
      await highlight(page, cardOf(page, rx('Na caixa de entrada', 'En la bandeja de entrada')), { step: 1 });
      await highlight(page, page.getByRole('button', { name: rx('Salvar e-mail', 'Guardar correo') }), { step: 2 });
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Sobre o e-mail', 'Sobre el correo')), page.getByRole('button', { name: rx('Salvar e-mail', 'Guardar correo') })], 22),
  },
];

/* ---------- Campanhas ---------- */

const NEW_CAMPAIGN = '/campaigns/new?from=801';
const step1 = (page) => cardOf(page, rx('1. Nome e canal', '1. Nombre y canal'));
const step2 = (page) => cardOf(page, rx('2. Público', '2. Público'));
const step3 = (page) => cardOf(page, rx('3. Mensagem', '3. Mensaje'));
const sendButton = (page) => page.getByRole('button', { name: rx('Enviar campanha', 'Enviar campaña') });
const scheduleButton = (page) => page.getByRole('button', { name: rx('Agendar campanha', 'Programar campaña') });

/** O formulário de campanha preenchido a partir de uma campanha anterior, com o nome trocado */
async function fillCampaign(page, locale) {
  await page.waitForTimeout(1500);
  await step1(page).getByRole('textbox').first().fill(t(locale, 'Black Friday – última chance', 'Black Friday – última oportunidad'));
  await page.waitForTimeout(800);
}

const campanhas = [
  {
    id: 'campanhas-lista',
    path: '/campaigns',
    out: `${CP}/como-funciona/lista-de-campanhas`,
    prepare: async (page) => {
      await clean(page);
      await highlight(page, action(page, rx('Cadastrar', 'Registrar')));
    },
    clip: mainArea(820),
  },
  {
    id: 'campanhas-nome-e-canal',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/nome-e-canal`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await clean(page);
      const card = step1(page);
      await highlight(page, card.getByRole('textbox').first(), { step: 1 });
      await highlight(page, card.getByText('WhatsApp', { exact: true }).first().locator('xpath=ancestor::*[self::label or self::button or @role="radio"][1]'), { step: 2 });
      await highlight(page, card.getByText(rx('Número do WhatsApp', 'Número de WhatsApp')).first().locator('xpath=following::button[1]'), { step: 3 });
    },
    clip: async (page) => areaOf(page, [step1(page)], 20),
  },
  {
    id: 'campanhas-publico',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/publico-da-campanha`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await clean(page);
      const card = step2(page);
      await highlight(page, card.getByText(rx('Clientes', 'Clientes')).first().locator('xpath=ancestor::*[self::label or self::button or @role="radio"][1]'), { step: 1 });
      await highlight(page, card.getByText(rx('Segmentação', 'Segmentación')).first().locator('xpath=following::button[contains(., "Clientes") or contains(., "Escolha") or contains(., "Elige")][1]'), { step: 2 });
    },
    clip: async (page) => areaOf(page, [step2(page)], 20),
  },
  {
    id: 'campanhas-mensagem',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/mensagem-da-campanha`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await clean(page);
      const card = step3(page);
      await highlight(page, card.getByText(rx('Modelo de mensagem', 'Plantilla de mensaje')).first().locator('xpath=following::button[1]'), { step: 1 });
      const variables = card.locator('div')
        .filter({ has: page.getByText(rx('Defina as variáveis da mensagem', 'Define las variables del mensaje')) })
        .filter({ has: page.getByText(rx('Valor/percentual do cupom', 'Valor del cupón')) })
        .last();
      await highlight(page, variables, { step: 2 });
      await highlight(page, card.getByRole('button', { name: rx('Testar campanha', 'Probar campaña') }), { step: 3 });
    },
    clip: async (page) => areaOf(page, [step3(page)], 20),
  },
  {
    id: 'campanhas-teste',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/testar-campanha`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await step3(page).getByRole('button', { name: rx('Testar campanha', 'Probar campaña') }).click();
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      await dialog.getByRole('textbox').first().fill('(11) 94000-1234');
      await page.waitForTimeout(500);
      await clean(page);
      await highlight(page, dialog.getByRole('button', { name: rx('Enviar teste', 'Enviar prueba') }));
    },
    clip: async (page) => areaOf(page, [page.getByRole('dialog')], 16),
  },
  {
    id: 'campanhas-quando-e-descanso',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/quando-enviar-e-descanso`,
    viewport: { width: 1366, height: 2600 },
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await page.getByText(rx('4. Quando enviar', '4. Cuándo enviar')).first().click();
      await page.waitForTimeout(500);
      await page.getByText(rx('Descanso', 'Descanso')).last().click();
      await page.waitForTimeout(500);
      await page.getByText(rx('Agendar', 'Programar'), { exact: false }).filter({ hasText: /^(Agendar|Programar)$/ }).first().click();
      await page.waitForTimeout(800);
      await clean(page);
    },
    clip: async (page) => areaOf(page, [page.getByText(rx('4. Quando enviar', '4. Cuándo enviar')).first().locator('xpath=ancestor::*[contains(@class,"rounded-card")][1]'), page.getByRole('button', { name: /^(Enviar campanha|Agendar campanha|Enviar campaña|Programar campaña)$/ })], 22),
  },
  {
    id: 'campanhas-resumo',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/resumo-e-custo`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await clean(page);
      await page.waitForTimeout(1000);
      await highlight(page, cardOf(page, rx('Resumo', 'Resumen')).getByText(rx('Custo estimado na Meta', 'Costo estimado en Meta')).last().locator('xpath=..'), { padding: 8 });
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Prévia', 'Vista previa')), cardOf(page, rx('Resumo', 'Resumen'))], 20),
  },
  {
    id: 'campanhas-confirmar',
    path: NEW_CAMPAIGN,
    out: `${CP}/como-funciona/confirmar-envio`,
    viewport: TALL,
    prepare: async (page, { locale }) => {
      await fillCampaign(page, locale);
      await sendButton(page).click();
      await page.getByRole('dialog').waitFor();
      await page.waitForTimeout(600);
      await clean(page);
    },
    clip: async (page) => areaOf(page, [page.getByRole('dialog')], 16),
  },
  {
    id: 'campanhas-resultados',
    path: '/campaigns/801',
    out: `${CP}/metricas/resultados-da-campanha`,
    viewport: { width: 1366, height: 1100 },
    prepare: async (page) => {
      await redrawCharts(page, rx('Mensagem', 'Mensaje'), rx('Visão geral', 'Resumen'));
      await clean(page);
    },
    clip: mainArea(1100),
  },
  {
    id: 'campanhas-vendas-e-entrega',
    path: '/campaigns/801',
    out: `${CP}/metricas/vendas-e-entrega`,
    viewport: { width: 1366, height: 1700 },
    prepare: async (page) => { await page.waitForTimeout(800); await clean(page); },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Vendas da campanha', 'Ventas de la campaña')), cardOf(page, rx('Entrega', 'Entrega')), cardOf(page, rx('Botões mais clicados', 'Botones más clicados'))], 20),
  },
  {
    id: 'campanhas-envios',
    path: '/campaigns/801/outbox',
    out: `${CP}/metricas/envios-da-campanha`,
    prepare: async (page) => { await page.waitForTimeout(600); await clean(page); },
    clip: mainArea(820),
  },
  {
    id: 'campanhas-pausar',
    path: '/campaigns',
    out: `${CP}/como-funciona/pausar-ou-retomar`,
    prepare: async (page) => {
      const row = page.getByRole('row').filter({ hasText: /Reativação|Reactivación/ });
      await row.getByRole('button').last().click();
      await page.getByRole('menu').waitFor();
      await page.waitForTimeout(400);
      await clean(page);
      await highlight(page, page.getByRole('menuitem', { name: /Retomar envio|Reanudar envío/ }));
    },
    clip: async (page) => areaOf(page, [page.getByRole('row').filter({ hasText: /Reativação|Reactivación/ }), page.getByRole('menu')], 16),
  },
];

/* ---------- Pesquisas ---------- */

const SURVEY = '/surveys/701';
const tabOf = (page, pt, es) => page.getByRole('tab', { name: new RegExp(`${pt}|${es}`) });

const pesquisas = [
  {
    id: 'pesquisas-lista',
    path: '/surveys',
    out: `${PQ}/como-funciona/lista-de-pesquisas`,
    prepare: async (page) => {
      await clean(page);
      await highlight(page, action(page, rx('Nova pesquisa', 'Nueva encuesta')));
    },
    clip: mainArea(690),
  },
  {
    id: 'pesquisas-modelo',
    path: '/surveys',
    out: `${PQ}/como-funciona/escolher-o-modelo`,
    prepare: async (page) => {
      await action(page, rx('Nova pesquisa', 'Nueva encuesta')).click();
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      await page.waitForTimeout(500);
      await clean(page);
      await highlight(page, dialog.locator('button').filter({ hasText: /^\s*NPS/ }).first());
    },
    clip: async (page) => areaOf(page, [page.getByRole('dialog')], 16),
  },
  {
    id: 'pesquisas-editor-perguntas',
    path: `${SURVEY}/edit`,
    out: `${PQ}/como-funciona/perguntas-da-pesquisa`,
    viewport: TALL,
    prepare: async (page) => {
      await page.waitForTimeout(800);
      await clean(page);
      const questions = cardOf(page, /Uma por tela no WhatsApp|Una por pantalla en WhatsApp/);
      await highlight(page, questions.getByText(rx('Tipo de resposta', 'Tipo de respuesta')).first().locator('xpath=following::button[1]'), { step: 1 });
      await highlight(page, action(page, rx('Adicionar pergunta', 'Agregar pregunta')), { step: 2 });
    },
    clip: async (page) => {
      const box = await page.locator(MAIN).first().boundingBox();
      const area = await areaOf(page, [cardOf(page, /Uma por tela no WhatsApp|Una por pantalla en WhatsApp/)], 20);
      return { x: box.x, y: 0, width: Math.min(box.width, page.viewportSize().width - box.x), height: area.y + area.height };
    },
  },
  {
    id: 'pesquisas-editor-mensagem',
    path: `${SURVEY}/edit`,
    out: `${PQ}/como-funciona/mensagem-da-pesquisa`,
    viewport: TALL,
    prepare: async (page) => {
      await page.waitForTimeout(800);
      await clean(page);
    },
    clip: async (page) => areaOf(page, [cardOf(page, /O que o cliente recebe na conversa|Lo que el cliente recibe en la conversación/)], 20),
  },
  {
    id: 'pesquisas-editor-envio',
    path: `${SURVEY}/edit`,
    out: `${PQ}/como-funciona/envio-da-pesquisa`,
    viewport: TALL,
    prepare: async (page) => {
      await page.waitForTimeout(800);
      await page.getByText(rx('Envio', 'Envío')).first().click();
      await page.waitForTimeout(700);
      await clean(page);
      await highlight(page, page.getByRole('button', { name: rx('Salvar', 'Guardar') }).last());
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Envio', 'Envío')), page.getByRole('button', { name: rx('Salvar', 'Guardar') }).last()], 20),
  },
  {
    id: 'pesquisas-resultados',
    path: SURVEY,
    out: `${PQ}/metricas/resultados-da-pesquisa`,
    viewport: { width: 1366, height: 2200 },
    prepare: async (page) => {
      await redrawCharts(page, /Respostas|Respuestas/, /Resultados/);
      await clean(page);
    },
    clip: async (page) => {
      const box = await page.locator(MAIN).first().boundingBox();
      const area = await areaOf(page, [cardOf(page, rx('Notas', 'Notas'))], 20);
      return { x: box.x, y: 0, width: Math.min(box.width, page.viewportSize().width - box.x), height: area.y + area.height };
    },
  },
  {
    id: 'pesquisas-dia-a-dia',
    path: SURVEY,
    out: `${PQ}/metricas/dia-a-dia-e-por-atendente`,
    viewport: { width: 1366, height: 2200 },
    prepare: async (page) => {
      await redrawCharts(page, /Respostas|Respuestas/, /Resultados/);
      await clean(page);
    },
    clip: async (page) => areaOf(page, [cardOf(page, rx('Dia a dia', 'Día a día')), cardOf(page, rx('Por atendente', 'Por agente'))], 20),
  },
  {
    id: 'pesquisas-respostas',
    path: SURVEY,
    out: `${PQ}/metricas/respostas-da-pesquisa`,
    prepare: async (page) => {
      await tabOf(page, 'Respostas', 'Respuestas').click();
      await page.waitForTimeout(1000);
      await clean(page);
    },
    clip: mainArea(900),
  },
  {
    id: 'pesquisas-link-qr',
    path: SURVEY,
    out: `${PQ}/como-funciona/link-e-qr-code`,
    prepare: async (page) => {
      await tabOf(page, 'Link e QR Code', 'Enlace y código QR').click();
      await page.waitForTimeout(1000);
      // O painel não dá tamanho ao QR desta tela (as outras telas usam a classe size-48) e ele some
      // com largura zero: o print mostra o QR no tamanho das outras telas
      await page.locator('main svg[role="img"]').last().evaluate((svg) => { svg.style.width = '12rem'; svg.style.height = '12rem'; });
      await clean(page);
    },
    clip: mainArea(900),
  },
];

/* ---------- Descadastramentos ---------- */

const descadastros = [
  {
    id: 'descadastros-lista',
    path: '/unsubscribes',
    out: `${DS}/como-funciona/lista-de-descadastros`,
    prepare: async (page) => {
      await clean(page);
      await highlight(page, action(page, rx('Adicionar descadastro', 'Agregar baja')));
    },
    clip: mainArea(900),
  },
  {
    id: 'descadastros-adicionar',
    path: '/unsubscribes',
    out: `${DS}/como-funciona/adicionar-descadastro`,
    prepare: async (page) => {
      await action(page, rx('Adicionar descadastro', 'Agregar baja')).click();
      await page.getByRole('dialog').waitFor();
      await page.waitForTimeout(500);
      await clean(page);
    },
    clip: async (page) => areaOf(page, [page.getByRole('dialog')], 16),
  },
  {
    id: 'descadastros-reativar',
    path: '/unsubscribes',
    out: `${DS}/como-funciona/reativar-descadastro`,
    prepare: async (page) => {
      const row = page.getByRole('row').filter({ hasText: 'Luana Nascimento' });
      await row.getByRole('button').last().click();
      await page.getByRole('menu').waitFor();
      await page.waitForTimeout(400);
      await clean(page);
      await highlight(page, page.getByRole('menuitem', { name: /Reativar|Reactivar/ }));
    },
    clip: async (page) => areaOf(page, [page.getByRole('row').filter({ hasText: 'Luana Nascimento' }), page.getByRole('menu')], 16),
  },
];

export const shots = [...mensagens, ...campanhas, ...pesquisas, ...descadastros];
