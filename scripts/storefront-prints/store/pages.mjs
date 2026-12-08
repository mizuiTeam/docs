// As páginas da Loja Florescer: um tema enxuto no formato da Nuvemshop. Os atributos `data-store`,
// as classes `js-*` e o `window.LS` são os que os temas oficiais publicam, porque é por eles que o
// adapter da Nuvemshop (packages/integrations/nuvemshop) encontra onde montar cada widget.
import { CURRENCY, STORE, catalog, formatPrice, productBySlug, productPath } from './catalog.mjs';
import { cartSubtotal, detailedLines, lsCart } from './cart.mjs';

const TEXT = {
  pt: {
    htmlLang: 'pt-BR',
    topbar: 'Troca grátis em até 30 dias · Parcele em até 6x sem juros',
    nav: ['Novidades', 'Vestidos', 'Blusas', 'Calças', 'Acessórios'],
    search: 'Buscar',
    account: 'Minha conta',
    hello: 'Olá',
    cart: 'Carrinho',
    heroKicker: 'Coleção Primavera',
    heroTitle: 'Leveza para os dias de sol',
    heroText: 'Peças em linho, seda e algodão, feitas para durar.',
    heroCta: 'Ver novidades',
    featured: 'Mais vendidos',
    categoryPath: '/novidades/',
    category: 'Novidades',
    categoryCount: (n) => `${n} produtos`,
    home: 'Início',
    buy: 'Comprar',
    soldOut: 'Esgotado',
    noStock: 'Sem estoque',
    installments: (value) => `6x de ${value} sem juros`,
    pix: (value) => `${value} no Pix`,
    size: 'Tamanho',
    quantity: 'Quantidade',
    shipping: 'Calcular frete',
    zipPlaceholder: 'Seu CEP',
    calculate: 'Calcular',
    description: 'Descrição',
    related: 'Você também pode gostar',
    cartTitle: 'Carrinho de compras',
    cartEmpty: 'Seu carrinho está vazio',
    cartEmptyCta: 'Continuar comprando',
    product: 'Produto',
    price: 'Preço',
    subtotal: 'Subtotal',
    total: 'Total',
    checkout: 'Iniciar compra',
    viewCart: 'Ver carrinho',
    continue: 'Continuar comprando',
    remove: 'Remover',
    shippingCart: 'Frete',
    shippingCartHint: 'Calcule o frete com o seu CEP',
    footerAbout: 'Moda feminina feita com calma, em pequenas coleções.',
    footerHelp: 'Ajuda',
    footerLinks: ['Trocas e devoluções', 'Prazos de entrega', 'Fale conosco'],
    footerPay: 'Formas de pagamento',
    copyright: 'Loja Florescer · CNPJ 00.000.000/0001-00',
  },
  es: {
    htmlLang: 'es',
    topbar: 'Cambios gratis hasta 30 días · Hasta 6 cuotas sin interés',
    nav: ['Novedades', 'Vestidos', 'Blusas', 'Pantalones', 'Accesorios'],
    search: 'Buscar',
    account: 'Mi cuenta',
    hello: 'Hola',
    cart: 'Carrito',
    heroKicker: 'Colección Primavera',
    heroTitle: 'Liviandad para los días de sol',
    heroText: 'Prendas de lino, seda y algodón, hechas para durar.',
    heroCta: 'Ver novedades',
    featured: 'Más vendidos',
    categoryPath: '/novedades/',
    category: 'Novedades',
    categoryCount: (n) => `${n} productos`,
    home: 'Inicio',
    buy: 'Comprar',
    soldOut: 'Agotado',
    noStock: 'Sin stock',
    installments: (value) => `6 cuotas de ${value} sin interés`,
    pix: (value) => `${value} con transferencia`,
    size: 'Talle',
    quantity: 'Cantidad',
    shipping: 'Calcular envío',
    zipPlaceholder: 'Tu código postal',
    calculate: 'Calcular',
    description: 'Descripción',
    related: 'También te puede gustar',
    cartTitle: 'Carrito de compras',
    cartEmpty: 'Tu carrito está vacío',
    cartEmptyCta: 'Seguir comprando',
    product: 'Producto',
    price: 'Precio',
    subtotal: 'Subtotal',
    total: 'Total',
    checkout: 'Iniciar compra',
    viewCart: 'Ver carrito',
    continue: 'Seguir comprando',
    remove: 'Eliminar',
    shippingCart: 'Envío',
    shippingCartHint: 'Calculá el envío con tu código postal',
    footerAbout: 'Moda femenina hecha con calma, en colecciones pequeñas.',
    footerHelp: 'Ayuda',
    footerLinks: ['Cambios y devoluciones', 'Plazos de entrega', 'Contacto'],
    footerPay: 'Medios de pago',
    copyright: 'Loja Florescer · CUIT 00-00000000-0',
  },
};

