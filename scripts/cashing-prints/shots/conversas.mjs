// Prints da área: conversas, os números de WhatsApp da loja. As páginas de Conversas (caixa de
// entrada, agente de IA, equipe e regras) ficam em ./conversas-2.mjs.
import { highlight, areaOf, t, openInPanel } from '../helpers.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: false }).first();
const menuItem = (page, name) => page.getByRole('menuitem', { name, exact: false }).first();

const WA = 'cashing/recursos/pos-venda/whatsapp-api';

const dialog = (page) => page.getByRole('dialog').last();

/** Um menu aberto e o botão que o abriu */
async function menuArea(page, trigger, padding = 16) {
  return areaOf(page, [trigger, page.getByRole('menu').last()], padding);
}

export const shots = [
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
];
