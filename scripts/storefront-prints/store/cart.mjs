// Carrinho da loja fictícia. Vive num cookie (`flr_cart`), então cada print começa com o carrinho
// que pedir, e o servidor não guarda estado. As linhas seguem o formato da Nuvemshop: o id da
// linha, o produto, a variante, a quantidade e as `properties` (é por elas que o brinde se distingue).
import { productById } from './catalog.mjs';

export const CART_COOKIE = 'flr_cart';
export const CART_ID = 424242;

/** Lê o carrinho do cookie */
export function readCart(cookieHeader = '') {
  const raw = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CART_COOKIE}=`));
  if (!raw) return [];
  try {
    const lines = JSON.parse(decodeURIComponent(raw.slice(CART_COOKIE.length + 1)));
    return Array.isArray(lines) ? lines : [];
  } catch {
    return [];
  }
}

export const cartCookie = (lines) => `${CART_COOKIE}=${encodeURIComponent(JSON.stringify(lines))}; Path=/; SameSite=Lax`;

/**
 * Monta as linhas a partir do que o print pede: `[{ product: 5001, quantity: 1, size: 'M', properties }]`.
 * O tamanho é o de português (P, M, G); sem ele, a primeira variante disponível.
 */
export function buildLines(items = []) {
  return items.map((item, index) => {
    const product = productById(item.product, 'pt');
    if (!product) throw new Error(`Produto ${item.product} não existe no catálogo`);
    const variant = product.variants.find((option) => option.option0 === item.size) ?? product.variants.find((option) => option.available) ?? product.variants[0];
    return {
      line: item.line ?? 880001 + index,
      product: product.id,
      variant: variant.id,
      quantity: item.quantity ?? 1,
      properties: item.properties ?? {},
      ...(item.price != null && { price: item.price }),
    };
  });
}

/** Acrescenta ao carrinho como o `/comprar/` da Nuvemshop: mesma variante e mesmas properties somam */
export function addLine(lines, { product, variant, quantity, properties }) {
  const same = lines.find(
    (line) => line.variant === variant && JSON.stringify(line.properties ?? {}) === JSON.stringify(properties ?? {}),
  );
  if (same) {
    same.quantity += quantity;
    return lines;
  }
  const next = Math.max(880000, ...lines.map((line) => line.line)) + 1;
  lines.push({ line: next, product, variant, quantity, properties: properties ?? {} });
  return lines;
}

/** As linhas com produto, variante e preço resolvidos no idioma da loja */
export function detailedLines(lines, lang) {
  return lines
    .map((line) => {
      const product = productById(line.product, lang);
      if (!product) return null;
      const variant = product.variants.find((option) => option.id === line.variant) ?? product.variants[0];
      const unit = line.price ?? product.price;
      return { ...line, product, variant, unit, subtotal: Math.round(unit * line.quantity * 100) / 100 };
    })
    .filter(Boolean);
}

export const cartSubtotal = (lines, lang) =>
  Math.round(detailedLines(lines, lang).reduce((sum, line) => sum + line.subtotal, 0) * 100) / 100;

/** `LS.cart` como o tema publica (formato atual: `item_id` é a linha, `id` a variante, valores em centavos) */
export function lsCart(lines, lang) {
  const detailed = detailedLines(lines, lang);
  const subtotal = Math.round(cartSubtotal(lines, lang) * 100);
  return {
    id: detailed.length ? CART_ID : null,
    subtotal,
    total: subtotal,
    items: detailed.map((line) => ({
      id: line.variant.id,
      item_id: line.line,
      product_id: line.product.id,
      variant_id: line.variant.id,
      name: `${line.product.name} (${line.variant.option0})`,
      quantity: line.quantity,
      unit_price: Math.round(line.unit * 100),
      properties: Object.entries(line.properties ?? {}).map(([name, value]) => ({ name, value })),
    })),
  };
}

/** Resposta do `/comprar/` e do `/cart/update/`: `cart.products` com o preço unitário em reais */
export function cartResponse(lines, lang) {
  const detailed = detailedLines(lines, lang);
  return {
    success: true,
    cart: {
      id: CART_ID,
      subtotal: cartSubtotal(lines, lang).toFixed(2),
      products: detailed.map((line) => ({
        id: line.line,
        product_id: line.product.id,
        variant_id: line.variant.id,
        name: line.product.name,
        quantity: line.quantity,
        price: line.unit.toFixed(2),
        properties: line.properties ?? {},
      })),
    },
  };
}