const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const json = (value) => escape(JSON.stringify(value));

const ICONS = {
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  truck: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/></svg>',
};

function card(product, lang) {
  const t = TEXT[lang];
  const href = productPath(product, lang);
  return `
  <div class="js-item-product item-product${product.soldOut ? ' is-soldout' : ''}" data-product-id="${product.id}" data-component="product-list-item" data-variants="${json(product.variants)}">
    <div class="item-image js-item-image-container" data-store="product-item-image-${product.id}">
      <a href="${href}"><img src="${product.image}" alt="${escape(product.name)}"></a>
      ${product.soldOut ? `<span class="label-soldout">${t.soldOut}</span>` : product.compareAt ? `<span class="label-offer">-${Math.round((1 - product.price / product.compareAt) * 100)}%</span>` : ''}
    </div>
    <div class="item-description">
      <a href="${href}" class="item-link"><div class="item-name js-item-name" data-store="product-item-name-${product.id}">${escape(product.name)}</div></a>
      <div class="item-price-container" data-store="product-item-price-${product.id}">
        ${product.compareAt ? `<span class="price-compare js-compare-price-display">${formatPrice(product.compareAt, lang)}</span>` : ''}
        <span class="item-price js-price-display">${formatPrice(product.price, lang)}</span>
      </div>
      <div class="item-installments js-max-installments-container">${t.installments(formatPrice(product.price / 6, lang))}</div>
    </div>
    <div class="item-actions">
      <button type="button" class="btn-card js-addtocart" data-component="product-list-item.add-to-cart" ${product.soldOut ? 'disabled' : `data-add="${product.id}"`}>${product.soldOut ? t.soldOut : t.buy}</button>
    </div>
  </div>`;
}

function cartLinesHtml(lines, lang) {
  return detailedLines(lines, lang)
    .map(
      (line) => `
      <div class="cart-item js-cart-item" data-item-id="${line.line}" data-store="cart-item-${line.product.id}" data-component="cart.line-item">
        <a class="cart-item-image" href="${productPath(line.product, lang)}?variant=${line.variant.id}"><img src="${line.product.image}" alt="${escape(line.product.name)}"></a>
        <div class="cart-item-info">
          <a class="cart-item-name" href="${productPath(line.product, lang)}?variant=${line.variant.id}">${escape(line.product.name)}</a>
          <div class="cart-item-variant">${TEXT[lang].size}: ${escape(line.variant.option0)}</div>
          <div class="cart-item-qty">
            <button type="button" class="qty-btn" data-qty="${line.line}" data-delta="-1">−</button>
            <input type="number" name="quantity[${line.line}]" value="${line.quantity}" data-component="quantity.value" readonly>
            <button type="button" class="qty-btn" data-qty="${line.line}" data-delta="1">+</button>
          </div>
        </div>
        <div class="cart-item-prices">
          <span class="js-cart-item-subtotal" data-component="subtotal.value">${formatPrice(line.subtotal, lang)}</span>
          <button type="button" class="cart-item-remove" data-remove="${line.line}">${TEXT[lang].remove}</button>
        </div>
      </div>`,
    )
    .join('');
}

