// O papel do loader da Mizui na loja: publica a configuração dos módulos (`window.CA_OPTS`, que na
// loja de verdade vem do `GET /store`) e injeta o bundle de cada um. Aqui a configuração vem do
// print (`window.__PRINT_MODULES__`) e os bundles saem do build local.
(function () {
  var store = new URL(document.currentScript.src).searchParams.get('store');
  var modules = window.__PRINT_MODULES__ || {};
  window.CA_URL = 'https://api.cashing.com.br';
  window.CA_OPTS = modules;
  Object.keys(modules).forEach(function (name) {
    var script = document.createElement('script');
    script.src = '/_bundles/' + name + '.js?store=' + store;
    script.async = true;
    document.head.appendChild(script);
  });
})();
