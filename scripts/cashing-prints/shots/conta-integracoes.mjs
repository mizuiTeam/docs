// Prints da área: conta-integracoes (Conta pessoal: perfil, marca, equipe e desenvolvedores).
import { highlight, areaOf, t } from '../helpers.mjs';

const TALL = { width: 1366, height: 1500 };
const EQUIPE = 'cashing/conta/equipe-e-permissoes';
const MARCA = 'cashing/conta/marca-e-perfil';
const DEV = 'cashing/conta/desenvolvedores';

/** O cartão (UiCard) com o título dado */
const card = (page, title) =>
  page
    .locator('h2')
    .filter({ hasText: new RegExp(`^\\s*${title}\\s*$`) })
    .first()
    .locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " rounded-card ")][1]');

/** A linha da tabela que tem o texto */
const row = (page, text) => page.locator('tr').filter({ hasText: text }).first();

/** O botão "…" de uma linha */
const rowMenu = (page, text) => row(page, text).getByRole('button').last();

/** Link do menu lateral da conta, pelo texto */
const menuLink = (page, name) => page.getByRole('link', { name, exact: true }).first();

/** O avatar no pé do menu: abre a Conta pessoal */
const avatar = (page) => page.locator('aside, nav').first().getByText('AS', { exact: true }).last();

/** As duas colunas do menu (ícones e Conta pessoal), na altura inteira */
const sidebar = async (page) => ({ x: 0, y: 0, width: 316, height: page.viewportSize().height });

/** O conteúdo da tela (sem o menu), do topo até o elemento dado */
const content = async (page, until, padding = 20) => {
  const area = await areaOf(page, [page.locator('h1').first(), until], padding);
  // Inclui o link de voltar acima do título, quando há
  const top = Math.max(0, area.y - 44);
  return { ...area, y: top, height: area.height + (area.y - top) };
};

const withLocale = (prepare) => async (page, ctx) => {
  page.__locale = ctx.locale;
  return prepare(page, ctx);
};

/** O menu "…" aberto (Ui Menu) */
const openMenu = async (page, trigger) => {
  await trigger.click();
  const menu = page.getByRole('menu').last();
  await menu.waitFor();
  await page.waitForTimeout(300);
  return menu;
};