/** O conteúdo do formulário do carrinho, no mini-carrinho (`drawer`) ou na página do carrinho (`page`) */
export function cartFormInner(lines, lang, view) {
  const t = TEXT[lang];
  const subtotal = cartSubtotal(lines, lang);
  const cents = Math.round(subtotal * 100);
  if (!lines.length) {
    return `<div class="cart-empty">${ICONS.bag}<p>${t.cartEmpty}</p><a class="btn-outline" href="/">${t.cartEmptyCta}</a></div>`;
  }
  const subtotalRow = `<div class="cart-row" data-store="cart-subtotal"><span>${t.subtotal}</span><span class="subtotal-price js-cart-subtotal js-ajax-cart-total" data-priceraw="${cents}">${formatPrice(subtotal, lang)}</span></div>`;
  const totalRow = `<div class="cart-row cart-row-total" data-store="cart-total"><span>${t.total}</span><span class="total-price js-cart-total" data-priceraw="${cents}">${formatPrice(subtotal, lang)}</span></div>`;
  if (view === 'drawer') {
    return `
      <div class="js-ajax-cart-list cart-list">${cartLinesHtml(lines, lang)}</div>
      <div class="cart-footer">
        ${subtotalRow}
        ${totalRow}
        <a class="btn-buy" href="/checkout/">${t.checkout}</a>
        <a class="link-under" href="/comprar/">${t.viewCart}</a>
      </div>`;
  }
  return `
    <div class="cart-page-list">
      <div class="cart-list-head"><span class="cart-img-col-title">${t.product}</span><span class="cart-qty-col-title">${t.price}</span></div>
      ${cartLinesHtml(lines, lang)}
    </div>
    <aside class="cart-totals-container">
      ${subtotalRow}
      <div class="js-fulfillment-info cart-shipping">
        <div class="cart-shipping-title">${ICONS.truck}<span>${t.shippingCart}</span></div>
        <p>${t.shippingCartHint}</p>
        <div class="zip-row"><input type="text" placeholder="${t.zipPlaceholder}" value="01310-100"><button type="button" class="btn-outline">${t.calculate}</button></div>
      </div>
      ${totalRow}
      <a class="btn-buy" href="/checkout/">${t.checkout}</a>
      <a class="link-under" href="/">${t.continue}</a>
    </aside>`;
}

function header(lang, lines, customer) {
  const t = TEXT[lang];
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  return `
  <header class="js-head-main head-main" data-store="head-desktop">
    <div class="topbar js-topbar">${t.topbar}</div>
    <div class="container head-row">
      <nav class="head-nav">${t.nav.map((item, index) => `<a href="${index === 0 ? t.categoryPath : '#'}">${item}</a>`).join('')}</nav>
      <a class="logo" href="/">Florescer</a>
      <div class="head-icons">
        <a href="#" aria-label="${t.search}">${ICONS.search}</a>
        <a href="#" class="head-account" aria-label="${t.account}">${ICONS.user}${customer ? `<span>${t.hello}, ${escape(customer.name)}</span>` : ''}</a>
        <div id="ajax-cart"><a href="/comprar/" class="js-toggle-cart" aria-label="${t.cart}">${ICONS.bag}<span class="cart-count js-cart-widget-amount${count ? '' : ' is-empty'}">${count}</span></a></div>
      </div>
    </div>
  </header>`;
}

function drawer(lang, lines) {
  const t = TEXT[lang];
  return `
  <div id="modal-cart" class="cart-drawer js-modal" aria-hidden="true">
    <div class="drawer-backdrop" data-close-cart></div>
    <div class="drawer-panel">
      <div class="drawer-head"><span>${t.cartTitle}</span><button type="button" data-close-cart aria-label="Fechar">${ICONS.close}</button></div>
      <form class="js-ajax-cart-panel drawer-form" data-store="cart-form" action="/comprar/" method="post">${cartFormInner(lines, lang, 'drawer')}</form>
    </div>
  </div>`;
}

