# Prints da loja: manifesto

Gerado por `npm run prints:loja` (veja `README.md`). Para cada página da central de ajuda, as imagens na ordem da história do comprador: caminho em português e em espanhol (para usar em `<img src>`), `alt` nos dois idiomas, uma legenda e os textos e números que aparecem na loja, para a página poder citá-los. No fim de cada página: o que não foi renderizado e os bugs do produto encontrados.

Todos os dados são fictícios (Loja Florescer). Loja em português: preços em real (R$). Loja em espanhol: preços em peso argentino ($), com os mesmos valores.

## Índice

- [cupons](#cupons): 16 imagens em pt e 16 em es
- [descontos](#descontos): 12 imagens em pt e 12 em es
- [frete](#frete): 15 imagens em pt e 15 em es
- [brindes](#brindes): 13 imagens em pt e 13 em es
- [compre-junto](#compre-junto): 11 imagens em pt e 11 em es
- [avaliacoes](#avaliacoes): 14 imagens em pt e 14 em es
- [avise-me](#avise-me): 6 imagens em pt e 6 em es
- [captura-de-leads](#captura-de-leads): 10 imagens em pt e 10 em es
- [guia-de-medidas](#guia-de-medidas): 9 imagens em pt e 9 em es
- [provador-virtual](#provador-virtual): 8 imagens em pt e 8 em es
- [cashback](#cashback): 17 imagens em pt e 17 em es
- [giftback](#giftback): 0 imagens em pt e 0 em es
- [cartao-presente](#cartao-presente): 0 imagens em pt e 0 em es

## cupons

Cupons da Loja Florescer usados nos prints (dados fictícios): BEMVINDO10 (10%, primeira compra, não acumulativo), FLORESCER30 (R$ 30,00, compra acima de R$ 299,00, 50 usos, vence em 3d 5h), FRETEGRATIS (frete grátis acima de R$ 199,00), GANHEBRINDE (brinde, uso único, acima de R$ 250,00), VESTIDOS15 (15% em categorias selecionadas, vence hoje à meia-noite). Histórico: PRIMAVERA20 (expirado) e BLACK50 (desativado). O widget não aplica o cupom: o comprador copia o código e cola no checkout.

1. **Botão flutuante**
   - pt: `/images/conversao/cupons/loja/botao-flutuante.png`
   - es: `/images/es/conversao/cupons/loja/botao-flutuante.png`
   - alt pt: Página de produto da loja com o botão flutuante de cupons no canto inferior esquerdo, destacado
   - alt es: Página de producto de la tienda con el botón flotante de cupones en la esquina inferior izquierda, resaltado
   - legenda: O comprador vê o botão redondo de cupons no canto da página e clica nele (passo 1).
   - textos: sem texto; ícone de cupom em círculo preto (cor primária padrão #000000) com bolinha na cor secundária (#ddd2c9).

2. **Lista de cupons**
   - pt: `/images/conversao/cupons/loja/lista-de-cupons.png`
   - es: `/images/es/conversao/cupons/loja/lista-de-cupons.png`
   - alt pt: Janela Cupons de Desconto com quatro cupons da loja, o cupom de R$ 30,00 destacado
   - alt es: Ventana Cupones de Descuento con cuatro cupones de la tienda, el cupón de $ 30.00 resaltado
   - legenda: A janela abre com os cupons disponíveis; o comprador escolhe um cupom (passo 2).
   - textos pt: "Cupons de Desconto", "Adicione cupom de desconto no carrinho"; cartões "10% de desconto na Primeira compra / Usando o código BEMVINDO10 / Cupom disponível", "R$ 30,00 de desconto / Compra acima de R$ 299,00 / Válido por mais 3 dias", "Frete grátis / Compra acima de R$ 199,00 / Cupom disponível", "Ganhe um brinde na única compra / Bolsa Tiracolo Palha de presente nas compra… / Cupom disponível".
   - textos es: "Cupones de Descuento", "Agrega un cupón de descuento al carrito"; "10% de descuento en la primera compra / Usando el código BEMVINDO10 / Cupón disponible", "$ 30.00 de descuento / Compra superior a $ 299.00 / Válido por 3 días más", "Envío gratis / Compra superior a $ 199.00", "Recibe un regalo en la única compra / Bolso Bandolera de Paja de regalo en compr…".

3. **Detalhe do cupom com valor mínimo, limite de usos e prazo**
   - pt: `/images/conversao/cupons/loja/detalhe-do-cupom-valor-minimo.png`
   - es: `/images/es/conversao/cupons/loja/detalhe-do-cupom-valor-minimo.png`
   - alt pt: Detalhe do cupom FLORESCER30 com 50 cupons restantes, prazo de 3 dias e 5 horas, regras e o botão Copiar cupom destacado
   - alt es: Detalle del cupón FLORESCER30 con 50 cupones restantes, plazo de 3 días y 5 horas, reglas y el botón Copiar cupón resaltado
   - legenda: No detalhe, o comprador vê o código, quantos cupons restam, quanto tempo falta e as regras, e clica em Copiar cupom (passo 3).
   - textos pt: selo "R$ 30,00 de desconto", "FLORESCER30", "R$ 30,00 de desconto", barra verde, "Restam 50 cupons disponíveis", "Acaba em 3d 5h", "Regras", "• Válido para compras acima de R$ 299,00", botão "Copiar cupom".
   - textos es: selo "$ 30,00 de descuento", "FLORESCER30", "$ 30.00 de descuento", "Quedan 50 cupones disponibles", "Termina en 3d 5h", "Reglas", "• Válido para compras superiores a $ 299.00", "Copiar cupón".

4. **Cupom copiado**
   - pt: `/images/conversao/cupons/loja/cupom-copiado.png`
   - es: `/images/es/conversao/cupons/loja/cupom-copiado.png`
   - alt pt: Aviso verde Cupom copiado! no canto superior direito, ao lado do detalhe do cupom FLORESCER30
   - alt es: Aviso verde ¡Cupón copiado! en la esquina superior derecha, junto al detalle del cupón FLORESCER30
   - legenda: Depois de clicar em Copiar cupom, o código vai para a área de transferência e aparece a confirmação; é só colar no checkout.
   - textos: pt "Cupom copiado!"; es "¡Cupón copiado!".

5. **Cupom de brinde**
   - pt: `/images/conversao/cupons/loja/cupom-de-brinde.png`
   - es: `/images/es/conversao/cupons/loja/cupom-de-brinde.png`
   - alt pt: Detalhe do cupom GANHEBRINDE, do tipo Brindes, com as regras de uso único e compra acima de R$ 250,00
   - alt es: Detalle del cupón GANHEBRINDE, del tipo Regalos, con las reglas de uso único y compra superior a $ 250.00
   - legenda: O cupom que dá um brinde aparece com o selo Brindes e as condições para ganhar o presente.
   - textos pt: selo "Brindes", "GANHEBRINDE", "Ganhe um brinde na única compra", "• Pode ser usado apenas uma vez por cliente.", "• Válido para compras acima de R$ 250,00".
   - textos es: selo "Regalos", "Recibe un regalo en la única compra", "• Se puede usar solo una vez por cliente.", "• Válido para compras superiores a $ 250.00".

6. **Cupom de primeira compra**
   - pt: `/images/conversao/cupons/loja/cupom-primeira-compra.png`
   - es: `/images/es/conversao/cupons/loja/cupom-primeira-compra.png`
   - alt pt: Detalhe do cupom BEMVINDO10 de 10% válido apenas na primeira compra e não acumulativo
   - alt es: Detalle del cupón BEMVINDO10 de 10% válido solo en la primera compra y no acumulable
   - legenda: Um cupom de boas-vindas mostra que vale só na primeira compra e não soma com outras promoções.
   - textos pt: "10% de desconto", "BEMVINDO10", "10% de desconto na Primeira compra", "• Válido apenas na primeira compra.", "• Não acumulativo com promoções, frete grátis ou outros descontos."
   - textos es: "10% de descuento", "10% de descuento en la primera compra", "• Válido solo en la primera compra.", "• No acumulable con promociones, envío gratis u otros descuentos."

7. **Cupom de frete grátis**
   - pt: `/images/conversao/cupons/loja/cupom-frete-gratis.png`
   - es: `/images/es/conversao/cupons/loja/cupom-frete-gratis.png`
   - alt pt: Detalhe do cupom FRETEGRATIS de frete grátis para compras acima de R$ 199,00
   - alt es: Detalle del cupón FRETEGRATIS de envío gratis para compras superiores a $ 199.00
   - legenda: O cupom de frete grátis mostra o valor mínimo da compra para valer.
   - textos pt: selo "Frete grátis", "FRETEGRATIS", "• Válido para compras acima de R$ 199,00". es: "Envío gratis", "• Válido para compras superiores a $ 199.00".

8. **Cupom por categoria com contagem regressiva**
   - pt: `/images/conversao/cupons/loja/cupom-categoria-com-prazo.png`
   - es: `/images/es/conversao/cupons/loja/cupom-categoria-com-prazo.png`
   - alt pt: Detalhe do cupom VESTIDOS15 de 15% em categorias selecionadas, que acaba em 9 horas e 29 minutos
   - alt es: Detalle del cupón VESTIDOS15 de 15% en categorías seleccionadas, que termina en 9 horas y 29 minutos
   - legenda: Um cupom que vence hoje mostra a contagem em horas e minutos e avisa que vale só em algumas categorias.
   - textos pt: "15% de desconto", "VESTIDOS15", "Acaba em 9h e 29min", "• Aplicável apenas a categorias selecionadas.", "• Não acumulativo com promoções, frete grátis ou outros descontos." (na lista: "Válido em categorias selecionadas" / "Promoção válida até meia-noite de hoje").
   - textos es: "15% de descuento", "Termina en 9h y 29min", "• Aplicable solo a categorías seleccionadas.", "• No acumulable con promociones, envío gratis u otros descuentos."

9. **Faixa de cupons no carrinho**
   - pt: `/images/conversao/cupons/loja/faixa-no-carrinho.png`
   - es: `/images/es/conversao/cupons/loja/faixa-no-carrinho.png`
   - alt pt: Resumo do carrinho com a faixa Cupom, 5 cupons para utilizar na sua compra, destacada acima do frete
   - alt es: Resumen del carrito con la franja Cupón, 5 cupones para usar en tu compra, resaltada sobre el envío
   - legenda: No carrinho, a faixa de cupons lembra quantos cupons existem; clicar nela abre a mesma lista (passo 1).
   - textos pt: "Subtotal R$ 339,80", "Cupom", "5 cupons para utilizar na sua compra", "Ver todos", "Total R$ 339,80". es: "Subtotal $ 339,80", "Cupón", "5 cupones para usar en tu compra", "Ver todo".

10. **Aba Histórico**
    - pt: `/images/conversao/cupons/loja/aba-historico.png`
    - es: `/images/es/conversao/cupons/loja/aba-historico.png`
    - alt pt: Aba Histórico da janela de cupons com um cupom expirado e um indisponível, em cinza
    - alt es: Pestaña Historial de la ventana de cupones con un cupón expirado y uno no disponible, en gris
    - legenda: Com o histórico ligado em Personalizar, o comprador vê também os cupons que já não valem.
    - textos pt: abas "Disponíveis" / "Histórico"; "20% de desconto / Usando o código PRIMAVERA20 / Promoção expirada", "R$ 50,00 de desconto / Compra acima de R$ 349,00 / Cupom indisponível". es: "Disponibles" / "Historial"; "Promoción expirada", "$ 50.00 de descuento / Compra superior a $ 349.00 / Cupón no disponible".

11. **Nenhum cupom disponível**
    - pt: `/images/conversao/cupons/loja/lista-vazia.png`
    - es: `/images/es/conversao/cupons/loja/lista-vazia.png`
    - alt pt: Janela de cupons vazia com a mensagem Nenhum cupom disponível
    - alt es: Ventana de cupones vacía con el mensaje No hay cupones disponibles
    - legenda: Sem cupons ativos, a janela avisa o comprador em vez de ficar em branco.
    - textos pt: "Nenhum cupom disponível", "Fique de olho, novas promoções podem aparecer em breve!". es: "No hay cupones disponibles", "Mantente atento, ¡nuevas promociones pueden aparecer pronto!".

12. **Abertura automática**
    - pt: `/images/conversao/cupons/loja/abertura-automatica.png`
    - es: `/images/es/conversao/cupons/loja/abertura-automatica.png`
    - alt pt: Página inicial da loja escurecida com a janela de cupons aberta sozinha no centro
    - alt es: Página de inicio de la tienda oscurecida con la ventana de cupones abierta sola en el centro
    - legenda: Com o tempo de abertura configurado (aqui, 4 segundos), a lista abre sozinha uma vez por sessão, sem o comprador clicar.
    - textos: os mesmos da lista (item 2).

13. **Personalizar: cor da loja e botão à direita**
    - pt: `/images/conversao/cupons/loja/personalizado-cor-da-loja-a-direita.png`
    - es: `/images/es/conversao/cupons/loja/personalizado-cor-da-loja-a-direita.png`
    - alt pt: Janela de cupons com as abas Disponíveis e Histórico na cor terracota da loja e o botão flutuante à direita
    - alt es: Ventana de cupones con las pestañas Disponibles e Historial en el color terracota de la tienda y el botón flotante a la derecha
    - legenda: Com cor primária terracota (#8A5A44), botão à direita e histórico ligado, a janela segue a identidade da loja.
    - textos: os da lista, com as abas "Disponíveis" / "Histórico" ("Disponibles" / "Historial").

14. **Personalizar: roxo no detalhe**
    - pt: `/images/conversao/cupons/loja/personalizado-roxo-detalhe.png`
    - es: `/images/es/conversao/cupons/loja/personalizado-roxo-detalhe.png`
    - alt pt: Detalhe do cupom BEMVINDO10 com o selo e o botão Copiar cupom em roxo
    - alt es: Detalle del cupón BEMVINDO10 con la etiqueta y el botón Copiar cupón en violeta
    - legenda: A cor primária (#7C3AED) pinta o selo do desconto e o botão Copiar cupom.
    - textos: os do item 6.

15. **Personalizar: botão roxo à direita**
    - pt: `/images/conversao/cupons/loja/personalizado-roxo-botao-a-direita.png`
    - es: `/images/es/conversao/cupons/loja/personalizado-roxo-botao-a-direita.png`
    - alt pt: Botão flutuante de cupons roxo com bolinha verde no canto inferior direito da página de produto
    - alt es: Botón flotante de cupones violeta con punto verde en la esquina inferior derecha de la página de producto
    - legenda: Com a posição à direita, o botão fica no canto direito, na cor primária (#7C3AED) e com a bolinha na cor secundária (#34D399).
    - textos pt: "Comprar", "Calcular frete", "Descrição" (página ao fundo). es: "Comprar", "Calcular envío", "Descripción".

16. **Celular: lista de cupons**
    - pt: `/images/conversao/cupons/loja/celular-lista-de-cupons.png`
    - es: `/images/es/conversao/cupons/loja/celular-lista-de-cupons.png`
    - alt pt: Celular com a lista de cupons aberta como uma gaveta que sobe da parte de baixo da tela
    - alt es: Celular con la lista de cupones abierta como un panel que sube desde la parte inferior de la pantalla
    - legenda: No celular, a lista abre de baixo para cima e ocupa parte da tela; o X fecha.
    - textos: os da lista (item 2).

### Não renderizado

- Carrossel de cupons na página de produto ("Ofertas exclusivas"): desativado no código (features/coupon/preact/index.tsx:53-64); não aparece na loja.
- Tema claro/escuro de Personalizar (`theme`): nenhum componente da vitrine lê o campo (features/coupon/preact/defaults.ts:34 só define o padrão), então não muda nada na loja e não há print dele.
- Detalhe de um cupom do histórico: o `/v2/coupons/show` só descreve cupom utilizável agora (CouponsController::show), então clicar num cupom do histórico mostra "Cupom não encontrado". Não fotografado por ser estado de erro.
- Ícones dos cartões: vêm do CDN (CDN da Mizui (assets/coupon/discount_<tipo>_2.svg)); nos prints são desenhos neutros equivalentes (%, tíquete, caminhão), não os arquivos reais.

### Bugs do produto

1. Moeda dupla no detalhe do cupom em espanhol: o selo usa o texto do bundle com vírgula ("$ 30,00 de descuento", features/coupon/langs/es.json:17 + core/discount.ts toFixed→vírgula) e o título logo abaixo vem do backend com ponto ("$ 30.00 de descuento", backend lang/es/common.php decimal "."). Na loja em peso argentino ($ 189,90) o ponto decimal do backend está errado. O símbolo também é fixo no lang (pt.json:17 "R$", es.json:17 "$"), ignorando a moeda da loja.
2. `lang` enviado ao backend sem normalizar: useCoupons.ts:19, ListView.tsx:27 e DetailView.tsx:30 mandam `getLang()` cru. Se o `LS.langCode` vier como "pt_BR"/"es_AR" (como afirma packages/shared/usePrice.ts:10), o backend (CouponsController::list/show, `Rule::enum(CouponLang)` só aceita pt/es) responde 200 com a lista de erros de validação, e o widget trataria strings como cupons. A simulação aceitou o valor para os prints; vale confirmar na loja real.
3. Borda do selo do desconto: DetailView.tsx:96 usa `1px solid ${text_color}`, e `text_color` é `null` por padrão → CSS inválido ("1px solid null"), o selo fica sem borda. Com cor de texto definida, a borda sai na cor do texto, não da primária.
4. Botão "Copiar cupom" ignora a cor de texto: DetailView.tsx:195 fixa `mi-text-white`; com cor primária clara (ex.: branco) o texto some.
5. Backend (repositório da API, fora do scripts): `apply_to_store === 'store'` gera a descrição "Válido em produtos selecionados" (app/Domain/Coupons/Models/Coupons.php:402, lang/pt_BR/coupons.php:27), enquanto as regras tratam produtos selecionados como `products`; um cupom da loja toda pode aparecer como restrito.

## descontos

Descontos da Loja Florescer usados nos prints (dados fictícios), todos válidos de 13/11 a 30/11 ("Acaba em 10 dia(s)"), com etiqueta em #2B2622 e texto branco, bloco na página do produto antes do botão Comprar:

- **Até 20% OFF** (progressivo, toda a loja): leve 2 → 10%, leve 3 → 15%, leve 4 → 20%. Acumula com brindes, cupons e produtos promocionais; não conta brindes.
- **Leve 3, pague 2** (leve X pague Y, produtos Saia Plissada Rosé, Calça Pantalona e Short Alfaiataria Verde).
- **10% OFF acima de R$ 300** (subtotal, toda a loja, sem etiqueta e sem bloco no produto): R$ 300,00 → 10%, R$ 500,00 → 15%.
- Variação do progressivo que **não acumula com cupons**, com o cupom BEMVINDO10 no carrinho.

A loja de exemplo não aplica o desconto ao subtotal (quem aplica é a plataforma, no checkout): os prints de carrinho mostram o subtotal cheio e a mensagem do desconto.

1. **Etiqueta na vitrine**
   - pt: `/images/conversao/descontos/loja/etiqueta-na-vitrine.png`
   - es: `/images/es/conversao/descontos/loja/etiqueta-na-vitrine.png`
   - alt pt: Vitrine da loja com quatro produtos, cada um com a etiqueta Até 20% OFF no canto da foto
   - alt es: Vitrina de la tienda con cuatro productos, cada uno con la etiqueta Hasta 20% OFF en la esquina de la foto
   - legenda: Os produtos que participam do desconto ganham a etiqueta na foto da vitrine, com o texto e as cores configurados.
   - textos pt: etiqueta "Até 20% OFF" em Vestido Midi Floral R$ 189,90, Blusa de Linho Off-White R$ 159,90 → R$ 129,90 (selo "-19%" da loja), Calça Pantalona Preta R$ 159,90, Saia Plissada Rosé R$ 139,90; "6x de R$ 31,65 sem juros"; botões "Comprar".
   - textos es: etiqueta "Hasta 20% OFF" em Vestido Midi Floral $ 189,90, Blusa de Lino Blanco Roto $ 159,90 → $ 129,90, Pantalón Palazzo Negro $ 159,90, Falda Plisada Rosa $ 139,90; "6 cuotas de $ 31,65 sin interés".

2. **Faixas do desconto progressivo na página do produto**
   - pt: `/images/conversao/descontos/loja/faixas-na-pagina-do-produto.png`
   - es: `/images/es/conversao/descontos/loja/faixas-na-pagina-do-produto.png`
   - alt pt: Página do Vestido Midi Floral com a etiqueta Até 20% OFF na foto e o bloco de faixas Leve 2, Leve 3 e Leve 4 acima do tamanho
   - alt es: Página del Vestido Midi Floral con la etiqueta Hasta 20% OFF en la foto y el bloque de niveles Lleva 2, Lleva 3 y Lleva 4 sobre el talle
   - legenda: Na página do produto, o bloco mostra cada faixa com o preço cheio riscado, o preço com desconto e o percentual.
   - textos pt: etiqueta "Até 20% OFF" na foto e no bloco, "Ver regra"; "Leve 2" R$ 379,80 → R$ 341,82 "10% OFF"; "Leve 3" R$ 569,70 → R$ 484,25 "15% OFF"; "Leve 4" R$ 759,60 → R$ 607,68 "20% OFF"; barra com três marcos; "Leve 2 e ganhe 10% de desconto"; produto R$ 189,90, "Tamanho: P", "Comprar".
   - textos es: "Hasta 20% OFF", "Ver regla"; "Lleva 2" $ 379,80 → $ 341,82 "10% OFF"; "Lleva 3" $ 569,70 → $ 484,25 "15% OFF"; "Lleva 4" $ 759,60 → $ 607,68 "20% OFF"; "Lleva 2 y gana 10% de descuento"; "Talle: S".

3. **Escolher uma faixa**
   - pt: `/images/conversao/descontos/loja/escolher-faixa.png`
   - es: `/images/es/conversao/descontos/loja/escolher-faixa.png`
   - alt pt: Bloco de faixas com Leve 3 selecionada e destacada como passo 1, quantidade 3 e o botão Comprar destacado como passo 2
   - alt es: Bloque de niveles con Lleva 3 seleccionado y resaltado como paso 1, cantidad 3 y el botón Comprar resaltado como paso 2
   - legenda: O comprador escolhe a faixa (passo 1), a quantidade muda sozinha para 3 e ele clica em Comprar (passo 2).
   - textos pt: "Leve 3" marcada, R$ 569,70 → R$ 484,25 "15% OFF"; quantidade "3"; botão "Comprar"; marcadores 1 e 2.
   - textos es: "Lleva 3" marcado, $ 569,70 → $ 484,25 "15% OFF"; cantidad "3"; "Comprar".

4. **Regra do desconto**
   - pt: `/images/conversao/descontos/loja/regra-do-desconto.png`
   - es: `/images/es/conversao/descontos/loja/regra-do-desconto.png`
   - alt pt: Janela Desconto progressivo com o prazo Acaba em 10 dia(s) e as regras de acumulação com brindes, cupons e produtos promocionais
   - alt es: Ventana Descuento progresivo con el plazo Acaba en 10 día(s) y las reglas de acumulación con regalos, cupones y productos promocionales
   - legenda: Em Ver regra, o comprador vê o prazo do desconto e com o que ele acumula.
   - textos pt: "Desconto progressivo", "Quanto maior o valor do carrinho, maior o desconto", "Acaba em 10 dia(s)", "Regras", "• Acumulativo com brindes.", "• Acumulativo com cupons.", "• Acumulativo com produtos promocionais.", "• Não contabiliza brindes.".
   - textos es: "Descuento progresivo", "Cuanto mayor sea el valor del carrito, mayor será el descuento", "Acaba en 10 día(s)", "Reglas", "• Acumulable con regalos.", "• Acumulable con cupones.", "• Acumulable con productos promocionales.", "• No contabiliza regalos.".

5. **Carrinho: falta para o desconto**
   - pt: `/images/conversao/descontos/loja/carrinho-falta-para-o-desconto.png`
   - es: `/images/es/conversao/descontos/loja/carrinho-falta-para-o-desconto.png`
   - alt pt: Resumo do carrinho com subtotal de R$ 189,90 e a barra do desconto progressivo no começo, indicando 10% OFF a partir de 2 unidades
   - alt es: Resumen del carrito con subtotal de $ 189,90 y la barra del descuento progresivo al inicio, indicando 10% OFF desde 2 unidades
   - legenda: Com 1 unidade no carrinho, a barra mostra a primeira faixa a conquistar e a seguinte.
   - textos pt: "Subtotal R$ 189,90", "10% OFF em compras acima de 2 unidades", "Próximo desconto:", "15% OFF em compras acima de 3 unidades", "Ver regra".
   - textos es: "Subtotal $ 189,90", "10% OFF en compras mayores a 2 unidades", "Próximo descuento:", "15% OFF en compras mayores a 3 unidades", "Ver regla".

6. **Carrinho: desconto conquistado**
   - pt: `/images/conversao/descontos/loja/carrinho-desconto-conquistado.png`
   - es: `/images/es/conversao/descontos/loja/carrinho-desconto-conquistado.png`
   - alt pt: Resumo do carrinho com subtotal de R$ 659,60, a barra do desconto completa e a mensagem Parabéns! Você conquistou 20% de desconto!
   - alt es: Resumen del carrito con subtotal de $ 659,60, la barra del descuento completa y el mensaje ¡Felicidades! ¡Has obtenido 20% de descuento!
   - legenda: Com 4 unidades, a barra fica completa e o carrinho confirma a última faixa.
   - textos pt: "Subtotal R$ 659,60", "20% OFF em compras acima de 4 unidades", "Parabéns! Você conquistou 20% de desconto!".
   - textos es: "Subtotal $ 659,60", "20% OFF en compras mayores a 4 unidades", "¡Felicidades! ¡Has obtenido 20% de descuento!".

7. **Carrinho: desconto que não acumula com cupom**
   - pt: `/images/conversao/descontos/loja/carrinho-nao-acumula-com-cupom.png`
   - es: `/images/es/conversao/descontos/loja/carrinho-nao-acumula-com-cupom.png`
   - alt pt: Resumo do carrinho com o cupom BEMVINDO10 aplicado e o aviso amarelo Não acumulativo com cupons. abaixo da barra do desconto
   - alt es: Resumen del carrito con el cupón BEMVINDO10 aplicado y el aviso amarillo No acumulable con cupones. debajo de la barra del descuento
   - legenda: Se o desconto não acumula com cupons e há um cupom no carrinho, a barra fica cinza e o carrinho avisa.
   - textos pt: "Subtotal R$ 379,80", "Cupom BEMVINDO10", "10% OFF em compras acima de 2 unidades", barra cinza, "Não acumulativo com cupons.", "Ver regra".
   - textos es: "Subtotal $ 379,80", "Cupón BEMVINDO10", "10% OFF en compras mayores a 2 unidades", "No acumulable con cupones.", "Ver regla".

8. **Leve e pague na página do produto**
   - pt: `/images/conversao/descontos/loja/leve-pague-na-pagina-do-produto.png`
   - es: `/images/es/conversao/descontos/loja/leve-pague-na-pagina-do-produto.png`
   - alt pt: Página da Saia Plissada Rosé com a etiqueta Leve 3, pague 2 e o bloco da oferta com R$ 419,70 riscado e R$ 279,80
   - alt es: Página de la Falda Plisada Rosa con la etiqueta Lleva 3, paga 2 y el bloque de la oferta con $ 419,70 tachado y $ 279,80
   - legenda: No leve X pague Y, o bloco mostra quanto custam as unidades da oferta pagando só parte delas.
   - textos pt: etiqueta "Leve 3, pague 2" na foto e no bloco, "Ver regra", opção "Leve 3, pague 2" R$ 419,70 → R$ 279,80, "Leve 3 e pague só 2"; produto R$ 139,90, "Tamanho: P", "Comprar", "Calcular frete".
   - textos es: "Lleva 3, paga 2", "Ver regla", $ 419,70 → $ 279,80, "Lleva 3 y paga solo 2"; "Talle: S", "Calcular envío".

9. **Leve e pague no carrinho: falta**
   - pt: `/images/conversao/descontos/loja/leve-pague-no-carrinho.png`
   - es: `/images/es/conversao/descontos/loja/leve-pague-no-carrinho.png`
   - alt pt: Carrinho lateral com 2 Saias Plissadas Rosé e a barra Leve 3 produtos e pague 2 parcialmente preenchida
   - alt es: Carrito lateral con 2 Faldas Plisadas Rosa y la barra Lleva 3 productos y paga 2 parcialmente completa
   - legenda: No carrinho lateral, a barra mostra quantas unidades faltam para a oferta.
   - textos pt: "Carrinho de compras", "Saia Plissada Rosé", "Tamanho: M", quantidade 2, "R$ 279,80", "Remover", "Leve 3 produtos e pague 2", "Ver regra".
   - textos es: "Carrito de compras", "Falda Plisada Rosa", "Talle: M", "$ 279,80", "Eliminar", "Lleva 3 productos y paga 2", "Ver regla".

10. **Leve e pague no carrinho: conquistado**
    - pt: `/images/conversao/descontos/loja/leve-pague-conquistado-no-carrinho.png`
    - es: `/images/es/conversao/descontos/loja/leve-pague-conquistado-no-carrinho.png`
    - alt pt: Carrinho lateral com 2 Saias Plissadas Rosé e 1 Short Alfaiataria Verde e a barra Leve 3 produtos e pague 2 completa
    - alt es: Carrito lateral con 2 Faldas Plisadas Rosa y 1 Short Sastrero Verde y la barra Lleva 3 productos y paga 2 completa
    - legenda: A oferta vale para produtos diferentes da mesma regra: com a terceira peça, a barra fica completa.
    - textos pt: "Saia Plissada Rosé" ×2 R$ 279,80, "Short Alfaiataria Verde" ×1 R$ 99,90, "Leve 3 produtos e pague 2" com a barra verde completa, "Ver regra".
    - textos es: "Falda Plisada Rosa" ×2 $ 279,80, "Short Sastrero Verde" ×1 $ 99,90, "Lleva 3 productos y paga 2", "Ver regla".

11. **Desconto no subtotal: falta**
    - pt: `/images/conversao/descontos/loja/subtotal-falta-no-carrinho.png`
    - es: `/images/es/conversao/descontos/loja/subtotal-falta-no-carrinho.png`
    - alt pt: Resumo do carrinho com subtotal de R$ 189,90 e a barra 10% OFF em compras acima de R$ 300,00
    - alt es: Resumen del carrito con subtotal de $ 189,90 y la barra 10% OFF en compras mayores a $ 300,00
    - legenda: No desconto por subtotal, a barra mede o valor do carrinho até a próxima faixa.
    - textos pt: "Subtotal R$ 189,90", "10% OFF em compras acima de R$ 300,00", "Próximo desconto:", "15% OFF em compras acima de R$ 500,00", "Ver regra".
    - textos es: "Subtotal $ 189,90", "10% OFF en compras mayores a $ 300,00", "Próximo descuento:", "15% OFF en compras mayores a $ 500,00", "Ver regla".

12. **Desconto no subtotal: conquistado**
    - pt: `/images/conversao/descontos/loja/subtotal-conquistado-no-carrinho.png`
    - es: `/images/es/conversao/descontos/loja/subtotal-conquistado-no-carrinho.png`
    - alt pt: Resumo do carrinho com subtotal de R$ 539,70, a barra completa e a mensagem Parabéns! Você conquistou 15% de desconto!
    - alt es: Resumen del carrito con subtotal de $ 539,70, la barra completa y el mensaje ¡Felicidades! ¡Has obtenido 15% de descuento!
    - legenda: Acima de R$ 500,00, o carrinho confirma a maior faixa do desconto.
    - textos pt: "Subtotal R$ 539,70", "15% OFF em compras acima de R$ 500,00", "Parabéns! Você conquistou 15% de desconto!".
    - textos es: "Subtotal $ 539,70", "15% OFF en compras mayores a $ 500,00", "¡Felicidades! ¡Has obtenido 15% de descuento!".

### Não renderizado

- Prints em celular: nenhum desconto foi fotografado no tamanho de celular.
- Subtotal com desconto aplicado: a loja de exemplo não recalcula o subtotal; quem aplica o desconto é a plataforma. Os prints de carrinho mostram o subtotal cheio.
- Cupom aplicado: a loja de exemplo não tem cupom no carrinho. No print 7, o shot grava `LS.cart.coupon` e insere uma linha `.cart-coupon-name` com BEMVINDO10, como fazem os temas da Nuvemshop.
- Desconto com repetição (`repeat`), mínimo de itens/valor e restrição por categoria: não fotografados.
- Carrossel com vários descontos no carrinho: ele roda sozinho, então cada print usa um desconto só.

### Bugs do produto

- `c:\laragon\www\scripts\features\discounts\langs\pt.json:26` (e `es.json:26`): a descrição da janela do desconto progressivo diz "Quanto maior o valor do carrinho, maior o desconto", mas o progressivo conta unidades, não valor. É o mesmo texto do desconto no subtotal (`pt.json:18`).
- `c:\laragon\www\scripts\features\discounts\langs\pt.json:22` (e `es.json:22`): "OFF em compras acima de {{value}} unidades" / "mayores a": a faixa vale a partir de 2 unidades (2 já conquista), não acima de 2. O mesmo vale para o subtotal em `pt.json:14` ("acima de R$ 300,00" já vale com R$ 300,00).
- `c:\laragon\www\scripts\features\discounts\langs\es.json:72`: "¡Conseguiste lleva {{take}}, paga {{pay}}!" tem erro de concordância (deveria ser algo como "¡Conseguiste el lleva {{take}}, paga {{pay}}!" ou "¡Llevás {{take}} y pagás {{pay}}!").

Sugestão (não é bug): no leve X pague Y, com a oferta conquistada, o carrinho continua com "Leve 3 produtos e pague 2" e só a barra fica completa; o progressivo e o subtotal confirmam com "Parabéns!".

## frete

Barra de frete grátis da Loja Florescer (dados fictícios). Regra padrão: frete grátis a partir de R$ 299,00 para todo o país. Cores da barra: terracota #8a5a44 com texto branco no topo. Produto da página: Vestido Midi Floral (R$ 189,90). Na loja em espanhol os valores aparecem em $ (pesos), com os mesmos números. As três variantes são: barra no topo da loja (acima ou abaixo do menu), barra na página do produto e barra no carrinho (página do carrinho e carrinho lateral).

1. **Barra no topo com o carrinho vazio**
   - pt: `/images/conversao/frete/loja/barra-topo-carrinho-vazio.png`
   - es: `/images/es/conversao/frete/loja/barra-topo-carrinho-vazio.png`
   - alt pt: Barra terracota acima do menu da loja anunciando frete grátis em compras a partir de R$ 299,00
   - alt es: Barra terracota sobre el menú de la tienda que anuncia envío gratis en compras desde $ 299,00
   - legenda: Com o carrinho vazio, a barra do topo anuncia o valor mínimo para ganhar frete grátis.
   - textos pt: "Aproveite: comprando a partir de **R$ 299,00**, você ganha **FRETE GRÁTIS NA SUA COMPRA!**" com ícone de caminhão.
   - textos es: "Aprovecha: comprando desde **$ 299,00**, obtienes **¡ENVÍO GRATIS EN TU COMPRA!**".

2. **Barra no topo mostrando quanto falta**
   - pt: `/images/conversao/frete/loja/barra-topo-quanto-falta.png`
   - es: `/images/es/conversao/frete/loja/barra-topo-quanto-falta.png`
   - alt pt: Barra do topo parcialmente preenchida informando que faltam R$ 139,10 para ganhar frete grátis
   - alt es: Barra superior parcialmente rellena que informa que faltan $ 139,10 para obtener envío gratis
   - legenda: Com produtos no carrinho, a barra do topo se preenche e mostra quanto falta para o frete grátis.
   - textos pt: carrinho com Calça Pantalona Preta (R$ 159,90); "Adicione mais **R$ 139,10** ao seu pedido e **GANHE FRETE GRÁTIS**". Ícone do carrinho com 1 item.
   - textos es: carrito con Pantalón Palazzo Negro ($ 159,90); "Agrega **$ 139,10** más a tu pedido y **GANA ENVÍO GRATIS**".

3. **Barra na página do produto**
   - pt: `/images/conversao/frete/loja/barra-pagina-produto.png`
   - es: `/images/es/conversao/frete/loja/barra-pagina-produto.png`
   - alt pt: Página do Vestido Midi Floral com a barra de frete abaixo do preço, meta de R$ 299,00 e o valor que falta
   - alt es: Página del Vestido Midi Floral con la barra de envío debajo del precio, meta de $ 299,00 y el valor que falta
   - legenda: Na página do produto, a barra aparece abaixo do preço com a meta e o valor que falta. Destaque 1 na barra.
   - textos pt: "Vestido Midi Floral", "R$ 189,90", "6x de R$ 31,65 sem juros", "R$ 180,41 no Pix", meta "R$ 299,00", "Adicione mais **R$ 139,10** ao seu pedido e **GANHE FRETE GRÁTIS**", "Tamanho: P", botão "Comprar".
   - textos es: "$ 189,90", "6 cuotas de $ 31,65 sin interés", "$ 180,41 con transferencia", meta "$ 299,00", "Agrega **$ 139,10** más a tu pedido y **GANA ENVÍO GRATIS**", "Talle: S", "Comprar".

4. **Comprar mais um produto para chegar à meta**
   - pt: `/images/conversao/frete/loja/adicionar-produto-para-ganhar.png`
   - es: `/images/es/conversao/frete/loja/adicionar-produto-para-ganhar.png`
   - alt pt: Página do Vestido Midi Floral com o botão Comprar destacado abaixo da barra que mostra R$ 139,10 restantes
   - alt es: Página del Vestido Midi Floral con el botón Comprar destacado debajo de la barra que muestra $ 139,10 restantes
   - legenda: Ao adicionar o vestido (R$ 189,90), o carrinho passa da meta de R$ 299,00. Destaque 1 no botão Comprar.
   - textos pt: mesmos da imagem 3; destaque 1 em "Comprar".
   - textos es: mesmos da imagem 3 em espanhol; destaque 1 em "Comprar".

5. **Frete grátis conquistado no carrinho lateral**
   - pt: `/images/conversao/frete/loja/frete-gratis-conquistado-mini-carrinho.png`
   - es: `/images/es/conversao/frete/loja/frete-gratis-conquistado-mini-carrinho.png`
   - alt pt: Carrinho lateral aberto com a barra cheia e a mensagem Parabéns, você ganhou frete grátis, subtotal de R$ 349,80
   - alt es: Carrito lateral abierto con la barra completa y el mensaje Felicidades, ganaste envío gratis, subtotal de $ 349,80
   - legenda: Depois de clicar em Comprar, o carrinho lateral abre com a barra completa; a barra do topo também muda.
   - textos pt: "Carrinho de compras", Calça Pantalona Preta R$ 159,90, Vestido Midi Floral R$ 189,90, "Parabéns, você ganhou **FRETE GRÁTIS**", topo "Parabéns, você ganhou FRETE GRÁTIS", "Subtotal R$ 349,80", "Total R$ 349,80", "Iniciar compra", "Ver carrinho".
   - textos es: "Carrito de compras", Pantalón Palazzo Negro $ 159,90, Vestido Midi Floral $ 189,90, "¡Felicidades! Ganaste **ENVÍO GRATIS**", "Subtotal $ 349,80", "Iniciar compra", "Ver carrito".

6. **Barra na página do carrinho mostrando quanto falta**
   - pt: `/images/conversao/frete/loja/barra-carrinho-quanto-falta.png`
   - es: `/images/es/conversao/frete/loja/barra-carrinho-quanto-falta.png`
   - alt pt: Resumo do carrinho com subtotal de R$ 189,90 e a barra de frete informando que faltam R$ 109,10 para o frete grátis
   - alt es: Resumen del carrito con subtotal de $ 189,90 y la barra de envío que informa que faltan $ 109,10 para el envío gratis
   - legenda: Na página do carrinho, a barra fica abaixo do subtotal, com o caminhão marcando o progresso.
   - textos pt: "Subtotal R$ 189,90", "Adicione mais **R$ 109,10** ao seu pedido e **GANHE FRETE GRÁTIS**", "Frete", "Calcule o frete com o seu CEP", "Total R$ 189,90", "Iniciar compra".
   - textos es: "Subtotal $ 189,90", "Agrega **$ 109,10** más a tu pedido y **GANA ENVÍO GRATIS**", "Envío", "Calculá el envío con tu código postal", "Total $ 189,90", "Iniciar compra", "Seguir comprando".

7. **Barra do carrinho com frete grátis**
   - pt: `/images/conversao/frete/loja/barra-carrinho-frete-gratis.png`
   - es: `/images/es/conversao/frete/loja/barra-carrinho-frete-gratis.png`
   - alt pt: Resumo do carrinho com subtotal de R$ 349,80, barra completa e a mensagem de frete grátis conquistado
   - alt es: Resumen del carrito con subtotal de $ 349,80, barra completa y el mensaje de envío gratis obtenido
   - legenda: Quando o subtotal passa da meta, a barra fica completa e confirma o frete grátis.
   - textos pt: "Subtotal R$ 349,80", "Parabéns, você ganhou **FRETE GRÁTIS**", "Total R$ 349,80".
   - textos es: "Subtotal $ 349,80", "¡Felicidades! Ganaste **ENVÍO GRATIS**", "Total $ 349,80".

8. **Barra do topo com frete grátis**
   - pt: `/images/conversao/frete/loja/barra-topo-frete-gratis.png`
   - es: `/images/es/conversao/frete/loja/barra-topo-frete-gratis.png`
   - alt pt: Barra do topo da loja confirmando que o cliente ganhou frete grátis, com 2 itens no carrinho
   - alt es: Barra superior de la tienda que confirma que el cliente ganó envío gratis, con 2 artículos en el carrito
   - legenda: A barra do topo também confirma o frete grátis em todas as páginas da loja.
   - textos pt: "Parabéns, você ganhou **FRETE GRÁTIS**"; ícone do carrinho com 2.
   - textos es: "¡Felicidades! Ganaste **ENVÍO GRATIS**".

9. **Faixa de frete fixo**
   - pt: `/images/conversao/frete/loja/barra-carrinho-frete-fixo.png`
   - es: `/images/es/conversao/frete/loja/barra-carrinho-frete-fixo.png`
   - alt pt: Resumo do carrinho com subtotal de R$ 69,90 e a barra informando que faltam R$ 80,10 para pagar apenas R$ 9,90 de frete
   - alt es: Resumen del carrito con subtotal de $ 69,90 y la barra que informa que faltan $ 80,10 para pagar solo $ 9,90 de envío
   - legenda: Com uma regra de frete fixo (R$ 9,90 a partir de R$ 150,00), a barra mostra quanto falta para o frete com valor reduzido.
   - textos pt: regras: frete fixo R$ 9,90 a partir de R$ 150,00 e frete grátis a partir de R$ 299,00; carrinho com Body Canelado Branco; "Subtotal R$ 69,90", "Adicione mais **R$ 80,10** ao seu pedido e pague apenas **R$ 9,90 DE FRETE**".
   - textos es: "Subtotal $ 69,90", "Agrega **$ 80,10** más a tu pedido y paga solo **$ 9,90 DE ENVÍO**".

10. **Regra por região: pedir o CEP**
   - pt: `/images/conversao/frete/loja/barra-topo-informe-cep.png`
   - es: `/images/es/conversao/frete/loja/barra-topo-informe-cep.png`
   - alt pt: Barra do topo convidando o cliente a clicar para conhecer as condições especiais de frete
   - alt es: Barra superior que invita al cliente a hacer clic para conocer las condiciones especiales de envío
   - legenda: Quando a regra vale só para algumas regiões e o cliente ainda não informou o CEP, a barra convida a clicar. Destaque 1 na mensagem.
   - textos pt: regra: frete grátis a partir de R$ 199,00 só para a região Sudeste; "**CONDIÇÕES ESPECIAIS DE FRETE** esperando por você! **CLIQUE AQUI** e saiba mais".
   - textos es: "¡**CONDICIONES ESPECIALES DE ENVÍO** te están esperando! **HAZ CLIC AQUÍ** para saber más".

11. **Janela para informar o CEP**
   - pt: `/images/conversao/frete/loja/modal-informar-cep.png`
   - es: `/images/es/conversao/frete/loja/modal-informar-cep.png`
   - alt pt: Janela Frete com desconto no seu CEP com o CEP 01310100 preenchido e o botão Buscar destacado
   - alt es: Ventana Envío con descuento en tu código postal con el código 01310100 completado y el botón Buscar destacado
   - legenda: Ao clicar, abre uma janela para o cliente digitar o CEP e buscar. Destaque 2 em Buscar.
   - textos pt: "Frete com desconto no seu CEP", "Fretes com desconto ou grátis em várias cidades. Digite seu CEP e confira abaixo.", campo "01310100", "Buscar", "**Atenção!** O valor mínimo para condições especiais de frete pode variar de acordo com a região em que você está."
   - textos es: "Envío con descuento en tu código postal", "Envíos con descuento o gratis en varias ciudades. Ingresa tu código postal y revisa abajo.", "01310100", "Buscar", "**¡Atención!** El valor mínimo para condiciones especiales de envío puede variar según la región en la que te encuentres."

12. **Condição encontrada para o CEP**
   - pt: `/images/conversao/frete/loja/modal-cep-condicao-encontrada.png`
   - es: `/images/es/conversao/frete/loja/modal-cep-condicao-encontrada.png`
   - alt pt: Janela de CEP mostrando frete grátis para São Paulo em compras acima de R$ 199,00
   - alt es: Ventana de código postal que muestra envío gratis para São Paulo en compras superiores a $ 199,00
   - legenda: A janela mostra a condição de frete da região do CEP informado.
   - textos pt: "**Frete Grátis** para **São Paulo** em compras acima de **R$ 199,00**!"
   - textos es: "**Envío Gratis** para **São Paulo** en compras superiores a **$ 199,00**!"

13. **Barra do topo com a região do CEP**
   - pt: `/images/conversao/frete/loja/barra-topo-regiao-do-cep.png`
   - es: `/images/es/conversao/frete/loja/barra-topo-regiao-do-cep.png`
   - alt pt: Barra do topo informando que faltam R$ 129,10 para ganhar frete grátis em São Paulo
   - alt es: Barra superior que informa que faltan $ 129,10 para obtener envío gratis en São Paulo
   - legenda: Com o CEP informado, a barra passa a mostrar quanto falta e cita a região.
   - textos pt: carrinho com Body Canelado Branco (R$ 69,90); "Adicione mais **R$ 129,10** ao seu pedido e **GANHE FRETE GRÁTIS (SÃO PAULO)**".
   - textos es: "Agrega **$ 129,10** más a tu pedido y **GANA ENVÍO GRATIS (SÃO PAULO)**".

14. **Texto e cores personalizados, abaixo do menu**
   - pt: `/images/conversao/frete/loja/barra-personalizada-abaixo-do-menu.png`
   - es: `/images/es/conversao/frete/loja/barra-personalizada-abaixo-do-menu.png`
   - alt pt: Barra verde abaixo do menu da loja com o texto personalizado Faltam só R$ 139,10 para o seu frete grátis
   - alt es: Barra verde debajo del menú de la tienda con el texto personalizado Solo faltan $ 139,10 para tu envío gratis
   - legenda: A barra pode ficar abaixo do menu, com cores e texto próprios; a variável {{valor_restante}} vira o valor que falta.
   - textos pt: cores #1f6f5c (barra) e #2f8f77 (progresso); texto configurado "Faltam só {{valor_restante}} para o seu frete grátis"; exibido "Faltam só **R$ 139,10** para o seu frete grátis".
   - textos es: texto configurado "Solo faltan {{valor_restante}} para tu envío gratis"; exibido "Solo faltan **$ 139,10** para tu envío gratis".

15. **Barra no carrinho lateral, no celular**
   - pt: `/images/conversao/frete/loja/barra-mini-carrinho-celular.png`
   - es: `/images/es/conversao/frete/loja/barra-mini-carrinho-celular.png`
   - alt pt: Carrinho lateral no celular com o Vestido Midi Floral e o Body Canelado Branco e a barra informando que faltam R$ 39,20 para o frete grátis
   - alt es: Carrito lateral en el celular con el Vestido Midi Floral y el Body Acanalado Blanco y la barra que informa que faltan $ 39,20 para el envío gratis
   - legenda: No celular, a barra aparece no carrinho lateral, logo abaixo dos produtos.
   - textos pt: "Carrinho de compras", "Vestido Midi Floral", "Body Canelado Branco", "Tamanho: M", "R$ 189,90", "R$ 69,90", "Adicione mais **R$ 39,20** ao seu pedido e **GANHE FRETE GRÁTIS**", "Subtotal R$ 259,80", "Iniciar compra", "Ver carrinho".
   - textos es: "Carrito de compras", "Body Acanalado Blanco", "Talle: M", "$ 189,90", "$ 69,90", "Agrega **$ 39,20** más a tu pedido y **GANA ENVÍO GRATIS**", "Subtotal $ 259,80", "Iniciar compra", "Ver carrito".

### Não renderizado

- Busca de CEP fora do Brasil: a janela de CEP consulta só o ViaCEP (CEP brasileiro). Na versão em espanhol o print usa o mesmo CEP 01310100 e a região "São Paulo".
- A variante do produto mostra a barra só com a cor configurada; com a cor padrão (#eee) ela fica ilegível (ver bugs), por isso os prints usam cores definidas no painel.

### Bugs do produto

1. Carrinho: o círculo do caminhão (49px) passa uns 18px abaixo da barra de 13px e cobre a primeira linha da mensagem ("ao seu pedido", "a tu pedido"), já que o espaço entre barra e texto é de 15px. `c:\laragon\www\scripts\features\shipping\scss\main.scss:214` (`&__icon_bar`) e o `gap` do bloco do carrinho (~linha 165).
2. Com 100% de progresso, o círculo sai metade para fora do container, à direita (`left: calc(${progress}% - 24.5px)` sem limite). Visível no carrinho lateral. `c:\laragon\www\scripts\features\shipping\preact\components\ShippingBar.tsx:178`.
3. A cor padrão `shipping_product_primary_color: "#eee"` é usada no preenchimento da barra e no destaque do texto da variante do produto: fica ilegível em fundo branco. `c:\laragon\www\scripts\features\shipping\core\style.ts:63` e `:88`.
4. A janela de CEP tem o texto fixo "Todo Brasil" como região padrão, sem tradução para espanhol, e a busca usa só o ViaCEP. `c:\laragon\www\scripts\features\shipping\preact\components\ZipModal.tsx:61` e `themeZip.ts`.
5. O ícone do caminhão no topo encosta no texto quando a mensagem não termina em espaço (texto personalizado, que passa por `trim()`, e mensagem com região, como "(SÃO PAULO)"). O ícone não tem margem própria e depende do espaço antes de `{{origin}}` nas mensagens padrão. `c:\laragon\www\scripts\features\shipping\scss\main.scss:114` e `core\customText.ts:53-55`.

## brindes

Brindes da Loja Florescer usados nos prints (dados fictícios), tema padrão (candy), convite flutuante no canto inferior esquerdo:

- **Fase 1, compras acima de R$ 299,00** (escolha manual): Bolsa Tiracolo Palha (tamanho único) ou Body Canelado Branco (P, M, G; R$ 69,90).
- **Fase 2, compras acima de R$ 499,00** (entra sozinho no carrinho): Sandália de Couro Caramelo.
- **Compre e ganhe**: na compra do Vestido Midi Floral, ganhe a Bolsa Tiracolo Palha. Etiqueta "Ganhe um brinde" na vitrine e na página do produto.

1. **Convite flutuante**
   - pt: `/images/conversao/brindes/loja/convite-flutuante.png`
   - es: `/images/es/conversao/brindes/loja/convite-flutuante.png`
   - alt pt: Convite flutuante de brindes na loja: Nas compras acima de R$ 299,00, ganhe um brinde especial, com o link Ver todos os brindes
   - alt es: Invitación flotante de regalos en la tienda: En compras superiores a $ 299,00, gana un regalo especial, con el enlace Ver todos los regalos
   - legenda: O convite flutuante avisa o comprador da primeira meta enquanto ele navega pela loja.
   - textos pt: "Nas compras acima de R$ 299,00, GANHE um BRINDE ESPECIAL!", "Ver todos os brindes", seta para recolher.
   - textos es: "En compras superiores a $ 299,00, GANA un REGALO ESPECIAL!", "Ver todos los regalos".

2. **Trilha de metas**
   - pt: `/images/conversao/brindes/loja/trilha-de-metas.png`
   - es: `/images/es/conversao/brindes/loja/trilha-de-metas.png`
   - alt pt: Janela Seus presentes com a próxima recompensa da fase 1, faltando R$ 299,00, e a trilha com as fases de R$ 299,00 e R$ 499,00
   - alt es: Ventana Tus regalos con la próxima recompensa de la fase 1, faltando $ 299,00, y el camino con las fases de $ 299,00 y $ 499,00
   - legenda: Em Ver todos os brindes, o comprador vê a próxima recompensa, quanto falta e todas as fases da trilha.
   - textos pt: "Seus presentes", "0/2", "PRÓXIMA RECOMPENSA · FASE 1", "Faltam R$ 299,00", "Compras acima de R$ 299,00", "0%", "Continuar comprando", "Ver os presentes", "SUA TRILHA", "FASE 1 Compras acima de R$ 299,00 Faltam R$ 299,00 Ver", "FASE 2 Compras acima de R$ 499,00 Faltam R$ 499,00 Ver", "Como funciona?".
   - textos es: "Tus regalos", "0/2", "PRÓXIMA RECOMPENSA · FASE 1", "Faltan $ 299,00", "Compras superiores a $ 299,00", "Seguir comprando", "Ver los regalos", "TU CAMINO", "FASE 1 … Faltan $ 299,00 Ver", "FASE 2 Compras superiores a $ 499,00 Faltan $ 499,00", "¿Cómo funciona?".

3. **Carrinho: falta para o brinde**
   - pt: `/images/conversao/brindes/loja/carrinho-falta-para-o-brinde.png`
   - es: `/images/es/conversao/brindes/loja/carrinho-falta-para-o-brinde.png`
   - alt pt: Resumo do carrinho com subtotal de R$ 189,90 e a trilha de brindes: faltam R$ 109,10 para o próximo brinde
   - alt es: Resumen del carrito con subtotal de $ 189,90 y el camino de regalos: faltan $ 109,10 para el próximo regalo
   - legenda: No carrinho, a trilha mostra quanto falta para a próxima meta e o que cada meta dá.
   - textos pt: "Subtotal R$ 189,90", "Faltam R$ 109,10 para o próximo brinde!", marcos "2 brindes R$ 299,00" e "Sandália de Couro Caramelo R$ 499,00".
   - textos es: "Subtotal $ 189,90", "¡Faltan $ 109,10 para el próximo regalo!", "2 regalos $ 299,00", "Sandalia de Cuero Caramelo $ 499,00".

4. **Brinde liberado no carrinho**
   - pt: `/images/conversao/brindes/loja/brinde-liberado-no-carrinho.png`
   - es: `/images/es/conversao/brindes/loja/brinde-liberado-no-carrinho.png`
   - alt pt: Trilha de brindes no carrinho com subtotal de R$ 319,80, primeira meta alcançada e destacada como passo 1
   - alt es: Camino de regalos en el carrito con subtotal de $ 319,80, primera meta alcanzada y resaltada como paso 1
   - legenda: Ao passar de R$ 299,00, o primeiro marco fica preenchido; o comprador clica na trilha para escolher o brinde (passo 1).
   - textos pt: "Subtotal R$ 319,80", "Faltam R$ 179,20 para o próximo brinde!", "2 brindes R$ 299,00" (em rosa, alcançado), "Sandália de Couro Caramelo R$ 499,00"; marcador 1.
   - textos es: "Subtotal $ 319,80", "¡Faltan $ 179,20 para el próximo regalo!", "2 regalos $ 299,00", "Sandalia de Cuero Caramelo $ 499,00".

5. **Recompensa liberada**
   - pt: `/images/conversao/brindes/loja/recompensa-liberada.png`
   - es: `/images/es/conversao/brindes/loja/recompensa-liberada.png`
   - alt pt: Janela Seus presentes com Recompensa liberada! e o botão Escolher meu presente destacado como passo 2
   - alt es: Ventana Tus regalos con ¡Recompensa liberada! y el botón Elegir mi regalo resaltado como paso 2
   - legenda: A janela confirma que a fase 1 foi liberada; o comprador clica em Escolher meu presente (passo 2).
   - textos pt: "Seus presentes", "1/2", "Recompensa liberada! 🎉", "Escolha seu presente. Ele vai grátis no pedido.", "Escolher meu presente", "FASE 1 Compras acima de R$ 299,00 Liberado! Escolha o seu Escolher", "FASE 2 Compras acima de R$ 499,00 Faltam R$ 179,20 Ver".
   - textos es: "Tus regalos", "1/2", "¡Recompensa liberada! 🎉", "Elige tu regalo. Va gratis en el pedido.", "Elegir mi regalo", "¡Liberado! Elige el tuyo", "Elegir", "Faltan $ 179,20".

6. **Escolher o brinde**
   - pt: `/images/conversao/brindes/loja/escolher-o-brinde.png`
   - es: `/images/es/conversao/brindes/loja/escolher-o-brinde.png`
   - alt pt: Tela Escolha sua recompensa com a Bolsa Tiracolo Palha e o Body Canelado Branco, o body destacado como passo 3
   - alt es: Pantalla Elige tu recompensa con el Bolso Bandolera de Paja y el Body Acanalado Blanco, el body resaltado como paso 3
   - legenda: O comprador vê os brindes da fase e toca no que quer levar (passo 3).
   - textos pt: "Escolha sua recompensa", "Compras acima de R$ 299,00", "Toque para escolher. Você leva 1, de graça.", "Bolsa Tiracolo Palha", "Body Canelado Branco", "Vale 1 presente por pedido: escolher aqui troca o que estiver no carrinho.", botão "Escolha um presente acima".
   - textos es: "Elige tu recompensa", "Compras superiores a $ 299,00", "Toca para elegir. Llevas 1, gratis.", "Bolso Bandolera de Paja", "Body Acanalado Blanco", "Vale 1 regalo por pedido: elegir aquí cambia el que esté en el carrito.", "Elige un regalo arriba".

7. **Escolher o tamanho do brinde**
   - pt: `/images/conversao/brindes/loja/escolher-o-tamanho.png`
   - es: `/images/es/conversao/brindes/loja/escolher-o-tamanho.png`
   - alt pt: Tela Escolha a variação do Body Canelado Branco com o tamanho M destacado como passo 4 e o botão Resgatar grátis como passo 5
   - alt es: Pantalla Elige la variante del Body Acanalado Blanco con el talle M resaltado como paso 4 y el botón Canjear gratis como paso 5
   - legenda: Se o brinde tem variação, o comprador escolhe o tamanho (passo 4) e clica em Resgatar grátis (passo 5).
   - textos pt: "Escolha a variação", "Body Canelado Branco", "Tamanho M", "Tamanho: M", opções "P", "M", "G", "Resgatar grátis", "Voltar aos brindes".
   - textos es: "Elige la variante", "Body Acanalado Blanco", "Talle M", "Talle: M", "S", "M", "L", "Canjear gratis", "Volver a los regalos".

8. **Recompensa desbloqueada**
   - pt: `/images/conversao/brindes/loja/recompensa-desbloqueada.png`
   - es: `/images/es/conversao/brindes/loja/recompensa-desbloqueada.png`
   - alt pt: Janela Recompensa desbloqueada! com o selo Grátis, avisando que o Body Canelado Branco já está no carrinho sem custo
   - alt es: Ventana ¡Recompensa desbloqueada! con el sello Gratis, avisando que el Body Acanalado Blanco ya está en el carrito sin costo
   - legenda: Depois do resgate, a janela confirma que o brinde entrou no carrinho de graça.
   - textos pt: "GRÁTIS", "Recompensa desbloqueada!", "Body Canelado Branco já está no seu carrinho, sem custo.", "Continuar comprando".
   - textos es: "GRATIS", "¡Recompensa desbloqueada!", "Body Acanalado Blanco ya está en tu carrito, sin costo.", "Seguir comprando".

9. **Brinde no carrinho**
   - pt: `/images/conversao/brindes/loja/brinde-no-carrinho.png`
   - es: `/images/es/conversao/brindes/loja/brinde-no-carrinho.png`
   - alt pt: Lista do carrinho com 2 Calças Pantalona Preta e o Body Canelado Branco marcado como brinde, com o preço riscado e o selo Grátis
   - alt es: Lista del carrito con 2 Pantalones Palazzo Negro y el Body Acanalado Blanco marcado como regalo, con el precio tachado y el sello Gratis
   - legenda: No carrinho, o brinde aparece com a marca de presente, o preço riscado e o selo Grátis.
   - textos pt: "PRODUTO", "PREÇO", "Calça Pantalona Preta" "Tamanho: M" ×2 "R$ 319,80", "Body Canelado Branco" "🎁 VOCÊ GANHOU ESTE PRODUTO" "Tamanho: M" ×1, "R$ 69,90" riscado, "Grátis", "Remover".
   - textos es: "PRODUCTO", "PRECIO", "Pantalón Palazzo Negro" ×2 "$ 319,80", "Body Acanalado Blanco" "🎁 GANASTE ESTE PRODUCTO" "Talle: M", "$ 69,90" tachado, "Gratis", "Eliminar".

10. **Brinde automático**
    - pt: `/images/conversao/brindes/loja/brinde-automatico.png`
    - es: `/images/es/conversao/brindes/loja/brinde-automatico.png`
    - alt pt: Tela Escolha sua recompensa da meta de R$ 499,00 com a Sandália de Couro Caramelo e o aviso de que o presente entra sozinho no carrinho
    - alt es: Pantalla Elige tu recompensa de la meta de $ 499,00 con la Sandalia de Cuero Caramelo y el aviso de que el regalo entra solo al carrito
    - legenda: Na meta com brinde automático, o presente entra no carrinho sozinho quando o comprador atinge o valor.
    - textos pt: "Escolha sua recompensa", "Compras acima de R$ 499,00", "Este é o presente desta meta. Vai de graça.", "Sandália de Couro Caramelo" (marcada), "Este presente entra sozinho no carrinho quando você atinge a meta.", botão "Selecione: Tamanho".
    - textos es: "Elige tu recompensa", "Compras superiores a $ 499,00", "Este es el regalo de esta meta. Va gratis.", "Sandalia de Cuero Caramelo", "Este regalo entra solo al carrito cuando alcanzas la meta.", "Selecciona: Talle".

11. **Compre e ganhe na vitrine**
    - pt: `/images/conversao/brindes/loja/compre-e-ganhe-na-vitrine.png`
    - es: `/images/es/conversao/brindes/loja/compre-e-ganhe-na-vitrine.png`
    - alt pt: Vitrine com o Vestido Midi Floral marcado com a etiqueta Ganhe um brinde, ao lado de um produto sem a etiqueta
    - alt es: Vitrina con el Vestido Midi Floral marcado con la etiqueta Gana un regalo, junto a un producto sin la etiqueta
    - legenda: O produto da regra compre e ganhe recebe a etiqueta na vitrine; os outros ficam sem.
    - textos pt: "Ganhe um brinde" em Vestido Midi Floral R$ 189,90; Blusa de Linho Off-White R$ 159,90 → R$ 129,90 ("-19%" da loja), sem etiqueta; "Comprar".
    - textos es: "Gana un regalo" en Vestido Midi Floral $ 189,90; Blusa de Lino Blanco Roto $ 159,90 → $ 129,90.

12. **Compre e ganhe na página do produto**
    - pt: `/images/conversao/brindes/loja/compre-e-ganhe-na-pagina-do-produto.png`
    - es: `/images/es/conversao/brindes/loja/compre-e-ganhe-na-pagina-do-produto.png`
    - alt pt: Página do Vestido Midi Floral com a etiqueta Ganhe um brinde e o bloco Compre e ganhe um brinde mostrando a Bolsa Tiracolo Palha
    - alt es: Página del Vestido Midi Floral con la etiqueta Gana un regalo y el bloque Compra y gana un regalo mostrando el Bolso Bandolera de Paja
    - legenda: Na página do produto, o bloco mostra qual brinde vem junto na compra.
    - textos pt: etiqueta "Ganhe um brinde", "COMPRE E GANHE UM BRINDE", "Na compra deste produto, ganhe:", "Bolsa Tiracolo Palha", "Brinde grátis", selo "BRINDE"; R$ 189,90, "Tamanho: P", "Comprar", "Calcular frete".
    - textos es: "Gana un regalo", "COMPRA Y GANA UN REGALO", "En la compra de este producto, gana:", "Bolso Bandolera de Paja", "Regalo gratis", "REGALO"; "Talle: S", "Calcular envío".

13. **Resgatar o brinde do compre e ganhe**
    - pt: `/images/conversao/brindes/loja/compre-e-ganhe-resgatar.png`
    - es: `/images/es/conversao/brindes/loja/compre-e-ganhe-resgatar.png`
    - alt pt: Janela Você ganhou um brinde! com a Bolsa Tiracolo Palha e o botão Resgatar grátis destacado como passo 1
    - alt es: Ventana ¡Ganaste un regalo! con el Bolso Bandolera de Paja y el botón Canjear gratis resaltado como paso 1
    - legenda: Com o produto no carrinho, a janela oferece o brinde; o comprador clica em Resgatar grátis (passo 1).
    - textos pt: "Você ganhou um brinde!", "Adicione ao carrinho, é por nossa conta.", "BRINDE", "Bolsa Tiracolo Palha", "Brinde grátis", "Resgatar grátis".
    - textos es: "¡Ganaste un regalo!", "Agrégalo al carrito, va por nuestra cuenta.", "REGALO", "Bolso Bandolera de Paja", "Regalo gratis", "Canjear gratis".

### Não renderizado

- Prints em celular: nenhum print de brindes no tamanho de celular.
- Formatos limite, surpresa e baú do tesouro, e outros temas além do candy: não fotografados.
- Brinde por frete e metas por quantidade de produtos: não fotografados.
- Brinde no subtotal: a loja de exemplo soma o brinde pelo preço cheio no subtotal (R$ 389,70 com o body de R$ 69,90). Por isso o print 9 mostra só a lista de itens, onde o widget risca o preço e mostra "Grátis".
- Resgate na API (`POST /api/v3/gifts/claim`): não é chamado nesses fluxos; o brinde entra no carrinho pela própria loja.

### Bugs do produto

- `c:\laragon\www\scripts\features\gifts\preact\shared\surface.ts:64-69` (`useJourneyData`): a mensagem da trilha no carrinho usa `cart_next_*` sempre que existe uma próxima meta, antes de olhar `pendingChoice`. Com a fase 1 alcançada e o brinde ainda não escolhido, o carrinho diz "Faltam R$ 179,20 para o próximo brinde!" e nunca "Você desbloqueou um brinde! Escolha o seu" (`cart_choose`). O convite flutuante, no mesmo estado, mostra "VOCÊ CONQUISTOU UM BRINDE!". A checagem de `journey.pendingChoice` deveria vir antes de `left`.

## compre-junto

Ofertas de compre junto da Loja Florescer (dados fictícios). Visual moderno com cores terracota (#8a5a44 / #6f4634, texto branco); as imagens 9 e 10 usam o visual clássico com as cores padrão (rosa). Produto da página: Vestido Midi Floral (R$ 189,90). Ofertas usadas:
- **Kit verão** (exibição em grupo, 10% de desconto, inclui o produto da página): Sandália de Couro Caramelo + Bolsa Tiracolo Palha + Vestido Midi Floral.
- **Sugestões individuais** na página do produto (5% de desconto): Cardigã de Tricô Bege, Camisa de Seda Azul (esgotada) e Bolsa Tiracolo Palha.
- **Complete o look** no carrinho (10% de desconto): Body Canelado Branco, Bolsa Tiracolo Palha e Short Alfaiataria.
Títulos configurados: kit "Compre junto" (es "Comprar juntos"), produto "Quem viu este produto também levou" (es "Quien vio este producto también llevó"), carrinho "Aproveite e leve também" (es "Aprovechá y llevá también"). Na loja em espanhol os valores aparecem em $ (pesos), com os mesmos números.

1. **Kit na página do produto**
   - pt: `/images/conversao/compre-junto/loja/kit-pagina-produto.png`
   - es: `/images/es/conversao/compre-junto/loja/kit-pagina-produto.png`
   - alt pt: Bloco Compre junto abaixo do botão Comprar com sandália, bolsa e vestido, 10% de desconto e total de R$ 494,73
   - alt es: Bloque Comprar juntos debajo del botón Comprar con sandalia, bolso y vestido, 10% de descuento y total de $ 494,73
   - legenda: O kit aparece abaixo do botão Comprar, com os produtos, o desconto e o preço do conjunto. Destaque 1 em Adicionar ao carrinho.
   - textos pt: "Compre junto", "Sandália de Couro Caramelo + Bolsa Tiracolo Palha + Vestido Midi Floral", "10% de desconto", "R$ 494,73", riscado "R$ 599,70", botão "Adicionar ao carrinho".
   - textos es: "Comprar juntos", "Sandalia de Cuero Caramelo + Bolso Bandolera de Paja + Vestido Midi Floral", "10% descuento", "$ 494,73", "$ 599,70", "Añadir al carrito".

2. **Escolher as variações do kit**
   - pt: `/images/conversao/compre-junto/loja/kit-escolher-variacoes.png`
   - es: `/images/es/conversao/compre-junto/loja/kit-escolher-variacoes.png`
   - alt pt: Janela Compre junto com um seletor de tamanho para cada produto do kit e o botão Comprar com 10% de desconto
   - alt es: Ventana Comprar juntos con un selector de talle para cada producto del kit y el botón Comprar con 10% descuento
   - legenda: Na janela do kit, o cliente escolhe a variação de cada produto antes de comprar. Destaque 2 no botão de compra.
   - textos pt: "Compre junto", "Escolha as diferentes opções de cada produto e adicione-as ao seu carrinho.", "Sandália de Couro Caramelo" R$ 199,90 (de R$ 249,90) "Tamanho" 35, "Bolsa Tiracolo Palha" R$ 159,90 "Tamanho" Único, "Vestido Midi Floral" R$ 189,90 "Tamanho: P" P, total "R$ 494,73" (de "R$ 599,70"), botão "Comprar com 10% de desconto".
   - textos es: "Comprar juntos", "Elige las distintas opciones de cada producto y añádelas al carrito.", "Talle" 35 / Único / "Talle: S" S, "$ 494,73" (de "$ 599,70"), "Comprar con 10% descuento".

3. **Kit adicionado ao carrinho**
   - pt: `/images/conversao/compre-junto/loja/kit-adicionado-mini-carrinho.png`
   - es: `/images/es/conversao/compre-junto/loja/kit-adicionado-mini-carrinho.png`
   - alt pt: Carrinho lateral com os três produtos do kit, cada um com preço com desconto, preço original riscado e selo -10%
   - alt es: Carrito lateral con los tres productos del kit, cada uno con precio con descuento, precio original tachado y sello -10%
   - legenda: Os produtos do kit entram no carrinho com o desconto aplicado em cada item.
   - textos pt: "Carrinho de compras", "Sandália de Couro Caramelo" Tamanho: 35 "R$ 179,91" (de R$ 199,90) "-10%", "Bolsa Tiracolo Palha" Tamanho: Único "R$ 143,91" (de R$ 159,90) "-10%", "Vestido Midi Floral" Tamanho: P "R$ 170,91" (de R$ 189,90) "-10%", "Aproveite e leve também" "1 de 3", "Subtotal R$ 549,70", "Total R$ 549,70".
   - textos es: "Carrito de compras", "$ 179,91" "$ 143,91" "$ 170,91" con "-10%", "Talle: 35/Único/S", "Aprovechá y llevá también", "Subtotal $ 549,70".

4. **Sugestões individuais na página do produto**
   - pt: `/images/conversao/compre-junto/loja/sugestoes-pagina-produto.png`
   - es: `/images/es/conversao/compre-junto/loja/sugestoes-pagina-produto.png`
   - alt pt: Lista Quem viu este produto também levou com cardigã, camisa esgotada e bolsa, cada um com preço com desconto e botão próprio
   - alt es: Lista Quien vio este producto también llevó con cárdigan, camisa agotada y bolso, cada uno con precio con descuento y botón propio
   - legenda: No modo individual, cada produto tem o próprio botão; produto com variações pede para escolher, e esgotado aparece indisponível. Destaque 1 em Escolher a variação.
   - textos pt: "Quem viu este produto também levou", "Cardigã de Tricô Bege" R$ 142,41 (de R$ 149,90) "Escolher a variação", "Camisa de Seda Azul" R$ 170,91 (de R$ 179,90) "Produto indisponível", "Bolsa Tiracolo Palha" R$ 151,91 (de R$ 159,90) "Adicionar ao carrinho".
   - textos es: "Quien vio este producto también llevó", "Cárdigan de Punto Beige" $ 142,41 "Elegir la variante", "Camisa de Seda Azul" $ 170,91 "Producto no disponible", "Bolso Bandolera de Paja" $ 151,91 "Añadir al carrito".

5. **Escolher o tamanho de uma sugestão**
   - pt: `/images/conversao/compre-junto/loja/sugestao-escolher-tamanho.png`
   - es: `/images/es/conversao/compre-junto/loja/sugestao-escolher-tamanho.png`
   - alt pt: Janela do Cardigã de Tricô Bege com foto, preço com desconto, tamanho M selecionado e botão Adicionar ao carrinho
   - alt es: Ventana del Cárdigan de Punto Beige con foto, precio con descuento, talle M seleccionado y botón Añadir al carrito
   - legenda: Ao clicar em Escolher a variação, abre uma janela para selecionar o tamanho e adicionar. Destaques 2 (tamanho M) e 3 (Adicionar ao carrinho).
   - textos pt: "Cardigã de Tricô Bege", "R$ 142,41", riscado "R$ 149,90", "Tamanho: M", opções P, M, G, "Adicionar ao carrinho".
   - textos es: "Cárdigan de Punto Beige", "$ 142,41", "$ 149,90", "Talle: M", opciones S, M, L, "Añadir al carrito".

6. **Ofertas na página do carrinho**
   - pt: `/images/conversao/compre-junto/loja/ofertas-no-carrinho.png`
   - es: `/images/es/conversao/compre-junto/loja/ofertas-no-carrinho.png`
   - alt pt: Resumo do carrinho com o carrossel Aproveite e leve também mostrando a Bolsa Tiracolo Palha por R$ 143,91
   - alt es: Resumen del carrito con el carrusel Aprovechá y llevá también que muestra el Bolso Bandolera de Paja por $ 143,91
   - legenda: No carrinho, as ofertas aparecem num carrossel abaixo do subtotal. Destaque 1 em Adicionar ao carrinho.
   - textos pt: carrinho com Vestido Midi Floral (M); "Subtotal R$ 189,90", "Aproveite e leve também", "1 de 3", "Bolsa Tiracolo Palha" "R$ 143,91" (de R$ 159,90), "Adicionar ao carrinho", "Total R$ 189,90", "Iniciar compra", "Continuar comprando".
   - textos es: "Subtotal $ 189,90", "Aprovechá y llevá también", "1 de 3", "Bolso Bandolera de Paja" "$ 143,91" ($ 159,90), "Añadir al carrito", "Seguir comprando".

7. **Oferta adicionada com desconto**
   - pt: `/images/conversao/compre-junto/loja/oferta-adicionada-com-desconto.png`
   - es: `/images/es/conversao/compre-junto/loja/oferta-adicionada-com-desconto.png`
   - alt pt: Página do carrinho com a Bolsa Tiracolo Palha adicionada por R$ 143,91 com selo -10% e subtotal de R$ 349,80
   - alt es: Página del carrito con el Bolso Bandolera de Paja agregado por $ 143,91 con sello -10% y subtotal de $ 349,80
   - legenda: A oferta entra no carrinho com o preço com desconto e o selo do desconto; o carrossel passa para a próxima oferta.
   - textos pt: "Vestido Midi Floral" Tamanho: M R$ 189,90; "Bolsa Tiracolo Palha" Tamanho: Único "R$ 143,91" (de R$ 159,90) "-10%"; "Subtotal R$ 349,80"; carrossel "Body Canelado Branco" "R$ 62,91" (de R$ 69,90) "Escolher a variação"; "Total R$ 349,80".
   - textos es: "Bolso Bandolera de Paja" "$ 143,91" "-10%", "Subtotal $ 349,80", "Body Acanalado Blanco" "$ 62,91" "Elegir la variante", "Total $ 349,80".

8. **Ofertas no carrinho lateral**
   - pt: `/images/conversao/compre-junto/loja/ofertas-no-mini-carrinho.png`
   - es: `/images/es/conversao/compre-junto/loja/ofertas-no-mini-carrinho.png`
   - alt pt: Carrinho lateral com o Vestido Midi Floral e, abaixo, a oferta Body Canelado Branco por R$ 62,91 com o botão Escolher a variação
   - alt es: Carrito lateral con el Vestido Midi Floral y, debajo, la oferta Body Acanalado Blanco por $ 62,91 con el botón Elegir la variante
   - legenda: As ofertas do carrinho também aparecem no carrinho lateral, logo abaixo dos produtos.
   - textos pt: "Carrinho de compras", "Vestido Midi Floral" Tamanho: M R$ 189,90, "Aproveite e leve também" "1 de 3", "Body Canelado Branco" "R$ 62,91" (de R$ 69,90) "Escolher a variação", "Subtotal R$ 189,90", "Iniciar compra", "Ver carrinho".
   - textos es: "Carrito de compras", "Aprovechá y llevá también", "Body Acanalado Blanco" "$ 62,91" "Elegir la variante", "Ver carrito".

9. **Visual clássico na página do produto**
   - pt: `/images/conversao/compre-junto/loja/visual-classico-pagina-produto.png`
   - es: `/images/es/conversao/compre-junto/loja/visual-classico-pagina-produto.png`
   - alt pt: Kit no visual clássico com as três fotos, preço de R$ 494,73 em vermelho e botão rosa Comprar os 3 produtos
   - alt es: Kit con el estilo clásico con las tres fotos, precio de $ 494,73 en rojo y botón rosa Comprar los 3 productos
   - legenda: No visual clássico, o kit ganha um card com o preço em destaque e o botão Comprar os 3 produtos.
   - textos pt: "Compre junto", "Sandália de Couro Caramelo + Bolsa Tiracolo Palha + Vestido Midi Floral", riscado "R$ 599,70", "R$ 494,73", "COMPRAR OS 3 PRODUTOS".
   - textos es: "Comprar juntos", "$ 599,70", "$ 494,73", "COMPRAR LOS 3 PRODUCTOS".

10. **Visual clássico no carrinho**
   - pt: `/images/conversao/compre-junto/loja/visual-classico-carrinho.png`
   - es: `/images/es/conversao/compre-junto/loja/visual-classico-carrinho.png`
   - alt pt: Ofertas do carrinho no visual clássico, em grade com três produtos, preços com desconto e botões rosa Comprar
   - alt es: Ofertas del carrito con el estilo clásico, en cuadrícula con tres productos, precios con descuento y botones rosa Comprar
   - legenda: No visual clássico, as ofertas do carrinho aparecem lado a lado em grade.
   - textos pt: "Aproveite e leve também", "Body Canelado..." R$ 62,91 (de R$ 69,90), "Bolsa Tiracolo..." R$ 143,91 (de R$ 159,90), "Short Alfaiataria..." R$ 89,91 (de R$ 99,90), botões "COMPRAR".
   - textos es: "Aprovechá y llevá también", "Body Acanalado..." $ 62,91, "Bolso Bandolera d..." $ 143,91, "Short Sastrero..." $ 89,91, "COMPRAR".

11. **Ofertas no carrinho lateral, no celular**
   - pt: `/images/conversao/compre-junto/loja/ofertas-mini-carrinho-celular.png`
   - es: `/images/es/conversao/compre-junto/loja/ofertas-mini-carrinho-celular.png`
   - alt pt: Carrinho lateral no celular com o Vestido Midi Floral e a oferta Body Canelado Branco por R$ 62,91
   - alt es: Carrito lateral en el celular con el Vestido Midi Floral y la oferta Body Acanalado Blanco por $ 62,91
   - legenda: No celular, as ofertas aparecem no carrinho lateral do mesmo jeito, uma por vez no carrossel.
   - textos pt: "Carrinho de compras", "Vestido Midi Floral" Tamanho: M R$ 189,90, "Aproveite e leve também" "1 de 3", "Body Canelado Branco" "R$ 62,91" (de R$ 69,90) "Escolher a variação", "Subtotal R$ 189,90", "Total R$ 189,90".
   - textos es: "Carrito de compras", "Talle: M", "Aprovechá y llevá también", "Body Acanalado Blanco" "$ 62,91" "Elegir la variante", "Total $ 189,90".

### Não renderizado

- Descrição da oferta (`description`) e oferta sem desconto: não fotografadas.
- Na imagem 7, o botão "Escolher a variação" do carrossel aparece um pouco mais claro: o print é tirado logo depois de o carrossel avançar para a próxima oferta.

### Bugs do produto

1. O seletor de variações do kit lê `v?.[langCode]` e `attribute[langCode]` sem normalizar nem ter fallback. Com `LS.langCode` regional ("pt_BR", "es_AR", formato documentado em `packages/shared/usePrice.ts`), os selects ficam em branco e o nome do atributo some. `c:\laragon\www\scripts\features\offers\preact\components\VariantSelector.tsx:24` e `:40`. Relacionado: `resolveValue` só cai para `pt`, nunca para o idioma base (`es_AR` → `es`), então no espanhol aparecem os valores em português. `c:\laragon\www\scripts\features\offers\core\variants.ts:23`. Os prints contornam isso com chaves regionais nos dados fictícios.
2. O preço do produto principal no kit depende de `price_number_raw` (centavos) em `data-variants`; sem esse campo o produto vale 0 e o kit mostra "Produto indisponível". `c:\laragon\www\scripts\features\offers\preact\productVariants.ts:23`. A loja fictícia não tem o campo; os prints o injetam antes de os scripts carregarem.

## avaliacoes

Avaliações da Loja Florescer usadas nos prints (dados fictícios). Cores do widget: roxo #7C3AED. Produto principal: Vestido Midi Floral, nota 4.8 com 14 avaliações. Características avaliadas: Conforto, Tamanho e Qualidade do tecido (es: Comodidad, Talle, Calidad de la tela). Cupom de agradecimento: AVALIEI10, 10% de desconto. Na loja em espanhol os preços aparecem em $ (pesos).

1. **Estrelas nos cards da vitrine**
   - pt: `/images/conversao/avaliacoes/loja/estrelas-nos-cards-da-vitrine.png`
   - es: `/images/es/conversao/avaliacoes/loja/estrelas-nos-cards-da-vitrine.png`
   - alt pt: Vitrine da loja com estrelas e quantidade de avaliações abaixo do nome de cada produto, como Vestido Midi Floral com 14 avaliações
   - alt es: Vitrina de la tienda con estrellas y cantidad de evaluaciones debajo del nombre de cada producto, como Vestido Midi Floral con 14 evaluaciones
   - legenda: As estrelas e o número de avaliações aparecem nos cards da vitrine, logo abaixo do nome do produto.
   - textos pt: "Vestido Midi Floral" ★★★★★ "(14)", "Blusa de Linho Off-White" "(9)", "Calça Pantalona Preta" "(21)", "Saia Plissada Rosé" "(6)", botões "Comprar". Destaque 1 no primeiro card.
   - textos es: "Vestido Midi Floral" "(14)", "Blusa de Lino Blanco Roto" "(9)", "Pantalón Palazzo Negro" "(21)", "Falda Plisada Rosa" "(6)", "$ 189,90", "6 cuotas de $ 31,65 sin interés", "Comprar".

2. **Resumo da nota abaixo do título**
   - pt: `/images/conversao/avaliacoes/loja/resumo-de-nota-abaixo-do-titulo.png`
   - es: `/images/es/conversao/avaliacoes/loja/resumo-de-nota-abaixo-do-titulo.png`
   - alt pt: Página do Vestido Midi Floral com cinco estrelas e 14 avaliações logo abaixo do título, antes do preço
   - alt es: Página del Vestido Midi Floral con cinco estrellas y 14 evaluaciones justo debajo del título, antes del precio
   - legenda: Na página do produto, o resumo da nota fica abaixo do título e leva até a lista de avaliações.
   - textos pt: "Vestido Midi Floral", ★★★★★ "(14)" com seta, "R$ 189,90", "6x de R$ 31,65 sem juros", "R$ 180,41 no Pix". Destaque 1 no resumo.
   - textos es: "Vestido Midi Floral", ★★★★★ "(14)", "$ 189,90", "6 cuotas de $ 31,65 sin interés", "$ 180,41 con transferencia".

3. **Lista de avaliações com fotos**
   - pt: `/images/conversao/avaliacoes/loja/lista-de-avaliacoes-com-fotos.png`
   - es: `/images/es/conversao/avaliacoes/loja/lista-de-avaliacoes-com-fotos.png`
   - alt pt: Bloco Avaliações do produto com nota 4.8 de 14 avaliações, distribuição por estrelas, avaliação de características e cards de clientes com foto, data e comentário
   - alt es: Bloque Evaluaciones del producto con nota 4.8 de 14 evaluaciones, distribución por estrellas, evaluación de características y tarjetas de clientes con foto, fecha y comentario
   - legenda: A lista mostra a nota média, a distribuição por estrelas, as notas das características e as avaliações com fotos.
   - textos pt: "Avaliações do produto", "Adicionar avaliação", "Ordenar", "4.8", "14 avaliações", barras de 5 a 1 estrela, "Avaliação de características", "Conforto", "Tamanho", "Qualidade do tecido", cards "Pedro G." (17 de novembro, 2026), "Vinícius M." (13 de novembro, 2026), "Larissa G.", "Gustavo B.".
   - textos es: "Evaluaciones del producto", "Agregar evaluación", "Ordenar", "4.8", "14 evaluaciones", "Evaluación de características", "Comodidad", "Talle", "Calidad de la tela", "Pedro G." "17 de noviembre, 2026" "La tela es liviana y la caída quedó perfecta. ¡Lo usé en un casamiento de día y recibí muchos elogios!", "Vinícius M." "13 de noviembre, 2026", "Larissa G." "09 de noviembre, 2026", "Gustavo B." "28 de octubre, 2026".

4. **Botão Ver mais avaliações**
   - pt: `/images/conversao/avaliacoes/loja/botao-ver-mais-avaliacoes.png`
   - es: `/images/es/conversao/avaliacoes/loja/botao-ver-mais-avaliacoes.png`
   - alt pt: Final da lista de avaliações com o botão Ver mais para carregar as próximas avaliações
   - alt es: Final de la lista de evaluaciones con el botón Ver más para cargar las siguientes evaluaciones
   - legenda: O botão Ver mais carrega a próxima página de avaliações sem sair do produto.
   - textos pt: "Gabriela M." "05 de novembro, 2026" 4 estrelas "Muito confortável, dá para usar o dia todo. Só achei um pouco comprido para a minha altura.", "Rafaela N." "01 de novembro, 2026" "Qualidade excelente, costura bem-feita. Vale cada centavo.", botão "Ver mais" (destaque 1).
   - textos es: botón "Ver más", comentarios equivalentes en español.

5. **Detalhe de uma avaliação**
   - pt: `/images/conversao/avaliacoes/loja/detalhe-de-uma-avaliacao.png`
   - es: `/images/es/conversao/avaliacoes/loja/detalhe-de-uma-avaliacao.png`
   - alt pt: Janela com a avaliação de Pedro G. aberta: foto do produto, cinco estrelas, data, comentário, notas das características e botões Anterior e Próximo
   - alt es: Ventana con la evaluación de Pedro G. abierta: foto del producto, cinco estrellas, fecha, comentario, notas de las características y botones Anterior y Siguiente
   - legenda: Ao clicar numa avaliação, o comprador vê a foto ampliada, o comentário completo e as notas das características.
   - textos pt: "Pedro G.", "17 de novembro de 2026", "Tecido levinho e o caimento ficou perfeito. Usei num casamento de dia e recebi muitos elogios!", "Avaliação de características", "Conforto", "Tamanho", "Qualidade do tecido", "1 / 1", "Anterior", "Próximo".
   - textos es: "Pedro G.", "17 de noviembre de 2026", "Evaluación de características", "Comodidad", "Talle", "Calidad de la tela", "Anterior", "Siguiente".

6. **Formulário, passo 1: nota**
   - pt: `/images/conversao/avaliacoes/loja/formulario-passo-1-nota.png`
   - es: `/images/es/conversao/avaliacoes/loja/formulario-passo-1-nota.png`
   - alt pt: Primeiro passo do formulário de avaliação, Como você avalia esse item?, com a opção Ótimo de cinco estrelas selecionada e o botão Próximo
   - alt es: Primer paso del formulario de evaluación, ¿Cómo evalúas este artículo?, con la opción Excelente de cinco estrellas seleccionada y el botón Siguiente
   - legenda: No primeiro passo, o cliente escolhe a nota de 1 a 5 estrelas.
   - textos pt: "Como você avalia esse item?", "Ótimo", "Muito bom", "Bom", "Razoável", "Ruim", "Fechar", "Próximo". Destaques 1 (Ótimo) e 2 (Próximo).
   - textos es: "¿Cómo evalúas este artículo?", "Excelente", "Cerrar", "Siguiente".

7. **Formulário, passo 2: comentário**
   - pt: `/images/conversao/avaliacoes/loja/formulario-passo-2-comentario.png`
   - es: `/images/es/conversao/avaliacoes/loja/formulario-passo-2-comentario.png`
   - alt pt: Segundo passo do formulário, O que você achou do produto?, com o comentário preenchido e o contador de 82 de 250 caracteres
   - alt es: Segundo paso del formulario con el comentario completado y el contador de caracteres sobre 250
   - legenda: No segundo passo, o cliente escreve o comentário, com até 250 caracteres.
   - textos pt: "O que você achou do produto?", "Amei o vestido! O tecido é leve, o caimento é lindo e o tamanho M serviu certinho.", "Máximo de 250 caracteres", "82/250", "Anterior", "Próximo".
   - textos es: "¡Me encantó el vestido! La tela es liviana, la caída es hermosa y el talle M me quedó justo.", "Anterior", "Siguiente".

8. **Formulário, passo 3: fotos e vídeos**
   - pt: `/images/conversao/avaliacoes/loja/formulario-passo-3-fotos.png`
   - es: `/images/es/conversao/avaliacoes/loja/formulario-passo-3-fotos.png`
   - alt pt: Terceiro passo do formulário, Compartilhe fotos e vídeos do seu produto, com o botão Enviar fotos e vídeos
   - alt es: Tercer paso del formulario para compartir fotos y videos del producto, con el botón para enviarlos
   - legenda: No terceiro passo, o cliente pode enviar fotos e vídeos do produto; o passo é opcional.
   - textos pt: "Compartilhe fotos e vídeos do seu produto", "Ao compartilhar, você ajuda outras pessoas na decisão de compra", "Enviar fotos e vídeos", "Anterior", "Próximo".
   - textos es: equivalentes en español, "Anterior", "Siguiente".

9. **Formulário, passo 4: características**
   - pt: `/images/conversao/avaliacoes/loja/formulario-passo-4-caracteristicas.png`
   - es: `/images/es/conversao/avaliacoes/loja/formulario-passo-4-caracteristicas.png`
   - alt pt: Quarto passo do formulário, Avalie detalhes do produto, com cinco estrelas em Conforto, Tamanho e Qualidade do tecido
   - alt es: Cuarto paso del formulario con cinco estrellas en Comodidad, Talle y Calidad de la tela
   - legenda: No quarto passo, o cliente dá nota a cada característica configurada para o produto.
   - textos pt: "Avalie detalhes do produto", "Conforto", "Tamanho", "Qualidade do tecido", "Anterior", "Próximo".
   - textos es: "Comodidad", "Talle", "Calidad de la tela", "Anterior", "Siguiente".

10. **Formulário, passo 5: dados do cliente**
    - pt: `/images/conversao/avaliacoes/loja/formulario-passo-5-seus-dados.png`
    - es: `/images/es/conversao/avaliacoes/loja/formulario-passo-5-seus-dados.png`
    - alt pt: Último passo do formulário com nome, e-mail e telefone da cliente preenchidos e o botão para enviar a avaliação
    - alt es: Último paso del formulario, Sobre ti, con nombre, e-mail y teléfono de la clienta completados y el botón Siguiente
    - legenda: No último passo, o cliente informa nome, e-mail e telefone e envia a avaliação.
    - textos pt: "Mariana Almeida", "mariana.almeida@exemplo.com", "BR (11) 90000-1234", aviso de termos e política de privacidade, "Anterior", "Próximo" (destaque 1).
    - textos es: "Sobre ti", "Mariana Almeida", "mariana.almeida@exemplo.com", "BR (11) 90000-1234", "Al enviar, reconozco los términos y la política de privacidad, y que mi reseña será publicada y compartida en línea", "Anterior", "Siguiente" (destaque 1).

11. **Avaliação concluída com cupom**
    - pt: `/images/conversao/avaliacoes/loja/avaliacao-concluida-com-cupom.png`
    - es: `/images/es/conversao/avaliacoes/loja/avaliacao-concluida-com-cupom.png`
    - alt pt: Tela Sua avaliação foi concluída! com o cupom AVALIEI10 de 10% de desconto para a próxima compra
    - alt es: Pantalla ¡Tu evaluación ha sido completada! con el cupón AVALIEI10 de 10% de descuento para la próxima compra
    - legenda: Depois de enviar, o cliente recebe na hora o cupom de agradecimento.
    - textos pt: "Sua avaliação foi concluída!", "Obrigado por avaliar. Como forma de agradecimento, liberamos um cupom exclusivo para sua próxima compra.", "AVALIEI10", "10% de desconto", "Este cupom é de uso único.", "Fique de olho na sua caixa de entrada para aproveitar o desconto na sua próxima compra.", "Fechar".
    - textos es: "¡Tu evaluación ha sido completada!", "Gracias por evaluar. Como forma de agradecimiento, hemos liberado un cupón exclusivo para tu próxima compra.", "AVALIEI10", "10% de descuento", "Este cupón es de uso único.", "Revisa tu bandeja de entrada para aprovechar el descuento en tu próxima compra.", "Cerrar".

12. **Produto sem avaliações**
    - pt: `/images/conversao/avaliacoes/loja/produto-sem-avaliacoes.png`
    - es: `/images/es/conversao/avaliacoes/loja/produto-sem-avaliacoes.png`
    - alt pt: Produto ainda sem avaliações com o convite Ganhe descontos avaliando este produto e o botão Avaliar e ganhar desconto
    - alt es: Producto todavía sin evaluaciones con la invitación a ganar descuentos evaluándolo y el botón para evaluar
    - legenda: Quando o produto ainda não tem avaliações, o bloco convida o cliente a ser o primeiro e ganhar desconto.
    - textos pt: "Ganhe descontos avaliando este produto", "Compartilhe sua experiência e receba um cupom exclusivo para sua próxima compra.", "Avaliar e ganhar desconto" (destaque 1).
    - textos es: equivalentes en español.

13. **Depoimentos acima do rodapé**
    - pt: `/images/conversao/avaliacoes/loja/depoimentos-acima-do-rodape.png`
    - es: `/images/es/conversao/avaliacoes/loja/depoimentos-acima-do-rodape.png`
    - alt pt: Carrossel de depoimentos Quem comprou, recomenda na página inicial, com avaliações de Mariana S., Larissa G. e Paula O. acima do rodapé
    - alt es: Carrusel de testimonios Quien compró, recomienda en la página de inicio, con evaluaciones de Mariana S., Larissa G. y Paula O. encima del pie de página
    - legenda: Os depoimentos reúnem avaliações de vários produtos num carrossel na página inicial.
    - textos pt: "Quem comprou, recomenda", "Avaliações reais de clientes da Loja Florescer", "Mariana S." "Chegou antes do prazo e bem embalado. O taman…", "Larissa G." "A estampa é ainda mais bonita pessoalmente. Já quero em outra cor.", "Paula O." "Muito confortável, dá para usar o dia todo. Só achei…", "Ler mais".
    - textos es: "Quien compró, recomienda", "Opiniones reales de clientes de Loja Florescer", "Llegó antes de lo previsto y bien embalado. El talle M…", "El estampado es todavía más lindo en persona. Ya lo quiero en otro color.", "Leer más".

14. **Avaliações no celular**
    - pt: `/images/conversao/avaliacoes/loja/avaliacoes-no-celular.png`
    - es: `/images/es/conversao/avaliacoes/loja/avaliacoes-no-celular.png`
    - alt pt: Bloco de avaliações na tela do celular com nota 4.8, 14 avaliações, distribuição por estrelas e notas das características
    - alt es: Bloque de evaluaciones en la pantalla del celular con nota 4.8, 14 evaluaciones, distribución por estrellas y notas de las características
    - legenda: No celular, o bloco de avaliações se reorganiza em uma coluna.
    - textos pt: "Avaliações do produto", "Adicionar avaliação", "Ordenar", "4.8", "14 avaliações", "Avaliação de características", "Conforto", "Tamanho", "Qualidade do tecido".
    - textos es: "Evaluaciones del producto", "Agregar evaluación", "Ordenar", "14 evaluaciones".

### Não renderizado

- Envio real de fotos e vídeos no passo 3: o print mostra o passo vazio, sem arquivo enviado.
- Ordenação aberta (menu de Ordenar) e filtro por estrelas: não fotografados.
- Cashback como recompensa da avaliação: o mock devolve só cupom.
- Avaliação pedida por e-mail/WhatsApp depois da compra (link direto para o formulário): fora da loja.
- Os prints do bloco de avaliações movem a descrição do produto para uma faixa de largura total abaixo da página do produto. No tema da loja de exemplo, a descrição fica na coluna da direita e o bloco ficaria estreito. Os cards da lista ficam como na loja real.
- No print em pt, `LS.langCode` é trocado de `pt_BR` para `pt` para contornar o bug de datas descrito abaixo.

### Bugs do produto

- `packages/shared/useDate.ts:49-50`: `MONTHS[lang] ?? MONTHS.es`. A tabela só tem as chaves `pt` e `es`. Se `getLang()` (Nuvemshop: `packages/integrations/nuvemshop/adapter.ts:21-23`, que devolve `LS.langCode`) retornar `pt_BR`, as datas dos cards de avaliação saem com os meses em espanhol numa loja em português ("17 de noviembre, 2026"). Reproduzido com a loja de exemplo, que publica `pt_BR`. O modal de detalhe formata certo ("17 de novembro de 2026"). Vale confirmar qual `langCode` a Nuvemshop publica de fato.

## avise-me

Avise-me da Loja Florescer usado nos prints (dados fictícios). Produto com variação esgotada: Vestido Midi Floral, tamanho G (es: talle L). Produto esgotado por inteiro: Camisa de Seda Azul. Botão com ícone de sino, cor #2B2622 e cantos de 10px. O formulário pede nome, WhatsApp e e-mail. Contato usado: Juliana Costa, (11) 9 0000-4321, juliana.costa@exemplo.com.

1. **Botão Avise-me na variação esgotada**
   - pt: `/images/conversao/avise-me/loja/botao-avise-me-no-tamanho-esgotado.png`
   - es: `/images/es/conversao/avise-me/loja/botao-avise-me-no-tamanho-esgotado.png`
   - alt pt: Página do Vestido Midi Floral com o tamanho G esgotado selecionado, o botão de compra indisponível e o botão Avise-me quando chegar logo abaixo
   - alt es: Página del Vestido Midi Floral con el talle L agotado seleccionado, el botón de compra sin stock y el botón Avísame cuando llegue debajo
   - legenda: Quando o comprador escolhe uma variação esgotada, o botão Avise-me aparece abaixo do botão de compra.
   - textos pt: "Vestido Midi Floral", "R$ 189,90", "6x de R$ 31,65 sem juros", "R$ 180,41 no Pix", "Tamanho: G", "P", "M", "G" riscado, "Sem estoque", "Avise-me quando chegar". Destaques 1 (tamanho G) e 2 (botão Avise-me).
   - textos es: "Vestido Midi Floral", "$ 189,90", "6 cuotas de $ 31,65 sin interés", "$ 180,41 con transferencia", "Talle: L", "S", "M", "L" tachado, "Sin stock", "Avísame cuando llegue".

2. **Formulário do Avise-me**
   - pt: `/images/conversao/avise-me/loja/formulario-avise-me.png`
   - es: `/images/es/conversao/avise-me/loja/formulario-avise-me.png`
   - alt pt: Janela Avise-me quando chegar com o produto e a variação G, a mensagem da loja e os campos de nome, WhatsApp e e-mail preenchidos
   - alt es: Ventana Avísame cuando llegue con el producto y la variación L, el mensaje de la tienda y los campos de nombre, WhatsApp y e-mail completados
   - legenda: No formulário, o comprador deixa nome, WhatsApp e e-mail para ser avisado quando o produto voltar.
   - textos pt: "Avise-me quando chegar", "Vestido Midi Floral", "Variação: G", "Deixe seu contato e avisamos assim que o produto voltar ao estoque.", "Juliana Costa", "(11) 9 0000-4321", "juliana.costa@exemplo.com", "Cancelar", "Enviar" (destaque 1).
   - textos es: "Avísame cuando llegue", "Vestido Midi Floral", "Variación: L", "Dejanos tu contacto y te avisamos cuando el producto vuelva a estar disponible.", "Juliana Costa", "(11) 9 0000-4321", "juliana.costa@exemplo.com", "Cancelar", "Enviar".

3. **Aviso de campo inválido**
   - pt: `/images/conversao/avise-me/loja/aviso-de-campo-invalido.png`
   - es: `/images/es/conversao/avise-me/loja/aviso-de-campo-invalido.png`
   - alt pt: Formulário do Avise-me com o nome Ju e o aviso em vermelho Os campos devem ter pelo menos 3 caracteres
   - alt es: Formulario de Avísame con el nombre Ju y el aviso en rojo de que los campos deben tener al menos 3 caracteres
   - legenda: Se algum campo tiver menos de 3 caracteres, o formulário mostra um aviso e não envia.
   - textos pt: "Ju", "(11) 9 0000-4321", "juliana.costa@exemplo.com", "Os campos devem ter pelo menos 3 caracteres.", "Cancelar", "Enviar".
   - textos es: "Ju", "(11) 9 0000-4321", "juliana.costa@exemplo.com", "Los campos deben tener al menos 3 caracteres.", "Cancelar", "Enviar".

4. **Pedido de aviso confirmado**
   - pt: `/images/conversao/avise-me/loja/pedido-de-aviso-confirmado.png`
   - es: `/images/es/conversao/avise-me/loja/pedido-de-aviso-confirmado.png`
   - alt pt: Confirmação Pedido realizado com sucesso, com a mensagem de que a cliente vai receber um e-mail e uma mensagem no WhatsApp quando o produto chegar
   - alt es: Confirmación del pedido de aviso, con el mensaje de que la clienta recibirá un e-mail y un mensaje de WhatsApp cuando llegue el producto
   - legenda: Depois de enviar, o comprador vê a confirmação com a mensagem configurada pela loja.
   - textos pt: "Pedido realizado com sucesso.", "Pronto! Você vai receber um e-mail e uma mensagem no WhatsApp quando o produto chegar.", "Fechar".
   - textos es: "Solicitud realizada con éxito.", "¡Listo! Vas a recibir un correo y un mensaje de WhatsApp cuando el producto llegue.", "Cerrar".

5. **Botão Avise-me no card esgotado**
   - pt: `/images/conversao/avise-me/loja/botao-avise-me-no-card-esgotado.png`
   - es: `/images/es/conversao/avise-me/loja/botao-avise-me-no-card-esgotado.png`
   - alt pt: Vitrine com a Camisa de Seda Azul esgotada e o botão Avise-me quando chegar no lugar do botão de compra
   - alt es: Vitrina con la Camisa de Seda Azul agotada y el botón Avísame cuando llegue en el card del producto
   - legenda: Na vitrine, produtos esgotados ganham o botão Avise-me no próprio card.
   - textos pt: "Macacão Jeans" "R$ 219,90", "Camisa de Seda Azul" "R$ 179,90" "6x de R$ 29,98 sem juros", selo "Esgotado", "Avise-me quando chegar" (destaque 1), botão do tema "Esgotado", "Cardigã de Tricô Bege" "R$ 149,90", "Short Alfaiataria Verde" "R$ 99,90", "Comprar".
   - textos es: "Mono de Jean" "$ 219,90", "Camisa de Seda Azul" "$ 179,90" "6 cuotas de $ 29,98 sin interés", sello "Agotado", "Avísame cuando llegue", botón del tema "Agotado", "Cárdigan de Punto Beige", "Short Sastrero Verde", "Comprar".

6. **Formulário aberto pelo card**
   - pt: `/images/conversao/avise-me/loja/formulario-aberto-pelo-card.png`
   - es: `/images/es/conversao/avise-me/loja/formulario-aberto-pelo-card.png`
   - alt pt: Formulário Avise-me quando chegar aberto a partir da vitrine, com a Camisa de Seda Azul
   - alt es: Formulario Avísame cuando llegue abierto desde la vitrina, con la Camisa de Seda Azul
   - legenda: Pelo card, o formulário abre com o produto da vitrine, sem o comprador sair da página.
   - textos pt: "Avise-me quando chegar", "Camisa de Seda Azul", "Deixe seu contato e avisamos assim que o produto voltar ao estoque.", campos de nome, WhatsApp e e-mail, "Cancelar", "Enviar".
   - textos es: "Avísame cuando llegue", "Camisa de Seda Azul", "Dejanos tu contacto y te avisamos cuando el producto vuelva a estar disponible.", "Cancelar", "Enviar".

### Não renderizado

- Botão só com texto, sem ícone (`button_icon` desligado), e formulário sem WhatsApp (`form_request_whatsapp` desligado): fotografado só com ícone e WhatsApp.
- O e-mail e a mensagem de WhatsApp que o cliente recebe quando o produto volta: fora da loja.
- Avise-me num card esgotado de produtos relacionados dentro da página de um produto: não fotografado (veja o bug abaixo).
- No card esgotado, o tema mostra também o seu próprio botão "Esgotado" / "Agotado" abaixo do botão Avise-me. Isso vem do tema de exemplo, não do widget.
- Na loja em espanhol, as fotos dos produtos aparecem como iniciais (ex.: "VM", "Cd") em vez das ilustrações da loja em português. Isso vem da loja de exemplo.

### Bugs do produto

- `features/warnme/preact/productVariants.ts:100` e `:109`: `nameFrom` e `productIdFrom` usam primeiro `window.LS.product`. Numa página de produto, um card esgotado da vitrine de relacionados enviaria o nome e o id do produto da página, e não os do card. Encontrado lendo o código; não reproduzido em print.

## captura-de-leads

Captura de leads da Loja Florescer usada nos prints (dados fictícios). A captura abre 4 segundos depois de o visitante entrar na loja (gatilho "depois de um tempo"). Cores: principal #8A5A44, secundária #2B2622. Pede nome, e-mail e telefone. Descrição configurada: "Cadastre-se e ganhe *10% OFF* na sua primeira compra na Loja Florescer." Cupom de boas-vindas: BEMVINDO10, 10% OFF, valor mínimo R$ 150,00 (es: $ 150,00), válido para toda a loja. Lead usado: Beatriz Lima, beatriz.lima@exemplo.com, (11) 90000-2468. O envio só libera depois que os campos estão preenchidos, o consentimento de marketing está marcado e passa uma contagem de 3 segundos. As ilustrações (carta com presente, ticket do cupom, estrela, etiqueta de %) são desenhos genéricos feitos para o print, não as artes reais do widget.

1. **Popup de cadastro com cupom**
   - pt: `/images/conversao/captura-de-leads/loja/popup-de-cadastro-com-cupom.png`
   - es: `/images/es/conversao/captura-de-leads/loja/popup-de-cadastro-com-cupom.png`
   - alt pt: Popup Fique por dentro das nossas novidades! com a oferta de 10% OFF na primeira compra e os campos de nome, e-mail e telefone
   - alt es: Popup ¡Mantente al día con nuestras novedades! con la oferta de 10% OFF en la primera compra y los campos de nombre, e-mail y teléfono
   - legenda: O popup de cadastro abre sobre a loja e oferece o cupom em troca do contato do visitante.
   - textos pt: "Fique por dentro das nossas novidades!", "Cadastre-se e ganhe 10% OFF na sua primeira compra na Loja Florescer." (10% OFF em destaque), "Digite seu nome", "Digite seu e-mail", "Digite seu telefone", "Quero receber ofertas e comunicações de marketing por e-mail ou WhatsApp.", "Quero receber novidades e desconto!", "Ao se inscrever, você concorda em receber e-mails e mensagens no WhatsApp de marketing.", botão X para fechar.
   - textos es: "¡Mantente al día con nuestras novedades!", "Registrate y obtené 10% OFF en tu primera compra en Loja Florescer.", "Escribe tu nombre", "Escribe tu e-mail", "Escribe tu teléfono", "Quiero recibir ofertas y comunicaciones de marketing por e-mail o WhatsApp.", "¡Quiero recibir novedades y descuento!", "Al suscribirte, aceptas recibir correos electrónicos y mensajes de WhatsApp de marketing.".

2. **Popup preenchido**
   - pt: `/images/conversao/captura-de-leads/loja/popup-preenchido.png`
   - es: `/images/es/conversao/captura-de-leads/loja/popup-preenchido.png`
   - alt pt: Popup de cadastro com nome, e-mail e telefone preenchidos, consentimento marcado e o botão Quero receber novidades e desconto! liberado
   - alt es: Popup de registro con nombre, e-mail y teléfono completados, consentimiento marcado y el botón ¡Quiero recibir novedades y descuento! habilitado
   - legenda: Com os dados preenchidos e o consentimento marcado, o botão libera o cupom.
   - textos pt: "Beatriz Lima", "beatriz.lima@exemplo.com", "(11) 90000-2468", consentimento marcado, "Quero receber novidades e desconto!" (destaque 1).
   - textos es: "Beatriz Lima", "beatriz.lima@exemplo.com", "(11) 90000-2468", "¡Quiero recibir novedades y descuento!" (destaque 1).

3. **Cupom revelado no popup**
   - pt: `/images/conversao/captura-de-leads/loja/popup-cupom-revelado.png`
   - es: `/images/es/conversao/captura-de-leads/loja/popup-cupom-revelado.png`
   - alt pt: Popup depois do cadastro com o Cupom de 10% OFF, o botão COPIAR CUPOM e o código BEMVINDO10
   - alt es: Popup después del registro con el Cupón de 10% OFF, el botón COPIAR CUPÓN y el código BEMVINDO10
   - legenda: Depois do cadastro, o cupom aparece na hora, com o botão para copiar o código.
   - textos pt: "Cupom de 10% OFF", "COPIAR CUPOM" (destaque 1), "BEMVINDO10", "Clique aqui para conferir as regras".
   - textos es: "Cupón de 10% OFF", "COPIAR CUPÓN" (destaque 1), "BEMVINDO10", "Haz clic aquí para ver las reglas".

4. **Regras do cupom**
   - pt: `/images/conversao/captura-de-leads/loja/popup-regras-do-cupom.png`
   - es: `/images/es/conversao/captura-de-leads/loja/popup-regras-do-cupom.png`
   - alt pt: Painel Regras do cupom: 10% OFF, valor mínimo de R$ 150,00, válido para todas as categorias e produtos e um resgate por compra
   - alt es: Panel Reglas del cupón: 10% OFF, valor mínimo de $ 150,00, válido para todas las categorías y productos y un canje por compra
   - legenda: As regras mostram o desconto, o valor mínimo e onde o cupom vale.
   - textos pt: "Regras", "Cupom 10% OFF.", "Valor mínimo para uso do cupom R$ 150,00", "Válido para todas as categorias e produtos", "Apenas um resgate por compra.", "Utilizaremos os seus dados para melhorar a experiência de navegação e para encaminharmos e-mails com informações do site.".
   - textos es: "Reglas", "Cupón 10% OFF.", "Valor mínimo para usar el cupón $ 150,00", "Válido para todas las categorías y productos", "Solo un canje por compra.", "Utilizaremos sus datos para mejorar la experiencia de navegación y para enviar correos electrónicos con información del sitio.".

5. **Aba lateral recolhida**
   - pt: `/images/conversao/captura-de-leads/loja/aba-lateral-recolhida.png`
   - es: `/images/es/conversao/captura-de-leads/loja/aba-lateral-recolhida.png`
   - alt pt: Aba vertical GANHE 10% OFF presa à direita da página do produto
   - alt es: Pestaña vertical GANA 10% OFF fija a la derecha de la página del producto
   - legenda: Na aba lateral, a oferta fica presa na borda da tela sem interromper a navegação.
   - textos pt: "GANHE 10% OFF" (destaque 1), página do Vestido Midi Floral ao fundo ("R$ 189,90", "Comprar", "Calcular frete").
   - textos es: "GANA 10% OFF" (destaque 1), página del Vestido Midi Floral al fondo.

6. **Aba lateral aberta com o formulário**
   - pt: `/images/conversao/captura-de-leads/loja/aba-lateral-aberta-com-formulario.png`
   - es: `/images/es/conversao/captura-de-leads/loja/aba-lateral-aberta-com-formulario.png`
   - alt pt: Aba lateral aberta com Desconto 10% OFF, a descrição da oferta e o formulário Seus dados preenchido
   - alt es: Pestaña lateral abierta con Descuento 10% OFF, la descripción de la oferta y el formulario Tus datos completado
   - legenda: Ao passar o mouse ou clicar na aba, ela abre com o formulário de cadastro.
   - textos pt: "GANHE 10% OFF", "Desconto", "10% OFF", "Cadastre-se e ganhe 10% OFF na sua primeira compra na Loja Florescer.", "Seus dados", "Beatriz Lima", "beatriz.lima@exemplo.com", "(11) 90000-2468", consentimento marcado, "Quero receber descontos!".
   - textos es: "GANA 10% OFF", "Descuento", "10% OFF", "Registrate y obtené 10% OFF en tu primera compra en Loja Florescer.", "Tus datos", "Quiero recibir ofertas y comunicaciones de marketing por e-mail o WhatsApp.", "¡Quiero recibir descuentos!".

7. **Cupom revelado na aba lateral**
   - pt: `/images/conversao/captura-de-leads/loja/aba-lateral-cupom-revelado.png`
   - es: `/images/es/conversao/captura-de-leads/loja/aba-lateral-cupom-revelado.png`
   - alt pt: Aba lateral depois do cadastro com o Cupom de 10% OFF, o botão COPIAR CUPOM e o código BEMVINDO10
   - alt es: Pestaña lateral después del registro con el Cupón de 10% OFF, el botón COPIAR CUPÓN y el código BEMVINDO10
   - legenda: Na aba lateral, o cupom aparece no lugar do formulário assim que o visitante se cadastra.
   - textos pt: "Desconto", "10% OFF", "Cupom de 10% OFF", "COPIAR CUPOM", "BEMVINDO10", "Clique aqui para conferir as regras".
   - textos es: "Descuento", "10% OFF", "Cupón de 10% OFF", "COPIAR CUPÓN", "BEMVINDO10", "Haz clic aquí para ver las reglas".

8. **Roleta de cupons**
   - pt: `/images/conversao/captura-de-leads/loja/roleta-de-cupons.png`
   - es: `/images/es/conversao/captura-de-leads/loja/roleta-de-cupons.png`
   - alt pt: Roleta Descubra seu cupom de desconto com o formulário preenchido e seis prêmios: 10% OFF, frete grátis, 5% OFF, 15% OFF, R$ 20,00 OFF e 20% OFF
   - alt es: Ruleta Descubre tu cupón de descuento con el formulario completado y seis premios: 10% OFF, envío gratis, 5% OFF, 15% OFF, $ 20,00 OFF y 20% OFF
   - legenda: Na roleta, o visitante se cadastra e gira para descobrir qual cupom ganhou.
   - textos pt: "Descubra seu cupom", "de desconto", "Beatriz Lima", "beatriz.lima@exemplo.com", "(11) 90000-2468", consentimento marcado, fatias "20% OFF" (em destaque), "10% OFF", "FRETE GRÁTIS", "5% OFF", "15% OFF", "R$ 20,00 OFF", "Revelar meu desconto".
   - textos es: "Descubre tu cupón", "de descuento", fatias "ENVÍO GRATIS" e valores en $, "¡Revelar mi descuento!".

9. **Cupom ganho na roleta**
   - pt: `/images/conversao/captura-de-leads/loja/roleta-cupom-ganho.png`
   - es: `/images/es/conversao/captura-de-leads/loja/roleta-cupom-ganho.png`
   - alt pt: Roleta parada com a faixa Você liberou 15% OFF, o botão COPIAR CUPOM e o código GIRO15
   - alt es: Ruleta detenida con la franja ¡Desbloqueaste 15% OFF!, el botón COPIAR CUPÓN y el código GIRO15
   - legenda: Quando a roleta para, o visitante vê o prêmio e o código do cupom para copiar.
   - textos pt: "Descubra seu cupom de desconto", "Você liberou 15% OFF", "COPIAR CUPOM", "GIRO15", "Clique aqui para conferir as regras".
   - textos es: "Descubre tu cupón de descuento", "¡Desbloqueaste 15% OFF!", "COPIAR CUPÓN", "GIRO15", "Haz clic aquí para ver las reglas".

10. **Popup de cadastro no celular**
    - pt: `/images/conversao/captura-de-leads/loja/popup-de-cadastro-no-celular.png`
    - es: `/images/es/conversao/captura-de-leads/loja/popup-de-cadastro-no-celular.png`
    - alt pt: Popup Fique por dentro das nossas novidades! aberto na tela do celular, com os campos de cadastro e o botão Quero receber novidades e desconto!
    - alt es: Popup ¡Mantente al día con nuestras novedades! abierto en la pantalla del celular, con los campos de registro y el botón ¡Quiero recibir novedades y descuento!
    - legenda: No celular, o popup ocupa a largura da tela e mantém os mesmos campos.
    - textos pt: os mesmos do item 1.
    - textos es: los mismos del ítem 1.

### Não renderizado

- Baralho de cupons (`coupons_deck`) e presente surpresa (`surprise_coupon`): o mock aceita os tipos, mas não foram fotografados.
- Gatilhos de intenção de saída, rolagem e clique: os prints usam só "depois de um tempo" (4 segundos).
- Data de nascimento no formulário: desligada nos prints.
- Estado "COPIADO!" depois de copiar o cupom: não fotografado.
- O ticket do cupom no popup (itens 3 e 9) usa a cor do tema claro e quase some sobre o fundo branco do cartão. Na aba lateral (item 7), o ticket aparece. As artes reais do widget não foram usadas; o print usa desenhos genéricos no lugar.
- Na aba lateral aberta, a linha de consentimento ("Ao se inscrever, você concorda...") fica cortada ou escondida no rodapé do painel. Na versão em espanhol aparece pela metade.

### Bugs do produto

- Nenhum bug confirmado nas telas fotografadas.

## guia-de-medidas

Guia de medidas da Loja Florescer usado nos prints (dados fictícios). Cor do widget: rosa #FB4C90, link "Qual é o meu tamanho?" depois das variações, em negrito. Dois guias: o de roupas (vestidos, aplicado à loja toda, medidas do corpo: busto, cintura, quadril e comprimento externo) e o de calçados (só na Sandália de Couro Caramelo, com conversão EU/US). Tamanhos de roupa na loja em português: P, M, G, GG; na loja em espanhol: S, M, L, XL. O Vestido Midi Floral está esgotado no G (L). Na loja em espanhol os preços aparecem em $ (pesos).

Tabela de roupas (cm): P/S busto 84–88, cintura 66–70, quadril 92–96, comprimento 100–102 · M busto 89–93, cintura 71–75, quadril 97–101, comprimento 102–104 · G/L busto 94–98, cintura 76–80, quadril 102–106, comprimento 104–106 · GG/XL busto 99–104, cintura 81–86, quadril 107–112, comprimento 106–108. Observação da loja: "Tecido com elastano: veste justo. Entre dois tamanhos, escolha o maior." (es: "Tela con elastano: calza ajustado. Si dudás entre dos talles, elegí el más grande.")

1. **Link na página do produto**
   - pt: `/images/conversao/guia-de-medidas/loja/link-na-pagina-do-produto.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/link-na-pagina-do-produto.png`
   - alt pt: Página do Vestido Midi Floral com o link rosa Qual é o meu tamanho? logo abaixo das opções de tamanho P, M e G
   - alt es: Página del Vestido Midi Floral con el enlace rosa ¿Cuál es mi talla? justo debajo de las opciones de talle S, M y L
   - legenda: O link do guia de medidas aparece na página do produto, logo depois das variações de tamanho.
   - textos pt: "Início / Novidades", "Vestido Midi Floral", "R$ 189,90", "6x de R$ 31,65 sem juros", "R$ 180,41 no Pix", "Tamanho: P", P M G (G riscado), "Qual é o meu tamanho?" (destaque 1), "Comprar".
   - textos es: "Inicio / Novedades", "Vestido Midi Floral", "$ 189,90", "6 cuotas de $ 31,65 sin interés", "$ 180,41 con transferencia", "Talle: S", S M L (L riscado), "¿Cuál es mi talla?" (destaque 1), "Comprar".

2. **Tabela de medidas**
   - pt: `/images/conversao/guia-de-medidas/loja/tabela-de-medidas.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/tabela-de-medidas.png`
   - alt pt: Janela Medidas com o tamanho M selecionado mostrando busto 89 a 93 cm, cintura 71 a 75 cm, quadril 97 a 101 cm e comprimento 102 a 104 cm, com a dica da loja e os botões Descobrir tamanho e Escolher M
   - alt es: Ventana Medidas con la talla M seleccionada mostrando busto 89 a 93 cm, cintura 71 a 75 cm, cadera 97 a 101 cm y largo 102 a 104 cm, con el consejo de la tienda y los botones Descubrir talla y Elegir M
   - legenda: A tabela mostra as medidas de cada tamanho em cm ou polegadas, com a observação da loja e o atalho para escolher o tamanho.
   - textos pt: "Medidas", seletor "cm" / "pol", tamanhos P, M (selecionado), G e GG riscados (o G está esgotado e o GG não existe neste produto), "Busto 89 ~ 93cm", "Cintura 71 ~ 75cm", "Quadril 97 ~ 101cm", "Comp. Externo 102 ~ 104cm", "Dica: Tecido com elastano: veste justo. Entre dois tamanhos, escolha o maior.", "Descobrir tamanho", "Escolher M", "Feito com Mizui".
   - textos es: "Medidas", "cm" / "pulg", S, M (selecionado), L e XL riscados, "Busto 89 ~ 93cm", "Cintura 71 ~ 75cm", "Cadera 97 ~ 101cm", "Largo Externo 102 ~ 104cm", "Consejo: Tela con elastano: calza ajustado. Si dudás entre dos talles, elegí el más grande.", "Descubrir talla", "Elegir M", "Hecho con Mizui".

3. **Como medir**
   - pt: `/images/conversao/guia-de-medidas/loja/como-medir.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/como-medir.png`
   - alt pt: Tabela de medidas com a linha Busto selecionada e, ao lado, o desenho de uma silhueta com a fita métrica no busto e a explicação de como medir
   - alt es: Tabla de medidas con la fila Busto seleccionada y, al lado, el dibujo de una silueta con la cinta métrica en el busto y la explicación de cómo medir
   - legenda: Tocar numa medida mostra o desenho e a explicação de onde passar a fita métrica.
   - textos pt: "Busto", "Contorne com a fita métrica pela parte mais larga do busto, passando pelas costas na altura das axilas.", tabela do M como no print 2.
   - textos es: "Busto", "Rodea con la cinta métrica la parte más ancha del busto, pasando por la espalda a la altura de las axilas."

4. **Pergunta da medida**
   - pt: `/images/conversao/guia-de-medidas/loja/pergunta-da-medida.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/pergunta-da-medida.png`
   - alt pt: Primeira pergunta do Descobrir tamanho, Seu busto, com 91 cm digitado, o desenho de como medir e o botão Continuar
   - alt es: Primera pregunta de Descubrir talla, Tu busto, con 91 cm escrito, el dibujo de cómo medir y el botón Continuar
   - legenda: O Descobrir tamanho pergunta uma medida por vez, com o desenho de como medir ao lado.
   - textos pt: barra de progresso (1 de 3), "Seu busto", campo "91" "cm" (destaque 1), "Não sei", "Continuar" (destaque 2), "Busto" + explicação.
   - textos es: "Tu busto", "91" "cm", "No sé", "Continuar", "cm" / "pulg", "Hecho con Mizui".

5. **Tamanho indicado**
   - pt: `/images/conversao/guia-de-medidas/loja/tamanho-indicado.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/tamanho-indicado.png`
   - alt pt: Resultado do Descobrir tamanho com o tamanho M indicado para busto 91, cintura 73 e quadril 99 e o botão Escolher M
   - alt es: Resultado de Descubrir talla con la talla M indicada para busto 91, cintura 73 y cadera 99 y el botón Elegir M
   - legenda: Com as medidas, o guia indica o tamanho e mostra em qual tamanho cada medida cai.
   - textos pt: "✓ Indicado", "M", "Busto 91" M, "Cintura 73" M, "Quadril 99" M, a dica, "Busto 91 cm · Cintura 73 cm · Quadril 99 cm · Refazer", "Ver tabela", "Escolher M" (destaque 1).
   - textos es: "✓ Indicada", "M", "Busto 91" M, "Cintura 73" M, "Cadera 99" M, "Consejo: …", "Busto 91 cm · Cintura 73 cm · Cadera 99 cm · Rehacer", "Ver tabla", "Elegir M" (destaque 1).

6. **Tamanho escolhido no produto**
   - pt: `/images/conversao/guia-de-medidas/loja/tamanho-escolhido-no-produto.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/tamanho-escolhido-no-produto.png`
   - alt pt: Página do Vestido Midi Floral com o tamanho M selecionado e o selo Seu: M ao lado do link Qual é o meu tamanho?
   - alt es: Página del Vestido Midi Floral con la talla M seleccionada y el sello Tuya: M al lado del enlace ¿Cuál es mi talla?
   - legenda: Ao escolher pelo guia, o tamanho já fica selecionado no produto e o link passa a mostrar o tamanho da cliente.
   - textos pt: "Tamanho: M", botão M selecionado (destaque 1), "Qual é o meu tamanho?" + "Seu: M" (destaque 2), "R$ 189,90".
   - textos es: "Talle: M", "¿Cuál es mi talla?" + "Tuya: M", "$ 189,90".

7. **Produto no seu tamanho (alternativa)**
   - pt: `/images/conversao/guia-de-medidas/loja/produto-no-seu-tamanho.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/produto-no-seu-tamanho.png`
   - alt pt: Resultado GG com o aviso Este produto não vem nesse tamanho e a sugestão da Saia Plissada Rosé no tamanho GG por R$ 139,90
   - alt es: Resultado XL con el aviso de que este producto no viene en esa talla y la sugerencia de la Falda Plisada Rosa en talla XL por $ 139,90
   - legenda: Quando o produto não tem o tamanho da cliente, o guia avisa e sugere outro produto da loja que tem.
   - textos pt: "Este produto não vem nesse tamanho.", "GG seu tamanho", "Busto 102" GG, "Cintura 84" GG, "Quadril 110" GG, card "Saia Plissada Rosé" GG "R$ 139,90", "Busto 102 cm · Cintura 84 cm · Quadril 110 cm · Refazer", "Ver tabela", "Ver Saia Plissada Rosé ..." (cortado), selo na foto "Vestido Midi Floral" "Só em P, M ou G".
   - textos es: "XL", "Busto 102", "Cintura 84", "Cadera 110", "Falda Plisada Rosa" XL "$ 139,90", "Ver tabla", "Solo en S, M o L".

8. **Tabela de calçados**
   - pt: `/images/conversao/guia-de-medidas/loja/tabela-de-calcados.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/tabela-de-calcados.png`
   - alt pt: Janela Medidas da Sandália de Couro Caramelo com número, comprimento da palmilha e conversão EU e US, com o 36 selecionado e os botões Como medir e Escolher 36
   - alt es: Ventana Medidas de la Sandalia de Cuero Caramelo con número, largo de plantilla y conversión EU y US, con el 36 seleccionado y los botones Cómo medir y Elegir 36
   - legenda: Em calçados, a tabela mostra o comprimento da palmilha e a conversão para os números europeu e americano.
   - textos pt: "Medidas", colunas "Número", "Comp. palmilha", "EU", "US"; 35 "22.5 - 23cm" 37 6.5; 36 "23.1 - 23.7cm" 38 7.5 (selecionado); 37 "23.8 - 24.4cm" 39 8.5; 38 "24.5 - 25.1cm" 40 9.5; "Como medir", "Escolher 36".
   - textos es: mesmas linhas (decimais com ponto), "Cómo medir", "Elegir 36".

9. **Tamanho na listagem**
   - pt: `/images/conversao/guia-de-medidas/loja/tamanho-na-listagem.png`
   - es: `/images/es/conversao/guia-de-medidas/loja/tamanho-na-listagem.png`
   - alt pt: Vitrine com a linha Disponível no tamanho M abaixo do nome de cada produto, depois que a cliente descobriu o tamanho dela
   - alt es: Vitrina con la línea Disponible en talla M debajo del nombre de cada producto, después de que la clienta descubrió su talla
   - legenda: Depois que a cliente descobre o tamanho, a vitrine mostra em quais produtos ele está disponível.
   - textos pt: "Vestido Midi Floral" "Disponível no tamanho M" (destaque 1) "R$ 189,90" "6x de R$ 31,65 sem juros"; "Blusa de Linho Off-White" "-19%" "R$ 159,90" riscado "R$ 129,90"; "Calça Pantalona Preta" "R$ 159,90"; "Saia Plissada Rosé" "R$ 139,90"; "Comprar".
   - textos es: "Disponible en talla M", "Blusa de Lino Blanco Roto", "Pantalón Palazzo Negro", "Falda Plisada Rosa", "6 cuotas de $ … sin interés", "Comprar".

### Não renderizado

- Nada pedido ficou de fora. A versão mobile (bottom sheet) não foi fotografada.
- As alternativas (`POST /measurement_guide/alternatives`) são simuladas: a Saia Plissada Rosé aparece em GG/XL, tamanho que o catálogo fictício da vitrine não tem.

### Bugs do produto

- A tabela de calçados mostra os decimais com ponto nas duas línguas ("22.5 - 23cm"): `features/measurement_guide/core/view.ts:115-117` (`formatRange` monta `${min} - ${max}${unit}` sem formatar no idioma), usado em `features/measurement_guide/preact/components/Modal/components/FootwearTable.tsx:51`. Na tabela de roupas o separador é "~" e não há decimais, então o problema só aparece em calçados.
- Wording, não é bug: em espanhol o widget diz "talla" e o tema da loja diz "talle".

## provador-virtual

Provador virtual da Loja Florescer usado nos prints (dados fictícios). Cor do widget: dourado #dbc392, botão em pílula com ícone. Produto: Vestido Midi Floral, R$ 189,90 (es: $ 189,90). A "foto da cliente" é uma ilustração (mulher sem rosto, de camiseta branca e jeans); o resultado da IA é a mesma ilustração com o vestido rosa floral. Nenhuma foto de pessoa real. Cliente fictícia: Mariana Costa, (11) 90000-1234 (es: +54 1155550123). Na loja em espanhol os preços aparecem em $ (pesos).

1. **Botão na página do produto**
   - pt: `/images/conversao/provador-virtual/loja/botao-na-pagina-do-produto.png`
   - es: `/images/es/conversao/provador-virtual/loja/botao-na-pagina-do-produto.png`
   - alt pt: Página do Vestido Midi Floral com o botão dourado Experimente em você entre o preço e as opções de tamanho
   - alt es: Página del Vestido Midi Floral con el botón dorado Pruébalo en ti entre el precio y las opciones de talle
   - legenda: O botão do provador virtual aparece na página do produto, perto do preço.
   - textos pt: "Início / Novidades", "Vestido Midi Floral", "R$ 189,90", "6x de R$ 31,65 sem juros", "R$ 180,41 no Pix", "Experimente em você" com seta (destaque 1), "Tamanho: P", P M G, "Comprar".
   - textos es: "Inicio / Novedades", "$ 189,90", "6 cuotas de $ 31,65 sin interés", "$ 180,41 con transferencia", "Pruébalo en ti" (destaque 1), "Talle: S", S M L, "Comprar".

2. **Apresentação do provador**
   - pt: `/images/conversao/provador-virtual/loja/apresentacao.png`
   - es: `/images/es/conversao/provador-virtual/loja/apresentacao.png`
   - alt pt: Janela Provador Virtual com a ilustração de uma cliente usando o vestido, os três passos do provador e o botão Começar
   - alt es: Ventana Probador Virtual con la ilustración de una clienta con el vestido, los tres pasos del probador y el botón Comenzar
   - legenda: A primeira tela explica o provador em três passos antes de pedir a foto.
   - textos pt: selo "IA", "Provador Virtual", "Veja como o produto fica em você antes de comprar. Nossa IA gera uma simulação realista a partir da sua foto.", "01 Carregue sua foto", "02 Veja o resultado com IA", "03 Adicione à sacola", "Começar" (destaque 1), "feito com ♥ pela Mizui".
   - textos es: "Probador Virtual", "Mira cómo te queda el producto antes de comprar. Nuestra IA genera una simulación realista a partir de tu foto.", "Sube tu foto", "Ve el resultado con IA", "Agrega a la bolsa", "Comenzar", "hecho con ♥ por Mizui".

3. **Enviar a foto**
   - pt: `/images/conversao/provador-virtual/loja/enviar-foto.png`
   - es: `/images/es/conversao/provador-virtual/loja/enviar-foto.png`
   - alt pt: Tela Suba sua foto com os botões Usar a câmera e Enviar do computador e as dicas para uma foto perfeita
   - alt es: Pantalla Sube tu foto con los botones Usar la cámara y Subir del computador y los consejos para una foto perfecta
   - legenda: A cliente tira a foto na hora ou envia uma do aparelho, com dicas de enquadramento e luz.
   - textos pt: "Suba sua foto", card "Vestido Midi Floral" "R$ 189,90", "Comece enviando uma foto sua", "Fique de frente, com boa luz e o rosto/corpo bem enquadrado. É rápido e seguro.", "Usar a câmera", "Enviar do computador", "Dicas para uma foto perfeita" "melhora o resultado", "Enquadre bem" "Apareça de frente e sem cortar partes do corpo ou do rosto.", "Boa iluminação" "Prefira luz natural e de frente. Evite sombras fortes no rosto.", "Deixe a área livre" "Tire acessórios ou roupas que escondam onde o produto vai aparecer.", "Continuar" (desabilitado).
   - textos es: "Sube tu foto", "Empieza enviando una foto tuya", "Ponte de frente, con buena luz y bien encuadrado. Es rápido y seguro.", "Usar la cámara", "Subir del computador", "Consejos para una foto perfecta" "mejora el resultado", "Encuádrate bien", "Buena iluminación", "Deja el área libre", "Continuar".

4. **Foto escolhida**
   - pt: `/images/conversao/provador-virtual/loja/foto-escolhida.png`
   - es: `/images/es/conversao/provador-virtual/loja/foto-escolhida.png`
   - alt pt: Foto da cliente de camiseta branca e jeans carregada no provador, com os botões Trocar foto e câmera e o botão Continuar em destaque
   - alt es: Foto de la clienta con remera blanca y jean cargada en el probador, con los botones Cambiar foto y cámara y el botón Continuar destacado
   - legenda: Com a foto escolhida, a cliente confere o enquadramento e continua.
   - textos pt: "Suba sua foto", "Trocar foto", ícone de câmera, dicas como no print 3, "Continuar" (destaque 1).
   - textos es: "Sube tu foto", "Cambiar foto", "Continuar".

5. **Liberar o provador (cadastro)**
   - pt: `/images/conversao/provador-virtual/loja/liberar-provador.png`
   - es: `/images/es/conversao/provador-virtual/loja/liberar-provador.png`
   - alt pt: Tela Libere seu provador com nome Mariana Costa, telefone com DDI +55, aceite dos termos marcado e o botão Continuar
   - alt es: Pantalla Libera tu probador con el nombre Mariana Costa, teléfono con código +54, términos aceptados y el botón Continuar
   - legenda: Na primeira prova, a cliente informa nome e WhatsApp e aceita os termos para liberar o provador.
   - textos pt: "Libere seu provador", "Crie sua conta para experimentar produtos ilimitados.", "Suas fotos nunca são compartilhadas", "Experimente quantos produtos quiser", "Salve e reveja seus resultados", "Seus dados", "Mariana Costa", "BR +55", "(11) 90000-1234", "Li e aceito os Termos de Uso e Política de Privacidade" (marcado), "Continuar" (destaque 1), "Seus dados são protegidos conforme nossa Política de Privacidade.".
   - textos es: "Libera tu probador", "Crea tu cuenta para probar productos ilimitados.", "Tus fotos nunca se comparten", "Prueba cuantos productos quieras", "Guarda y revisa tus resultados", "Tus datos", "Mariana Costa", "AR +54", "1155550123", "He leído y acepto los Términos de Uso y Política de Privacidad", "Continuar", "Tus datos están protegidos según nuestra Política de Privacidad.".

6. **Gerando com IA**
   - pt: `/images/conversao/provador-virtual/loja/gerando-com-ia.png`
   - es: `/images/es/conversao/provador-virtual/loja/gerando-com-ia.png`
   - alt pt: Provador gerando a imagem com a foto da cliente desfocada, o aviso Aguarde um pouco e a barra de status em 58%
   - alt es: Probador generando la imagen con la foto de la clienta desenfocada, el aviso Espera un momento y la barra de estado en 58%
   - legenda: Enquanto a IA gera a imagem, o provador mostra o andamento.
   - textos pt: "Vestido Midi Floral", "Aguarde um pouco", "Estamos gerando sua foto.", "STATUS" "58%", "Analisando sua foto".
   - textos es: "Espera un momento", "Estamos generando tu foto.", "ESTADO" com a porcentagem, "Analizando tu foto". A porcentagem é animada e pode variar alguns pontos entre execuções.

7. **Resultado com IA**
   - pt: `/images/conversao/provador-virtual/loja/resultado-com-ia.png`
   - es: `/images/es/conversao/provador-virtual/loja/resultado-com-ia.png`
   - alt pt: Resultado da IA com a comparação antes e depois da cliente usando o vestido, os tamanhos para testar, o Combine o look e o botão Adicionar ao carrinho por R$ 189,90
   - alt es: Resultado de la IA con la comparación antes y después de la clienta con el vestido, los talles para probar, Combina el look y el botón Agregar al carrito por $ 189,90
   - legenda: O resultado mostra a cliente com a peça, com comparação antes e depois, e leva direto ao carrinho.
   - textos pt: "Trocar foto", "Resultado da IA", card "Vestido Midi Floral" "R$ 189,90" com cinco estrelas vazias (avaliar), "EXPERIMENTE OUTRA VARIAÇÃO", "Tamanho" P (selecionado) M G, "COMBINE O LOOK" "Bolsa Tiracolo..." "Cardigã de Tri...", "Arraste para comparar", "Com IA", "Sem IA", "Adicionar ao carrinho · R$ 189,90" (destaque 1), "Ver meus resultados".
   - textos es: "Cambiar foto", "Resultado de la IA", "$ 189,90", "PRUEBA OTRA VARIACIÓN", "Talle" S M L, "COMBINA EL LOOK" "Bolso Bandole..." "Cárdigan de...", "Desliza para comparar", "Con IA", "Sin IA", "Agregar al carrito · $ 189,90", "Ver mis resultados".

8. **Foto precisa de ajuste (erro)**
   - pt: `/images/conversao/provador-virtual/loja/foto-precisa-de-ajuste.png`
   - es: `/images/es/conversao/provador-virtual/loja/foto-precisa-de-ajuste.png`
   - alt pt: Aviso Sua foto precisa de um ajuste mostrando que a cliente enviou só o rosto e o vestido precisa do corpo inteiro, com o botão Enviar outra foto
   - alt es: Aviso Tu foto necesita un ajuste mostrando que la clienta envió solo el rostro y el vestido necesita el cuerpo entero, con el botón Enviar otra foto
   - legenda: Quando a foto não serve para a peça, o provador explica o que faltou e pede outra.
   - textos pt: "Ajuste sua foto", "Sua foto precisa de um ajuste", "A foto mostra só o rosto. Para o vestido, precisamos ver o corpo inteiro.", "VOCÊ ENVIOU" "Rosto", "O PRODUTO PRECISA" "Corpo inteiro", "Como enviar a foto certa" "Fique de pé, de frente, com a cabeça e os pés dentro da foto.", "Foto enviada: Rosto", "Enviar outra foto".
   - textos es: "Ajusta tu foto", "Tu foto necesita un ajuste", "La foto muestra solo el rostro. Para el vestido, necesitamos ver el cuerpo entero.", "ENVIASTE" "Rostro", "EL PRODUCTO NECESITA" "Cuerpo entero", "Cómo enviar la foto correcta" "Párate de frente, con la cabeza y los pies dentro de la foto.", "Foto enviada: Rostro", "Enviar otra foto".

### Não renderizado

- Adicionado ao carrinho (o "Agregado/Adicionado ao carrinho" depois do clique), Meus resultados, a câmera ao vivo e a tela de termos não foram fotografados.
- O texto da rejeição (o "A foto mostra só o rosto..." e o "Como enviar a foto certa") vem da API (`guidance`) e foi escrito para o print; na loja real ele sai da análise da IA.

### Bugs do produto

- Inconsistência de texto, não é bug funcional: a apresentação diz "Adicione à sacola" (es "Agrega a la bolsa"; `features/virtual_try_on/langs/pt.json:11` e `langs/es.json:11`, `intro.step3`) e o botão do resultado diz "Adicionar ao carrinho" (`result.add_to_cart`).
- O placeholder do telefone em espanhol é brasileiro: "(11) 99999-9999" (`features/virtual_try_on/langs/es.json:26`, `lead.phone_placeholder`). Não aparece no print porque o campo está preenchido.
- O resultado abre no primeiro tamanho com estoque (P/S), não no tamanho escolhido na página: comportamento do `pickDefaultVariant` (`features/virtual_try_on/core/steps.ts:42`). Pode ser intencional.

## cashback

Loja fictícia "Loja Florescer". Moeda configurada como "Pontos" (es "Puntos"), 1 ponto = R$ 0,10. Cliente fictícia Mariana (mariana.almeida@exemplo.com), saldo de 320 Pontos (R$ 32,00) e 95 Pontos futuros. Data fixa: sexta, 20/11/2026.
Base pt: `/images/conversao/cashback/loja/` · base es: `/images/es/conversao/cashback/loja/`

1. **selo-ganhe-cashback-na-vitrine.png**
   - pt: `/images/conversao/cashback/loja/selo-ganhe-cashback-na-vitrine.png`
   - es: `/images/es/conversao/cashback/loja/selo-ganhe-cashback-na-vitrine.png`
   - alt pt: Vitrine da loja com o selo "Ganhe R$ de cashback" abaixo do preço de cada produto
   - alt es: Vitrina de la tienda con la insignia "Gana $ de reembolso" debajo del precio de cada producto
   - legenda: O selo mostra em cada produto da vitrine quanto a cliente recebe de volta.
   - textos: "Ganhe R$ 18,99 de cashback" (destacado), "Ganhe R$ 12,99 de cashback", "Ganhe R$ 15,99 de cashback", "Ganhe R$ 13,99 de cashback" · es "Gana $ 18,99 de reembolso"

2. **selo-ganhe-cashback-no-produto.png**
   - pt: `/images/conversao/cashback/loja/selo-ganhe-cashback-no-produto.png`
   - es: `/images/es/conversao/cashback/loja/selo-ganhe-cashback-no-produto.png`
   - alt pt: Página do produto com o selo de cashback abaixo do preço
   - alt es: Página del producto con la insignia de reembolso debajo del precio
   - legenda: Na página do produto, o selo aparece logo abaixo do preço.
   - textos: preço R$ 189,90, "Ganhe R$ 18,99 de cashback" (destacado) · es "Gana $ 18,99 de reembolso"

3. **botao-flutuante.png**
   - pt: `/images/conversao/cashback/loja/botao-flutuante.png`
   - es: `/images/es/conversao/cashback/loja/botao-flutuante.png`
   - alt pt: Botão flutuante com o ícone de moeda no canto inferior direito da loja
   - alt es: Botón flotante con el ícono de moneda en la esquina inferior derecha de la tienda
   - legenda: O botão flutuante abre o programa de pontos em qualquer página da loja.
   - textos: marcador 1 no botão (sem texto)

4. **widget-aberto-sem-login.png**
   - pt: `/images/conversao/cashback/loja/widget-aberto-sem-login.png`
   - es: `/images/es/conversao/cashback/loja/widget-aberto-sem-login.png`
   - alt pt: Janela do cashback aberta, antes do login, com check-in diário e missões
   - alt es: Ventana del reembolso abierta, antes de iniciar sesión, con check-in diario y misiones
   - legenda: Antes de entrar, a cliente já vê o check-in diário e as missões da loja.
   - textos: "Cashbacks", "Entrar no Cashback", "Use seu e-mail para acessar Pontos, cupons e missões.", "Entrar com e-mail" (marcador 2), "Gerar cupom", "Ganhe mais Pontos", "Check-in diário", "Complete os 7 dias e ganhe +30 Pontos extras.", dias 15/11 a 21/11 com +5, "Missão 1 · Ativar missão", "Complete R$ 500,00 em compras e ganhe +150 Pontos.", "Termina em: 31/12/2026" · es "Ingresar al Cashback", "Ingresar con correo electrónico", "Check-in diario", "Misión"

5. **entrar-com-email.png**
   - pt: `/images/conversao/cashback/loja/entrar-com-email.png`
   - es: `/images/es/conversao/cashback/loja/entrar-com-email.png`
   - alt pt: Gaveta para entrar com o e-mail da cliente no cashback
   - alt es: Panel para ingresar con el correo de la clienta al reembolso
   - legenda: A cliente digita o e-mail e recebe um código de acesso.
   - textos: "Entre no Cashback", "Use seu e-mail para acessar Pontos, cupons e missões.", "mariana.almeida@exemplo.com", "Entrar com e-mail" (marcador 3) · es "Ingresa al Cashback", "Ingresar con correo"

6. **digitar-codigo-de-acesso.png**
   - pt: `/images/conversao/cashback/loja/digitar-codigo-de-acesso.png`
   - es: `/images/es/conversao/cashback/loja/digitar-codigo-de-acesso.png`
   - alt pt: Campo para digitar o código de acesso enviado por e-mail
   - alt es: Campo para ingresar el código de acceso enviado por correo
   - legenda: O código enviado por e-mail confirma o acesso da cliente.
   - textos: "Confira seu e-mail", "Enviamos um código de acesso. Digite abaixo para continuar.", "482913", "Reenviar código em 59s", "Validar código" (marcador 4) · es "Revisa tu correo", "Validar código", "Reenviar código en 59s"

7. **codigo-de-acesso-invalido.png**
   - pt: `/images/conversao/cashback/loja/codigo-de-acesso-invalido.png`
   - es: `/images/es/conversao/cashback/loja/codigo-de-acesso-invalido.png`
   - alt pt: Mensagem de código inválido com o botão Tentar novamente
   - alt es: Mensaje de código inválido con el botón Intentar nuevamente
   - legenda: Com um código errado ou vencido, basta tentar de novo ou pedir outro.
   - textos: "Código inválido", "O código informado está incorreto ou expirou.", "111111", "Reenviar código em 59s", "Tentar novamente" · es "El código ingresado es incorrecto o expiró.", "Intentar nuevamente"

8. **saldo-check-in-e-missoes.png**
   - pt: `/images/conversao/cashback/loja/saldo-check-in-e-missoes.png`
   - es: `/images/es/conversao/cashback/loja/saldo-check-in-e-missoes.png`
   - alt pt: Janela do cashback com o saldo de pontos, o check-in diário e as missões ativas
   - alt es: Ventana del reembolso con el saldo de puntos, el check-in diario y las misiones activas
   - legenda: Depois do login, a cliente vê o saldo, o check-in e o progresso das missões.
   - textos: "Olá, Mariana!", "Pontos 320 = R$ 32,00", "Extrato de Pontos", "Missão ativa", "64%", "Falta R$ 180,00", "Termina em: 31/12/2026", "Missão 2", "Complete R$ 300,00 em compras de categorias selecionadas e ganhe +80 Pontos." · es "¡Hola, Mariana!", "Puntos 320 = $ 32,00", "Misión activa"

9. **check-in-do-dia.png**
   - pt: `/images/conversao/cashback/loja/check-in-do-dia.png`
   - es: `/images/es/conversao/cashback/loja/check-in-do-dia.png`
   - alt pt: Check-in diário com quatro dias feitos e o botão Realizar check-in
   - alt es: Check-in diario con cuatro días realizados y el botón Realizar check-in
   - legenda: Cada check-in diário vale Pontos; a semana completa dá um bônus.
   - textos: "Check-in diário", "Complete os 7 dias e ganhe +30 Pontos extras.", 16/11 a 19/11 feitos, +5 por dia, "Cada check-in conta! Complete todos os dias para desbloquear seu bônus final.", "Ver todos", "Realizar check-in" (marcador 1) · es "Check-in diario", "Completa los 7 días y gana +30 Puntos extra."

10. **gerar-cupom-com-pontos.png**
    - pt: `/images/conversao/cashback/loja/gerar-cupom-com-pontos.png`
   - es: `/images/es/conversao/cashback/loja/gerar-cupom-com-pontos.png`
    - alt pt: Tela para gerar um cupom de desconto com 150 pontos
    - alt es: Pantalla para generar un cupón de descuento con 150 puntos
    - legenda: A cliente escolhe quantos Pontos quer trocar e gera o cupom.
    - textos: "Gerar cupom com seus Pontos", "150" (marcador 1), "Aplicar todos os Pontos", "150 Pontos = R$ 15,00 de desconto", "Gerar cupom" (marcador 2), "Meus cupons", "FLR-7KQ2", "R$ 10,00 de desconto", "Valido até: 20/12/2026", "FLR-3HX9", "Utilizado em: 12/11/2026" · es "Generar cupón con tus Puntos", "150 Puntos = $ 15,00 de descuento", "Mis cupones", "Válido hasta: 20/12/2026"

11. **cupom-gerado.png**
    - pt: `/images/conversao/cashback/loja/cupom-gerado.png`
   - es: `/images/es/conversao/cashback/loja/cupom-gerado.png`
    - alt pt: Cupom de R$ 15,00 gerado com o botão Copiar cupom
    - alt es: Cupón de $ 15,00 generado con el botón Copiar cupón
    - legenda: O cupom fica pronto para copiar e usar no checkout.
    - textos: "Cupom gerado com sucesso!", "Seu cupom foi gerado", "FLR-9TZ4", "R$ 15,00 de desconto", "Copiar cupom" (marcador 3) · es "¡Cupón generado con éxito!", "Tu cupón fue generado", "Copiar cupón"

12. **extrato-de-pontos.png**
    - pt: `/images/conversao/cashback/loja/extrato-de-pontos.png`
   - es: `/images/es/conversao/cashback/loja/extrato-de-pontos.png`
    - alt pt: Extrato de pontos com ganhos, uso em cupom e pontos futuros
    - alt es: Extracto de puntos con ganancias, uso en cupón y puntos futuros
    - legenda: O extrato mostra cada ponto ganho, usado, vencido ou a liberar.
    - textos: "Extrato de Pontos", "Pontos futuros: 95", filtros "Todos", "Ganhos", "Usados", "Expirados", "Futuros"; "Compra aprovada +95" "Lançamento futuro: 18/12/2026", "Check-in diário +5", "Cupom de desconto gerado −150", "Compra aprovada +239" · es "Extracto de Puntos", "Puntos futuros: 95", "Compra aprobada", "Cupón de descuento generado"

13. **ganhar-mais-pontos.png**
    - pt: `/images/conversao/cashback/loja/ganhar-mais-pontos.png`
   - es: `/images/es/conversao/cashback/loja/ganhar-mais-pontos.png`
    - alt pt: Lista de ações que dão pontos extras, como avaliar a compra e seguir no Instagram
    - alt es: Lista de acciones que dan puntos extra, como evaluar la compra y seguir en Instagram
    - legenda: Ações simples dão Pontos extras; algumas são reconhecidas automaticamente.
    - textos: "Ações que valem Pontos", "Completar seu perfil +20 Feito", "Avaliar sua primeira compra +25 Automático", "Seguir a loja no Instagram +10 Fazer agora", "Compartilhar a loja com um amigo +15" · es "Acciones que valen Puntos", "Hecho", "Automático", "Hacer ahora"

14. **extrato-vazio.png**
    - pt: `/images/conversao/cashback/loja/extrato-vazio.png`
   - es: `/images/es/conversao/cashback/loja/extrato-vazio.png`
    - alt pt: Extrato de pontos vazio de uma cliente que ainda não acumulou pontos
    - alt es: Extracto de puntos vacío de una clienta que todavía no acumuló puntos
    - legenda: Sem movimentações, o extrato orienta a cliente a continuar comprando.
    - textos: "Pontos 0 = R$ 0,00", "Nenhuma movimentação por aqui" · es "Ninguna movimentación por aquí" (texto do produto, ver bugs)

15. **saldo-e-pontos-no-carrinho.png**
    - pt: `/images/conversao/cashback/loja/saldo-e-pontos-no-carrinho.png`
   - es: `/images/es/conversao/cashback/loja/saldo-e-pontos-no-carrinho.png`
    - alt pt: Resumo do carrinho com o saldo de cashback disponível e os pontos que o pedido vai gerar
    - alt es: Resumen del carrito con el saldo de reembolso disponible y los puntos que generará el pedido
    - legenda: No carrinho, a cliente vê o saldo para usar e quanto vai ganhar com o pedido.
    - textos: "Subtotal R$ 339,80", "R$ 32,00 disponíveis em cashback", "Usar agora" (marcador 1), "Você ganha +339 pontos (R$ 33,90) neste pedido", "Total R$ 339,80" · es "$ 32,00 disponible en reembolso", "Usar ahora", "Ganas +339 puntos ($ 33,90) en este pedido"

16. **usar-saldo-no-carrinho.png**
    - pt: `/images/conversao/cashback/loja/usar-saldo-no-carrinho.png`
   - es: `/images/es/conversao/cashback/loja/usar-saldo-no-carrinho.png`
    - alt pt: Janela para gerar cupom aberta ao lado do resumo do carrinho
    - alt es: Ventana para generar cupón abierta junto al resumen del carrito
    - legenda: "Usar agora" abre a geração de cupom sem sair do carrinho.
    - textos: "Gerar cupom", "Pontos 320 = R$ 32,00", "Gerar cupom com seus Pontos", "Aplicar todos os Pontos", "Meus cupons", "FLR-7KQ2", "FLR-3HX9", "Subtotal R$ 339,80" · es "Generar cupón", "Puntos 320 = $ 32,00", "Mis cupones", "Usar ahora"

17. **saldo-no-celular.png**
    - pt: `/images/conversao/cashback/loja/saldo-no-celular.png`
   - es: `/images/es/conversao/cashback/loja/saldo-no-celular.png`
    - alt pt: Janela do cashback com o saldo de pontos aberta no celular
    - alt es: Ventana del reembolso con el saldo de puntos abierta en el celular
    - legenda: No celular, a janela ocupa a tela e mantém as mesmas funções.
    - textos: "Olá, Mariana!", "Pontos 320 = R$ 32,00", "Gerar cupom", "Ganhe mais Pontos" · es "¡Hola, Mariana!", "Puntos 320 = $ 32,00"

### Não renderizado

- Gaveta de cadastro (nome, telefone, nascimento) após o primeiro código: só aparece para cliente sem perfil; não incluída.
- Gavetas informativas "Como funciona o Check-in Diário", "Como funcionam as Missões", "Ativar Missão" e "Regras de uso do Cashback": existem, não fotografadas.
- Botão do widget à esquerda (`widget_position: left`): só a posição direita.
- O título "Cashbacks" no topo da janela não é traduzido, então aparece igual nas versões es.

### Bugs do produto

- `features/cashbacks/components/Extract/Card.tsx:123-130` (com `core/extract.ts`): "Lançamento futuro" aparece mesmo depois que a data passou.
- `features/cashbacks/langs/pt.json:81` e `langs/es.json:81`: "pontos"/"puntos" fixos em vez de `{{coin_name}}` ("Você ganha +339 pontos" mesmo com outra moeda).
- `features/cashbacks/core/defaults.ts:51`: título "Cashbacks" sem tradução (usado em `DropdownWrapper.tsx:234`).
- `features/cashbacks/langs/pt.json:136` e `:143`: "Valido" sem acento (correto: "Válido").
- `features/cashbacks/langs/es.json:101`: "Ninguna movimentación" (palavra em português; correto: "movimiento").
- `features/cashbacks/langs/es.json:120` e `pt.json:120`: "Ajuste manual de pontos" em es, e fixo em vez de `{{coin_name}}`.
- `features/cashbacks/langs/es.json:77` e `:115`: "Evalúe" (usted) no meio de textos em tú.
- Provável: `features/cashbacks/components/Dropdown/Popup/Root.tsx:99` mantém `mi-mr-[2.5rem]` no celular junto com `mi-w-full`, deixando 40px vazios à direita.

## giftback

Nenhuma imagem.

### Não renderizado

- O giftback não tem tela na loja. É um cupom criado depois da compra no backend (`App/Domain/Giftbacks`) e enviado à cliente por mensagem. Não existe widget de giftback em `scripts/features/`.
- O que a cliente vê é a mensagem (WhatsApp/e-mail) com o código e o uso no checkout da plataforma, fora do escopo dos prints da loja.

### Bugs do produto

- Nenhum encontrado.

## cartao-presente

Nenhuma imagem.

### Não renderizado

- `gift_cards`: só existe um bundle antigo em `dist`, sem código-fonte. Ele chama `/gift_cards/check`, rota que o backend não tem mais. Não copiei o bundle para `.prints/storefront-dist`: renderizar exigiria inventar a resposta da API, e o print mostraria uma tela que a loja não entrega hoje.
- `storefront_elements`: só bundle antigo, sem fonte nem rota no backend. Não renderizado.
- `buy_and_win`: removido do repositório de scripts no commit `2040da1a`; não há bundle. Não renderizado.

### Bugs do produto

- O bundle de `gift_cards` continua publicado mas depende de `/gift_cards/check`, que não existe no backend: se algum lojista ainda carrega esse script, a consulta de saldo do cartão falha.