export const shots = [
  /* ---------- Equipe e permissões ---------- */
  {
    id: 'equipe-menu',
    path: '/team',
    out: `${EQUIPE}/menu-pessoas`,
    prepare: withLocale(async (page, { locale }) => {
      await highlight(page, avatar(page), { step: 1, padding: 4 });
      await highlight(page, menuLink(page, t(locale, 'Pessoas', 'Personas')), { step: 2, padding: 2 });
    }),
    clip: sidebar,
  },
  {
    id: 'equipe-pessoas',
    path: '/team',
    out: `${EQUIPE}/lista-de-pessoas`,
    prepare: withLocale(async (page, { locale }) => {
      await highlight(page, page.getByRole('link', { name: t(locale, 'Convidar pessoas', 'Invitar personas') }));
    }),
    clip: async (page) => content(page, page.locator('table').first()),
  },
  {
    id: 'equipe-convidar-emails',
    path: '/team/invite',
    out: `${EQUIPE}/convidar-emails`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      const input = page.getByPlaceholder(/empresa\.com/);
      await input.fill('joana@lojaflorescer.com.br');
      await input.press('Enter');
      await input.fill('rafael@lojaflorescer.com.br');
      await input.press('Enter');
      await page.waitForTimeout(300);
      await highlight(page, input.locator('xpath=..'), { step: 1, padding: 4 });
    }),
    clip: async (page) => content(page, card(page, t(page.__locale, 'Quem', 'Quién'))),
  },
  {
    id: 'equipe-convidar-acesso',
    path: '/team/invite',
    out: `${EQUIPE}/convidar-papel-e-equipes`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      const input = page.getByPlaceholder(/empresa\.com/);
      await input.fill('joana@lojaflorescer.com.br');
      await input.press('Enter');
      const access = card(page, t(locale, 'Acesso', 'Acceso'));
      await access.getByRole('button', { name: t(locale, 'Atendimento', 'Atención') }).or(access.getByText(t(locale, 'Atendimento', 'Atención'), { exact: true })).first().click();
      await page.waitForTimeout(300);
      await highlight(page, access.getByText(t(locale, 'Membro', 'Miembro'), { exact: true }).locator('xpath=ancestor::*[self::label or self::button][1]'), { step: 2 });
      await highlight(page, access.getByText(t(locale, 'Atendimento', 'Atención'), { exact: true }).first(), { step: 3, padding: 8 });
      await highlight(page, page.getByRole('button', { name: t(locale, 'Enviar convite', 'Enviar invitación') }), { step: 4 });
    }),
    clip: async (page) => areaOf(page, [card(page, t(page.__locale, 'Acesso', 'Acceso')), page.getByRole('button', { name: t(page.__locale, 'Enviar convite', 'Enviar invitación') })], 24),
  },
  {
    id: 'equipe-convite-acoes',
    path: '/team',
    out: `${EQUIPE}/acoes-do-convite`,
    prepare: withLocale(async (page) => {
      const menu = await openMenu(page, rowMenu(page, 'marina@'));
      page.__menu = menu;
    }),
    clip: async (page) => areaOf(page, [row(page, 'marina@'), page.getByRole('menu').last()], 16),
  },
  {
    id: 'equipe-pessoa-acoes',
    path: '/team',
    out: `${EQUIPE}/suspender-ou-remover`,
    prepare: withLocale(async (page) => {
      await openMenu(page, rowMenu(page, 'Bruno Rocha'));
    }),
    clip: async (page) => areaOf(page, [row(page, 'Bruno Rocha'), page.getByRole('menu').last()], 16),
  },
  {
    id: 'equipe-permissoes',
    path: '/team/teams/new',
    out: `${EQUIPE}/permissoes-da-equipe`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      const level = (area, name) => page.getByRole('radiogroup', { name: area }).getByRole('radio', { name });
      await level(t(locale, 'Clientes', 'Clientes'), t(locale, 'Ver', 'Ver')).click();
      await level(t(locale, 'Conversas', 'Conversaciones'), t(locale, 'Gerenciar', 'Gestionar')).click();
      await page.waitForTimeout(300);
      await highlight(page, page.getByRole('radiogroup', { name: t(locale, 'Conversas', 'Conversaciones') }), { step: 2, padding: 4 });
    }),
    clip: async (page) => areaOf(page, [card(page, t(page.__locale, 'O que a equipe pode fazer', 'Qué puede hacer el equipo'))], 16),
  },
  {
    id: 'equipe-recursos',
    path: '/team/teams/new',
    out: `${EQUIPE}/acoes-sensiveis`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      const area = t(locale, 'Clientes', 'Clientes');
      await page.getByRole('radiogroup', { name: area }).getByRole('radio', { name: t(locale, 'Ver', 'Ver') }).click();
      await page.getByRole('button', { name: t(locale, `Ajustar recurso por recurso em ${area}`, `Ajustar recurso por recurso en ${area}`) }).click();
      await page.waitForTimeout(300);
      const exportar = page.locator('label').filter({ hasText: t(locale, 'Exportar', 'Exportar') }).first();
      await exportar.click();
      await page.waitForTimeout(400);
      await highlight(page, exportar, { padding: 6 });
    }),
    clip: async (page) => {
      const area = t(page.__locale, 'Clientes', 'Clientes');
      const item = page.getByRole('radiogroup', { name: area }).locator('xpath=ancestor::li[1]');
      return areaOf(page, [item], 12);
    },
  },
  {
    id: 'equipe-canais',
    path: '/team/teams/new',
    out: `${EQUIPE}/canais-da-equipe`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      const channels = card(page, t(locale, 'Canais', 'Canales'));
      await channels.getByRole('radio', { name: new RegExp(t(locale, 'Só alguns', 'Solo algunos')) }).click();
      await page.waitForTimeout(300);
      await channels.getByRole('button', { name: /^Atendimento/ }).click();
      await channels.getByRole('button', { name: '@lojaflorescer' }).click();
      await page.waitForTimeout(300);
      await highlight(page, channels.getByRole('radio', { name: new RegExp(t(locale, 'Só alguns', 'Solo algunos')) }), { step: 3 });
    }),
    clip: async (page) => areaOf(page, [card(page, t(page.__locale, 'Canais', 'Canales'))], 16),
  },
  {
    id: 'equipe-membros',
    path: '/team/teams/new',
    out: `${EQUIPE}/pessoas-da-equipe`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      const people = card(page, t(locale, 'Pessoas', 'Personas'));
      await people.getByText('Bruno Rocha').first().click();
      await page.waitForTimeout(300);
      await highlight(page, people.getByText('Bruno Rocha').first(), { step: 4, padding: 8 });
      await highlight(page, page.getByRole('button', { name: t(locale, 'Criar equipe', 'Crear equipo') }), { step: 5 });
    }),
    clip: async (page) => areaOf(page, [card(page, t(page.__locale, 'Pessoas', 'Personas')), page.getByRole('button', { name: t(page.__locale, 'Criar equipe', 'Crear equipo') })], 20),
  },
  {
    id: 'equipe-editar-acesso',
    path: '/team/members/11',
    out: `${EQUIPE}/editar-acesso`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      await highlight(page, page.getByRole('button', { name: t(locale, 'Salvar', 'Guardar'), exact: true }));
    }),
    clip: async (page) => content(page, page.getByRole('button', { name: t(page.__locale, 'Salvar', 'Guardar'), exact: true })),
  },

  /* ---------- Perfil e marca ---------- */
  {
    id: 'marca-menu',
    path: '/profile',
    out: `${MARCA}/menu-perfil-e-marca`,
    prepare: withLocale(async (page, { locale }) => {
      await highlight(page, avatar(page), { step: 1, padding: 4 });
      await highlight(page, menuLink(page, t(locale, 'Seu perfil', 'Tu perfil')), { step: 2, padding: 2 });
      await highlight(page, menuLink(page, 'Marca'), { step: 3, padding: 2 });
    }),
    clip: sidebar,
  },
  {
    id: 'marca-perfil-dados',
    path: '/profile',
    out: `${MARCA}/seus-dados`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('textbox').nth(1).locator('xpath=..'), { padding: 4 });
    }),
    clip: async (page) => content(page, card(page, t(page.__locale, 'Seus dados', 'Tus datos'))),
  },
  {
    id: 'marca-perfil-preferencias',
    path: '/profile',
    out: `${MARCA}/preferencias-e-google`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('button', { name: 'Vincular' }), { step: 1 });
      await highlight(page, page.getByRole('button', { name: /^(Salvar|Guardar)$/ }), { step: 2 });
    }),
    clip: async (page) => areaOf(page, [card(page, t(page.__locale, 'Preferências', 'Preferencias')), page.getByRole('button', { name: /^(Salvar|Guardar)$/ })], 20),
  },
  {
    id: 'marca-importar',
    path: '/brand',
    out: `${MARCA}/importar-do-site`,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('button', { name: /Importar do site|Importar del sitio/ }));
    }),
    clip: async (page) => content(page, page.getByText('Marca completa').locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " rounded-card ")][1]')),
  },
  {
    id: 'marca-importar-janela',
    path: '/brand',
    out: `${MARCA}/ler-o-site`,
    prepare: withLocale(async (page) => {
      await page.getByRole('button', { name: /Importar do site|Importar del sitio/ }).click();
      const dialog = page.getByRole('dialog').last();
      await dialog.waitFor();
      const input = dialog.getByRole('textbox').first();
      await input.fill('lojaflorescer.com.br');
      await page.waitForTimeout(300);
      await highlight(page, input.locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, dialog.getByRole('button', { name: /^(Ler site|Leer sitio)$/ }), { step: 2 });
    }),
    clip: async (page) => {
      const dialog = await page.getByRole('dialog').last().boundingBox();
      const end = await page.getByRole('dialog').last().locator('p, span').filter({ hasText: /Nada muda|Nada cambia/ }).last().boundingBox();
      return { x: dialog.x - 16, y: dialog.y - 16, width: dialog.width + 32, height: (end ? end.y + end.height + 28 : dialog.y + dialog.height) - dialog.y + 16 };
    },
  },
  {
    id: 'marca-blocos',
    path: '/brand',
    out: `${MARCA}/blocos-e-salvar`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('button', { name: /^(Salvar|Guardar)$/ }), { step: 2 });
      await highlight(page, page.getByRole('button', { name: /^(Cores|Colores)/ }), { step: 1, padding: 2 });
    }),
    clip: async (page) => areaOf(page, [page.getByRole('button', { name: /^(Cores|Colores)/ }), page.getByRole('button', { name: /^(Salvar|Guardar)$/ })], 24),
  },
  {
    id: 'marca-cores',
    path: '/brand',
    out: `${MARCA}/cores`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      await page.getByRole('button', { name: /^(Cores|Colores)/ }).click();
      await page.waitForTimeout(500);
    }),
    clip: async (page) => areaOf(page, [page.getByRole('button', { name: /^(Cores|Colores)/ }).locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " rounded-card ")][1]')], 16),
  },
  {
    id: 'marca-horario',
    path: '/brand',
    out: `${MARCA}/horario-de-atendimento`,
    viewport: { width: 1366, height: 2000 },
    prepare: withLocale(async (page) => {
      const button = page.getByRole('button', { name: /^(Horário de atendimento|Horario de atención)/ });
      if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
      await page.waitForTimeout(500);
    }),
    clip: async (page) => {
      const area = await areaOf(page, [page.getByRole('button', { name: /^(Horário de atendimento|Horario de atención)/ }).locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " rounded-card ")][1]')], 16);
      return { ...area, height: Math.min(area.height, 560) };
    },
  },
  {
    id: 'marca-informacoes',
    path: '/brand',
    out: `${MARCA}/informacoes-da-marca`,
    viewport: { width: 1366, height: 2400 },
    prepare: withLocale(async (page) => {
      const button = page.getByRole('button', { name: /^(Informações da marca|Información de la marca)/ });
      if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
      await page.waitForTimeout(500);
    }),
    clip: async (page) => areaOf(page, [page.getByRole('button', { name: /^(Informações da marca|Información de la marca)/ }).locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " rounded-card ")][1]')], 16),
  },

  /* ---------- Desenvolvedores ---------- */
  {
    id: 'dev-tokens',
    path: '/api_tokens',
    out: `${DEV}/tokens-de-api`,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('link', { name: /^(Criar token|Crear token)$/ }).or(page.getByRole('button', { name: /^(Criar token|Crear token)$/ })).first());
    }),
    clip: async (page) => content(page, page.locator('table').first()),
  },
  {
    id: 'dev-token-novo',
    path: '/api_tokens/new',
    out: `${DEV}/novo-token`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      const name = page.getByRole('textbox').first();
      await name.fill(t(locale, 'ERP da loja', 'ERP de la tienda'));
      await page.getByRole('radio', { name: /^(Ler e gravar|Leer y escribir)/ }).click();
      await page.locator('h1').first().click();
      await page.waitForTimeout(300);
      await highlight(page, name.locator('xpath=..'), { step: 1, padding: 4 });
      await highlight(page, page.getByRole('radio', { name: /^(Ler e gravar|Leer y escribir)/ }), { step: 2, padding: 4 });
    }),
    clip: async (page) => content(page, card(page, 'Token')),
  },
  {
    id: 'dev-token-validade',
    path: '/api_tokens/new',
    out: `${DEV}/validade-do-token`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      const button = page.getByRole('button', { name: /^(Validade|Validez)/ });
      await button.click();
      await page.waitForTimeout(500);
      await highlight(page, page.getByRole('radio', { name: /^90/ }).or(page.getByRole('button', { name: /^90/ })).first(), { step: 3 });
      await highlight(page, page.getByRole('button', { name: /^(Criar token|Crear token)$/ }).last(), { step: 4 });
      page.__validity = button;
    }),
    clip: async (page) => areaOf(page, [page.getByRole('button', { name: /^(Validade|Validez)/ }), page.getByRole('button', { name: /^(Criar token|Crear token)$/ }).last()], 20),
  },
  {
    id: 'dev-token-criado',
    path: '/api_tokens/new',
    out: `${DEV}/token-criado`,
    viewport: TALL,
    prepare: withLocale(async (page, { locale }) => {
      await page.getByRole('textbox').first().fill(t(locale, 'ERP da loja', 'ERP de la tienda'));
      await page.getByRole('button', { name: /^(Criar token|Crear token)$/ }).last().click();
      await page.locator('button').filter({ hasText: /^\s*Copiar\s*$/ }).first().waitFor();
      await page.waitForTimeout(400);
      await highlight(page, page.locator('button').filter({ hasText: /^\s*Copiar\s*$/ }).first());
    }),
    clip: async (page) => content(page, page.getByRole('button', { name: /^(Concluir|Finalizar)$/ }).first()),
  },
  {
    id: 'dev-token-acoes',
    path: '/api_tokens',
    out: `${DEV}/acoes-do-token`,
    prepare: withLocale(async (page, { locale }) => {
      await openMenu(page, rowMenu(page, t(locale, 'ERP da loja', 'ERP de la tienda')));
    }),
    clip: async (page) => areaOf(page, [row(page, t(page.__locale, 'ERP da loja', 'ERP de la tienda')), page.getByRole('menu').last()], 16),
  },
  {
    id: 'dev-ia',
    path: '/api_tokens',
    out: `${DEV}/apps-de-ia`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('button', { name: /^(Adicionar IA|Agregar IA)$/ }));
    }),
    clip: async (page) => areaOf(page, [card(page, t(page.__locale, 'Converse com a sua loja pela IA', 'Conversa con tu tienda a través de la IA'))], 16),
  },
  {
    id: 'dev-webhooks',
    path: '/webhooks',
    out: `${DEV}/webhooks`,
    prepare: withLocale(async (page) => {
      await highlight(page, page.getByRole('link', { name: /^(Criar webhook|Crear webhook)$/ }).or(page.getByRole('button', { name: /^(Criar webhook|Crear webhook)$/ })).first());
    }),
    clip: async (page) => content(page, page.locator('table').first()),
  },
  {
    id: 'dev-webhook-novo',
    path: '/webhooks/new',
    out: `${DEV}/novo-webhook`,
    prepare: withLocale(async (page) => {
      const address = page.getByRole('textbox').first();
      await address.fill('https://erp.lojaflorescer.com.br/webhooks/pedido-pago');
      await page.locator('h1').first().click();
      await highlight(page, page.locator('main button').filter({ hasText: /Pedido pag/ }).first(), { step: 1, padding: 4 });
      await highlight(page, address.locator('xpath=..'), { step: 2, padding: 4 });
      await highlight(page, page.getByRole('button', { name: /^(Criar webhook|Crear webhook)$/ }).last(), { step: 3 });
    }),
    clip: async (page) => content(page, page.getByRole('button', { name: /^(Criar webhook|Crear webhook)$/ }).last()),
  },
  {
    id: 'dev-webhook-segredo',
    path: '/webhooks/new',
    out: `${DEV}/segredo-do-webhook`,
    viewport: TALL,
    prepare: withLocale(async (page) => {
      await page.getByRole('textbox').first().fill('https://erp.lojaflorescer.com.br/webhooks/pedido-pago');
      await page.getByRole('button', { name: /^(Criar webhook|Crear webhook)$/ }).last().click();
      await page.locator('button').filter({ hasText: /^\s*Copiar\s*$/ }).first().waitFor();
      await page.waitForTimeout(400);
      await highlight(page, page.locator('button').filter({ hasText: /^\s*Copiar\s*$/ }).first());
    }),
    clip: async (page) => content(page, page.getByRole('button', { name: /^(Concluir|Finalizar)$/ }).first()),
  },
  {
    id: 'dev-webhook-acoes',
    path: '/webhooks',
    out: `${DEV}/acoes-do-webhook`,
    prepare: withLocale(async (page) => {
      await openMenu(page, rowMenu(page, 'orders/paid'));
    }),
    clip: async (page) => areaOf(page, [row(page, 'orders/paid'), page.getByRole('menu').last()], 16),
  },
];
