// Ajudas dos prints da loja. A moldura (`highlight`), o recorte (`areaOf`) e o texto por idioma (`t`)
// são os mesmos dos prints do painel.
import { productById, productPath } from './store/catalog.mjs';

export { areaOf, clearHighlights, highlight, t } from '../cashing-prints/helpers.mjs';

/** Caminho da página de um produto no idioma do print: productUrl(5001, 'es') → /productos/vestido-midi-floral */
export const productUrl = (id, locale) => productPath(productById(id, locale), locale);

/** Caminho da categoria de novidades no idioma do print */
export const categoryUrl = (locale) => (locale === 'es' ? '/novedades/' : '/novidades/');

/** Espera a página e os widgets assentarem: rede parada, fontes carregadas, sem animação em curso */
export async function settle(page, wait = 600) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(wait);
}

/** Abre o mini-carrinho pelo ícone do cabeçalho, como o comprador faz */
export async function openMiniCart(page) {
  await page.locator('#ajax-cart a').click();
  await page.locator('#modal-cart.is-open').waitFor();
  await settle(page, 500);
}
