// O comportamento do tema: comprar (o `LS.addToCartEnhanced` que os temas da Nuvemshop expõem),
// trocar de variante, abrir o mini-carrinho e mudar quantidades. É o que as features chamam para
// adicionar ao carrinho e o que elas observam para recalcular.
(function () {
  var LS = window.LS;

  // Os temas expõem o jQuery da Nuvemshop; o adapter só precisa que ele embrulhe o formulário
  window.jQueryNuvem = function (element) {
    return { 0: element, length: 1, context: element };
  };

  function post(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8', 'x-requested-with': 'XMLHttpRequest' },
      body: body,
      credentials: 'include',
    }).then(function (response) {
      return response.json();
    });
  }

  /** Repinta o carrinho (mini-carrinho ou página do carrinho) e o contador do cabeçalho */
  function refreshCart(open) {
    var view = LS.template === 'cart' ? 'page' : 'drawer';
    return fetch('/_fragments/cart?view=' + view, { credentials: 'include' })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        LS.cart = data.cart;
        var form = document.querySelector('[data-store="cart-form"]');
        // Como os temas da Nuvemshop: o carrinho é repintado, e as features voltam a montar nele
        if (form) form.innerHTML = data.html;
        var count = document.querySelector('.js-cart-widget-amount');
        if (count) {
          count.textContent = data.count;
          count.classList.toggle('is-empty', !data.count);
        }
        if (open) openDrawer();
      });
  }

  LS.addToCartEnhanced = function (element, data, tracking1, tracking2, openCart, onSuccess, onError) {
    var form = element && (element[0] || element.context || element);
    var body = new URLSearchParams(new FormData(form));
    post('/comprar/', body).then(function (json) {
      if (!json.success) {
        if (onError) onError();
        // Como a Nuvemshop: o motivo vai para o console logo depois do callback de erro
        console.error('[AddToCart] error_code: ' + (json.error_code || 'unknown'));
        return;
      }
      if (onSuccess) onSuccess();
      document.dispatchEvent(new CustomEvent('productAddedToCart', { detail: json }));
      refreshCart(openCart !== false);
    });
  };

  LS.changeQuantity = function (lineId, quantity) {
    var body = new URLSearchParams();
    body.append('quantity[' + lineId + ']', String(quantity));
    return post('/cart/update/', body).then(function () {
      return refreshCart(false);
    });
  };

  LS.removeCartItems = function (ids) {
    var body = new URLSearchParams();
    ids.forEach(function (id) {
      body.append('quantity[' + id + ']', '0');
    });
    return post('/cart/update/', body).then(function () {
      return refreshCart(false);
    });
  };

  LS.onItemDeleteSuccess = function () {
    refreshCart(false);
  };

  function openDrawer() {
    var drawer = document.getElementById('modal-cart');
    if (drawer) drawer.classList.add('is-open');
  }

  function closeDrawer() {
    var drawer = document.getElementById('modal-cart');
    if (drawer) drawer.classList.remove('is-open');
  }

  window.FLR = { refreshCart: refreshCart, openDrawer: openDrawer, closeDrawer: closeDrawer };

  function selectVariant(option) {
    var product = document.getElementById('single-product');
    if (!product) return;
    var variants = JSON.parse(product.getAttribute('data-variants') || '[]');
    var variant = variants.find(function (item) {
      return item.option0 === option;
    });
    if (!variant) return;
    product.querySelectorAll('.variant-option').forEach(function (button) {
      button.classList.toggle('is-selected', button.getAttribute('data-option') === option);
    });
    var select = product.querySelector('.js-variation-option');
    select.value = option;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    product.querySelector('.js-variant-name').textContent = option;
    var buy = product.querySelector('.js-addtocart');
    buy.disabled = !variant.available;
    buy.classList.toggle('nostock', !variant.available);
    buy.value = variant.available ? buy.getAttribute('data-buy-text') : buy.getAttribute('data-nostock-text');
  }

  document.addEventListener('click', function (event) {
    var target = event.target.closest('button, a');
    if (!target) return;

    if (target.matches('#ajax-cart a') && LS.template !== 'cart') {
      event.preventDefault();
      openDrawer();
    } else if (target.hasAttribute('data-close-cart')) {
      closeDrawer();
    } else if (target.classList.contains('variant-option')) {
      selectVariant(target.getAttribute('data-option'));
    } else if (target.hasAttribute('data-step')) {
      var input = target.parentElement.querySelector('input');
      input.value = String(Math.max(1, Number(input.value) + Number(target.getAttribute('data-step'))));
    } else if (target.hasAttribute('data-qty')) {
      var line = target.getAttribute('data-qty');
      var current = document.querySelector('input[name="quantity[' + line + ']"]');
      LS.changeQuantity(line, Math.max(0, Number(current.value) + Number(target.getAttribute('data-delta'))));
    } else if (target.hasAttribute('data-remove')) {
      LS.removeCartItems([target.getAttribute('data-remove')]);
    } else if (target.hasAttribute('data-add')) {
      var form = document.createElement('form');
      form.innerHTML = '<input name="add_to_cart" value="' + target.getAttribute('data-add') + '"><input name="quantity" value="1">';
      LS.addToCartEnhanced(window.jQueryNuvem(form), null, null, null, true);
    }
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (form.id !== 'product_form') return;
    event.preventDefault();
    LS.addToCartEnhanced(window.jQueryNuvem(form), null, null, null, true);
  });
})();
