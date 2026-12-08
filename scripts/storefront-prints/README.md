# Prints da loja virtual

Gera as imagens de como cada recurso de conversão da Mizui aparece para quem compra (cupons, descontos, frete, brindes, compre junto, avaliações, avise-me, captura de leads, guia de medidas, provador virtual, cashback e personal shopper), em português e em espanhol. Uma loja Nuvemshop fictícia (Loja Florescer) roda localmente com os bundles de verdade de cada feature, e as chamadas à API são respondidas no próprio navegador: nada chega a uma API ou banco real, e nenhum dado de cliente real aparece nos prints.

## Como rodar

O repositório `scripts` (os widgets da loja) precisa estar ao lado deste, em `../scripts`, com as dependências instaladas. Ele é só leitura: o build lê app, feature e plataforma do ambiente e grava os bundles em `.prints/storefront-dist`, fora dele.

```bash
npm run prints:loja                                  # todos, em pt e es (compila os bundles que faltarem)
npm run prints:loja -- --only '^cupons'              # só os ids que casam com a regex
npm run prints:loja -- --only '^frete' --locale pt   # um idioma
npm run prints:loja -- --only '^frete' --debug       # mostra o console da página e o que foi bloqueado
npm run prints:loja -- --build                       # recompila todos os bundles antes
npm run prints:loja -- --build coupon,shipping       # recompila só esses
```

Variáveis: `SCRIPTS_REPO` (padrão `../scripts`) e `PRINTS_BROWSER` (canal do navegador instalado: `msedge`, o padrão, ou `chrome`).

Um print que falha deixa a tela em `.prints/erro-<idioma>-<id>.png`.

## Onde fica cada coisa

| Caminho | O que é |
| --- | --- |
| `shoot.mjs` | Compila os bundles, sobe a loja, abre o navegador, simula a API, confere e fotografa |
| `helpers.mjs` | `highlight`, `areaOf` e `t` (os mesmos de `cashing-prints`), `productUrl`, `categoryUrl`, `openMiniCart`, `settle` |
| `store/catalog.mjs` | Os produtos da loja (os de `cashing-prints/mock/data.mjs`), com nome em espanhol, tamanhos e estoque |
| `store/cart.mjs` | O carrinho, guardado num cookie, no formato da Nuvemshop (`LS.cart`, `/comprar/`, `/cart/update/`) |
| `store/pages.mjs` | As páginas do tema: início, categoria, produto, carrinho e mini-carrinho |
| `store/theme/` | CSS e comportamento do tema (comprar, trocar tamanho, mini-carrinho) e o loader dos módulos |
| `store/server.mjs` | O servidor local da loja (só em 127.0.0.1) |
| `mock/index.mjs` | Responde `api.cashing.com.br` no navegador; guarda a telemetria dos widgets para avisar de erro |
| `mock/assets.mjs` | As ilustrações do CDN da Mizui, desenhadas aqui |
| `mock/<feature>.mjs` | As respostas da API de cada feature |
| `shots/<feature>.mjs` | Os prints de cada feature |
| `MANIFEST.md` | Cada imagem com caminho, `alt` em pt e es, legenda e os textos que aparecem nela |

## A loja fictícia

- Português: `LS.langCode` `pt_BR`, preços em real. Espanhol: `es_AR`, preços em peso argentino com os mesmos valores.
- A Camisa de Seda Azul está esgotada, e o Vestido Midi Floral não tem o tamanho G (para o avise-me).
- O carrinho de um print vem de `cart`: `[{ product: 5001, size: 'M', quantity: 1, properties }]`. Comprar no tema (`LS.addToCartEnhanced`) muda o mesmo carrinho.
- A configuração de cada módulo, que na loja de verdade vem do painel (`GET /store`), vem de `modules`: `{ coupon: { coupon_list_position: 'right' } }`. É assim que se mostra o efeito do Personalizar.

## Um print

```js
{
  id: 'cupons-lista-de-cupons',               // começa pelo nome da página
  page: 'cupons',                              // pasta da página em content/images/conversao
  out: 'lista-de-cupons',                      // nome do arquivo, sem extensão
  url: ({ locale }) => productUrl(5001, locale),
  modules: { coupon: {} },
  cart: [{ product: 5001, size: 'M' }],
  api: { 'POST /api/v2/coupons/list': ({ locale }) => [] },   // troca uma rota só neste print
  prepare: async (page, { locale }) => { /* cliques do comprador */ },
  clip: (page) => areaOf(page, ['[role="dialog"]']),
  viewport: 'mobile',                          // opcional: 390x844
}
```

A imagem sai em `content/images/conversao/<page>/loja/<out>.png` e, em espanhol, em `content/images/es/conversao/<page>/loja/<out>.png`.

## Regras

- **Dados só fictícios.** Produtos, clientes e datas de `cashing-prints/mock/data.mjs` (`PRODUCTS`, `CUSTOMERS`, `NOW`, `productImage`). E-mails no domínio `exemplo.com`. A data dos prints é fixa (`NOW`), então prazos e contagens regressivas saem iguais a cada execução.
- **Nada sai para a internet.** Só a loja local, a API simulada e as ilustrações do CDN desenhadas aqui; o resto é bloqueado.
- **Formato da API.** Monte cada resposta pelo tipo que a feature espera (`features/<feature>/core/types.ts`) e pelo controller do backend (`cashing/app/Http/Controllers/Api`).
- **O produto se chama Mizui.** Nenhum texto, `alt` ou legenda fala em Cashing; `api.cashing.com.br` é só o endereço interno.
- **Print que um leigo entende.** Um print por passo do comprador, recortado no que importa, com `highlight` (moldura roxa e número do passo) no que ele clica. Estados de erro ou vazio só quando a imagem explica exatamente esse estado.
- **Conferência automática.** O print falha se aparecer `undefined`, `NaN`, `TypeError` ou "Não foi possível" na tela, ou se alguma imagem não carregar. Mesmo assim, abra cada imagem antes de usar.
