// Ajudas para montar um print que um leigo entenda: destacar onde clicar e recortar só o que importa.

const BRAND = '#7C3AED';

/**
 * Desenha uma moldura roxa em volta do elemento (o botão a clicar, o campo a preencher), com um
 * número opcional quando o print mostra mais de um passo. A moldura fica por cima da tela e não
 * muda o layout.
 */
export async function highlight(page, locator, { step, padding = 6 } = {}) {
  const target = typeof locator === 'string' ? page.locator(locator).first() : locator;
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error('highlight: elemento sem posição na tela');
  await page.evaluate(
    ({ box, step, padding, color }) => {
      const frame = document.createElement('div');
      frame.dataset.printHighlight = '';
      Object.assign(frame.style, {
        position: 'fixed',
        left: `${box.x - padding}px`,
        top: `${box.y - padding}px`,
        width: `${box.width + padding * 2}px`,
        height: `${box.height + padding * 2}px`,
        border: `3px solid ${color}`,
        borderRadius: '12px',
        boxShadow: `0 0 0 4px ${color}33`,
        pointerEvents: 'none',
        zIndex: '2147483647',
      });
      if (step) {
        const badge = document.createElement('div');
        badge.textContent = String(step);
        Object.assign(badge.style, {
          position: 'absolute',
          top: '-14px',
          left: '-14px',
          width: '26px',
          height: '26px',
          borderRadius: '999px',
          background: color,
          color: '#fff',
          font: '600 14px/26px Inter, Arial, sans-serif',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,.25)',
        });
        frame.appendChild(badge);
      }
      document.body.appendChild(frame);
    },
    { box, step, padding, color: BRAND },
  );
}

/**
 * Abre uma tela do painel navegando por dentro dele, como a pessoa faz. Carregar o endereço direto
 * (page.goto) deixa os gráficos em branco: o ApexCharts desenha antes de a tela estar na página e
 * falha com "Element not found". Use no lugar de page.goto dentro de `prepare`.
 */
export async function openInPanel(page, target) {
  const origin = new URL(page.url()).origin;
  if (!/^https?:/.test(origin) || !(await page.evaluate(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__)))) {
    throw new Error('openInPanel: abra o painel antes (o shoot.mjs já abre a tela do print)');
  }
  await page.evaluate((to) => document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$router.push(to), target);
  await page.waitForLoadState('networkidle').catch(() => {});
}

/** Tira as molduras de um print anterior na mesma página */
export async function clearHighlights(page) {
  await page.evaluate(() => document.querySelectorAll('[data-print-highlight]').forEach((node) => node.remove()));
}

/**
 * A área do print: o retângulo que contém todos os elementos, com folga. Use em `clip` quando o
 * print deve mostrar só um pedaço da tela (o formulário, o modal, o menu aberto).
 */
export async function areaOf(page, locators, padding = 16) {
  const boxes = [];
  for (const locator of locators) {
    const target = typeof locator === 'string' ? page.locator(locator).first() : locator;
    const box = await target.boundingBox();
    if (box) boxes.push(box);
  }
  if (!boxes.length) throw new Error('areaOf: nenhum elemento visível');
  const viewport = page.viewportSize();
  const x = Math.max(0, Math.min(...boxes.map((box) => box.x)) - padding);
  const y = Math.max(0, Math.min(...boxes.map((box) => box.y)) - padding);
  const right = Math.min(viewport.width, Math.max(...boxes.map((box) => box.x + box.width)) + padding);
  const bottom = Math.min(viewport.height, Math.max(...boxes.map((box) => box.y + box.height)) + padding);
  return { x, y, width: right - x, height: bottom - y };
}

/** O texto conforme o idioma do print: t(locale, 'Salvar', 'Guardar') */
export const t = (locale, pt, es) => (locale === 'es' ? es : pt);