function footer(lang) {
  const t = TEXT[lang];
  return `
  <footer class="footer-main js-footer" data-store="footer">
    <div class="container footer-grid">
      <div><div class="logo logo-footer">Florescer</div><p>${t.footerAbout}</p></div>
      <div><h4>${t.footerHelp}</h4>${t.footerLinks.map((link) => `<a href="#">${link}</a>`).join('')}</div>
      <div><h4>${t.footerPay}</h4><div class="pay-badges"><span>Pix</span><span>Visa</span><span>Master</span><span>Boleto</span></div></div>
    </div>
    <div class="container copyright">${t.copyright} · ${STORE.domain}</div>
  </footer>`;
}

function layout({ lang, template, title, body, lines, customer, product }) {
  const t = TEXT[lang];
  const ls = {
    template,
    // Como a Nuvemshop publica: idioma com a região (`pt_BR`, `es_AR`)
    langCode: lang === 'es' ? 'es_AR' : 'pt_BR',
    lang: lang === 'es' ? 'es_AR' : 'pt_BR',
    country: lang === 'es' ? 'AR' : 'BR',
    theme: { code: 'amazonas', name: 'Amazonas', custom: false },
    store: { id: STORE.id, name: STORE.name, url: `https://${STORE.domain}`, custom_url: STORE.domain },
    currency: { code: CURRENCY[lang].code, display_short: CURRENCY[lang].display_short, display_long: CURRENCY[lang].display_long, cents_separator: ',', thousands_separator: '.' },
    customer: customer ? customer.id : null,
    cart: lsCart(lines, lang),
    ...(product && { product: { id: String(product.id), name: product.name }, variants: product.variants }),
  };
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | ${STORE.name}</title>
<link rel="stylesheet" href="/_theme/store.css">
<script>window.LS = ${JSON.stringify(ls)};</script>
<script src="/_theme/store.js"></script>
</head>
<body class="template-${template}">
${header(lang, lines, customer)}
<main>${body}</main>
${footer(lang)}
${template === 'cart' ? '' : drawer(lang, lines)}
<script src="/_theme/modules.js?store=${STORE.id}"></script>
</body>
</html>`;
}

export function homePage({ lang, lines, customer }) {
  const t = TEXT[lang];
  const products = catalog(lang);
  const body = `
  <section class="hero" data-store="home-slider">
    <div class="container hero-inner">
      <span class="hero-kicker">${t.heroKicker}</span>
      <h1>${t.heroTitle}</h1>
      <p>${t.heroText}</p>
      <a class="btn-buy hero-cta" href="${t.categoryPath}">${t.heroCta}</a>
    </div>
  </section>
  <section class="container section" data-store="home-products-featured">
    <h2 class="section-title">${t.featured}</h2>
    <div class="product-grid">${products.slice(0, 8).map((product) => card(product, lang)).join('')}</div>
  </section>`;
  return layout({ lang, template: 'home', title: t.home, body, lines, customer });
}

export function categoryPage({ lang, lines, customer }) {
  const t = TEXT[lang];
  const products = catalog(lang);
  const body = `
  <section class="container section">
    <div class="breadcrumb"><a href="/">${t.home}</a> / <span>${t.category}</span></div>
    <div class="category-head"><h1 class="section-title" data-store="page-title">${t.category}</h1><span>${t.categoryCount(products.length)}</span></div>
    <div class="product-grid" data-store="category-grid">${products.map((product) => card(product, lang)).join('')}</div>
  </section>`;
  return layout({ lang, template: 'category', title: t.category, body, lines, customer });
}

export function productPage({ lang, slug, lines, customer }) {
  const t = TEXT[lang];
  const product = productBySlug(slug, lang);
  if (!product) return null;
  const selected = product.variants.find((variant) => variant.available) ?? product.variants[0];
  const related = catalog(lang).filter((item) => item.id !== product.id && !item.soldOut).slice(0, 4);
  const body = `
  <div id="single-product" class="js-has-new-shipping" data-store="product-detail" data-variants="${json(product.variants)}">
    <div class="container pdp">
      <div class="pdp-gallery">
        <div class="pdp-thumbs">${[0, 1, 2].map((index) => `<img class="${index ? '' : 'is-active'}" src="${product.image}" alt="">`).join('')}</div>
        <div class="pdp-image" data-store="product-image-${product.id}">
          <div class="js-swiper-product swiper-container">
            <div class="swiper-slide js-product-slide" data-image-position="0"><img src="${product.image}" alt="${escape(product.name)}"></div>
          </div>
        </div>
      </div>
      <div class="pdp-info" data-store="product-info-${product.id}">
        <div class="breadcrumb"><a href="/">${t.home}</a> / <a href="${t.categoryPath}">${t.category}</a></div>
        <h1 class="js-product-name" data-store="product-name-${product.id}">${escape(product.name)}</h1>
        <div class="pdp-price" data-store="product-price-${product.id}">
          <div class="pdp-price-row">
            <span class="js-compare-price-display price-compare" ${product.compareAt ? '' : 'style="display:none"'}>${product.compareAt ? formatPrice(product.compareAt, lang) : ''}</span>
            <span class="js-price-display price-main" data-product-price="${Math.round(product.price * 100)}">${formatPrice(product.price, lang)}</span>
          </div>
          <div class="pdp-installments">${t.installments(`<span class="js-installment-price">${formatPrice(product.price / 6, lang)}</span>`)}</div>
          <div class="pdp-pix">${t.pix(`<strong class="js-price-with-discount">${formatPrice(product.price * 0.95, lang)}</strong>`)}</div>
        </div>
        <form id="product_form" class="js-product-form" method="post" action="/comprar/">
          <input type="hidden" name="add_to_cart" value="${product.id}">
          <div class="js-product-variants">
            <div class="variant-group">
              <label for="variation_1" class="variant-label">${t.size}: <strong class="js-variant-name">${escape(selected.option0)}</strong></label>
              <div class="variant-options">
                ${product.variants
                  .map(
                    (variant) =>
                      `<button type="button" class="variant-option${variant.id === selected.id ? ' is-selected' : ''}${variant.available ? '' : ' is-unavailable'}" data-option="${escape(variant.option0)}">${escape(variant.option0)}</button>`,
                  )
                  .join('')}
              </div>
              <select id="variation_1" name="variation[0]" class="js-variation-option" hidden>
                ${product.variants.map((variant) => `<option value="${escape(variant.option0)}"${variant.id === selected.id ? ' selected' : ''}>${escape(variant.option0)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="qty-picker"><button type="button" data-step="-1">−</button><input type="number" name="quantity" value="1" min="1" data-component="quantity.value"><button type="button" data-step="1">+</button></div>
            <input type="submit" class="btn-buy js-addtocart js-prod-submit-form${product.soldOut ? ' nostock' : ''}" data-store="product-buy-button" data-component="product.add-to-cart" data-buy-text="${t.buy}" data-nostock-text="${t.noStock}" value="${product.soldOut ? t.noStock : t.buy}"${product.soldOut ? ' disabled' : ''}>
          </div>
        </form>
        <div id="product-shipping-container" class="pdp-shipping" data-shipping-url="/envio/">
          <div class="cart-shipping-title">${ICONS.truck}<span>${t.shipping}</span></div>
          <div class="zip-row"><input type="text" placeholder="${t.zipPlaceholder}"><button type="button" class="btn-outline">${t.calculate}</button></div>
        </div>
        <div class="pdp-description" data-store="product-description-${product.id}">
          <h3>${t.description}</h3>
          <p>${escape(product.description)}</p>
        </div>
      </div>
    </div>
  </div>
  <section class="container section js-related-products">
    <h2 class="section-title">${t.related}</h2>
    <div class="product-grid">${related.map((item) => card(item, lang)).join('')}</div>
  </section>`;
  return layout({ lang, template: 'product', title: product.name, body, lines, customer, product });
}

export function cartPage({ lang, lines, customer }) {
  const t = TEXT[lang];
  const body = `
  <section class="container section" id="shoppingCartPage" data-minimum="0">
    <h1 class="section-title">${t.cartTitle}</h1>
    <form class="cart-page-form" data-store="cart-form" action="/comprar/" method="post">${cartFormInner(lines, lang, 'page')}</form>
  </section>`;
  return layout({ lang, template: 'cart', title: t.cartTitle, body, lines, customer });
}

