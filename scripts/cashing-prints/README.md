# Prints do painel do Cashing

Gera as imagens das telas do Cashing usadas na central de ajuda, em português e em espanhol, com uma loja fictícia (Loja Florescer). O painel roda localmente e as chamadas à API são respondidas no próprio navegador: nada chega a uma API ou banco real, e nenhum dado de cliente real aparece nos prints.

## Como rodar

1. No repositório do painel (`cashingfront`), suba o servidor de desenvolvimento:

   ```bash
   npx nuxt dev --port 3100 --host 127.0.0.1
   ```

2. Aqui, gere os prints:

   ```bash
   npm run prints:cashing                              # todos, em pt e es
   npm run prints:cashing -- --only '^cupons'          # só os ids que casam com a regex
   npm run prints:cashing -- --only '^cupons' --locale pt
   npm run prints:cashing -- --explore /coupons        # abre a tela, salva em .prints/ e lista as rotas sem simulação
   ```

   No Git Bash, prefixe com `MSYS_NO_PATHCONV=1` para o `/caminho` do `--explore` não virar caminho do Windows.

Variáveis: `CASHING_FRONT_URL` (padrão `http://127.0.0.1:3100`) e `PRINTS_BROWSER` (canal do navegador instalado: `msedge`, o padrão, ou `chrome`).

## Onde fica cada coisa

| Caminho | O que é |
| --- | --- |
| `shoot.mjs` | Abre o navegador, simula a sessão e a API, fotografa e comprime os PNGs |
| `helpers.mjs` | `highlight` (moldura roxa no que clicar, com número opcional), `areaOf` (recorte de uma área), `openInPanel` (trocar de tela por dentro do painel), `t` (texto por idioma) |
| `mock/data.mjs` | A loja fictícia: dona, produtos, clientes e a data fixa dos prints (`NOW`) |
| `mock/product-art.mjs` | As fotos dos produtos, desenhadas em SVG (vestido, blusa, sandália, bolsa...) |
| `mock/session.mjs` | O `/user/me`: dona da conta, plano Escala completo |
| `mock/router.mjs` | Responde `/apiBase/*`; `paginate(items, query)` monta listas paginadas |
| `mock/routes/<área>.mjs` | As respostas da API de cada área |
| `shots/<área>.mjs` | Os prints de cada área |

## Regras

- **Dados só fictícios.** Use `DEMO`, `PRODUCTS`, `CUSTOMERS` e as datas de `mock/data.mjs` (`isoDaysAgo`, `dateDaysAgo`). Nada de nome, e-mail, telefone, CPF ou loja reais. E-mails no domínio `exemplo.com` ou `lojaflorescer.com.br`.
- **Formato da API.** Monte cada resposta pelo tipo TypeScript que o painel espera (`cashingfront/app/types`, `layers/<módulo>/app/types`, `shared/types`). O repositório do painel é só leitura.
- **Uma área, dois arquivos.** Cada área edita só `mock/routes/<área>.mjs` e `shots/<área>.mjs`. A primeira rota que casa responde, na ordem de `mock/routes/index.mjs`. Endpoints usados por várias áreas têm dono:
  - produtos, categorias e cupons: `conversao-ofertas`;
  - clientes, campos personalizados e segmentações: `clientes-metricas`;
  - modelos de mensagem: `pos-venda-campanhas`;
  - canais (números de WhatsApp, Instagram, e-mail): `conversas`.
- **Ids com o prefixo da área.** O id de cada print começa pelo nome da área (`cupons-…`), para o `--only` achar.
- **Caminho da imagem.** `out` é o caminho dentro de `content/images` sem extensão, na pasta da página que usa a imagem: `cashing/recursos/vendas/cupons/criar-cupom`. O espanhol sai em `content/images/es/<mesmo caminho>`.
- **Print que um leigo entende.** Um print por passo importante. Recorte a parte da tela que importa (`clip`) e destaque com `highlight` o botão ou o campo do passo. Um print de tela inteira só para mostrar onde a pessoa está.
- **Abrir a tela pelo painel.** O `shoot.mjs` entra pelo início e navega por dentro do painel até `path`: carregar o endereço direto deixa os gráficos em branco ("Element not found" do ApexCharts). Dentro de `prepare`, troque de tela com `openInPanel(page, caminho)`, nunca com `page.goto`. `direct: true` carrega o endereço direto (só para o login).
- **Ajuste de um print só.** Para mudar a resposta simulada num único print (ex.: ninguém no meio de um fluxo, para não aparecer o aviso), use `mock: [[verbo, /padrão/, (resposta) => novaResposta]]` no print. Nunca use `route.fetch()`: ele passa pelo proxy do painel e chega à API de verdade.
- **Trava de qualidade.** O print não é salvo (o script mostra `ERRO ... print com problema`) se a tela tiver texto de erro (TypeError, undefined, NaN, "Não foi possível carregar"...), imagem quebrada, carregamento pela metade ou gráfico que não desenhou. Complete a simulação até passar.
- **Tudo preenchido e amigável.** Gráficos com dados, nenhum bloco vazio, nenhum aviso de erro e nenhum aviso amarelo ou alerta, a não ser que a seção explique exatamente aquele aviso.
- **Confira cada imagem** antes de usar: sem carregamento pela metade, sem aviso de erro, com dados que parecem de uma loja de verdade.
