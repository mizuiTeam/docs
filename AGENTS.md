# Guia para agentes e editores

Central de ajuda da Mizui, publicada em português e espanhol. O produto se chama só **Mizui**: nunca escreva "Cashing" no texto (o nome sobra apenas em URLs, domínios como `app.cashing.com.br` e cabeçalhos técnicos da API). Os apps antigos (iShorts, Me Favorita) ficam só na área oculta `/legacy`. O conteúdo segue o formato do Mintlify (`docs.json` + `.mdx`). O site é Next.js e roda no AWS Amplify. Um push na `main` publica.

Esta documentação também é lida por IAs: busca, `/llms.txt`, `/llms-full.txt`, a versão `.md` de cada página e o servidor MCP (`/mcp`). Escreva para que cada página e cada seção se entendam sozinhas.

## Onde fica cada coisa

| Caminho | O que é |
| --- | --- |
| `content/` | Conteúdo em português (idioma padrão). A URL é o caminho do arquivo: `content/cashing/sobre/o-que-e.mdx` → `/cashing/sobre/o-que-e` |
| `content/es/` | Tradução em espanhol, com a mesma estrutura de `content/`. `content/es/cashing/sobre/o-que-e.mdx` → `/es/cashing/sobre/o-que-e` |
| `content/docs.json` | Navegação de cada idioma (`navigation.languages`), cores, logo, links |
| `content/snippets/` | Trechos reutilizáveis (fluxos que se repetem em várias páginas) |
| `content/images/`, `content/videos/` | Mídia, compartilhada pelos dois idiomas |
| `i18n/glossario.md` | Termos com tradução fixa e regras de tom |
| `i18n/messages/` | Textos da interface do site (busca, menu, tema) em cada idioma |
| `i18n/traducoes.lock.json` | Versão do português usada em cada tradução. Gerado por `npm run i18n:mark`; não edite à mão |
| `app/`, `components/`, `lib/`, `hooks/`, `styles/` | Código do site |

## Comandos

```bash
npm run dev          # site local em http://localhost:3000
npm run docs:check   # valida conteúdo, links, mídia, navegação e traduções
npm run i18n:mark -- es/cashing/sobre/o-que-e   # registra que a tradução está em dia com o português
npm run build        # build de produção (roda o docs:check antes)
```

`docs:check` falha com **erros** (link quebrado, imagem inexistente, página fora do lugar) e avisa sobre **pendências** (tradução faltando ou desatualizada, mídia sem uso). O build não passa com erros.

## Criar ou alterar uma página

1. Escreva em português em `content/<produto>/<seção>/<pagina>.mdx`. Nomes de arquivo e pastas em minúsculas, sem acentos, com hífens.
2. Frontmatter obrigatório:

   ```mdx
   ---
   title: "Bling"
   description: "Como conectar o Bling à Mizui para emitir notas fiscais dos pedidos da sua loja."
   ---
   ```

   `description` é uma frase completa que diz o que a página resolve. Ela aparece no topo, no Google, no `llms.txt` e nas respostas do MCP.
3. Adicione a página ao grupo certo de **cada idioma** em `content/docs.json` (`navigation.languages[]`). Em `es`, o caminho começa com `es/`.
4. Crie ou atualize a tradução em `content/es/` (veja "Traduzir").
5. Rode `npm run docs:check` até não haver erros.

### Escrita

- O público é o lojista leigo. Escreva de forma prática, como se explicasse para uma criança: frases curtas, um passo de cada vez, um exemplo concreto. Evite jargão ("call", "onboarding", "insights", "widget", "landing page", "funil"); use a palavra do dia a dia. Quando o painel usa um termo técnico como nome de tela ou botão, mantenha o nome e explique na primeira vez em que ele aparece.
- Uma página, um assunto. Títulos de seção (`##`, `###`) dizem o que a seção resolve ("Desinstalar a integração", não "Outros").
- Cada seção deve fazer sentido lida isoladamente: a busca e o MCP devolvem seções soltas. Repita o nome do produto em vez de "ele" ou "a ferramenta".
- Não use `#` no corpo; o título da página vem do `title`.
- Passo a passo em `<Steps>`/`<Step>`. Avisos em `<Note>`, `<Tip>`, `<Warning>`, `<Check>`.
- Links internos com caminho absoluto e sem extensão: `[Cupons](/cashing/recursos/vendas/cupons)`.
- Não escreva "clique aqui". O texto do link descreve o destino.

### SEO, buscadores e respostas de IA

O site gera sozinho, a partir do conteúdo:
- título para buscadores com a área da página ("Cupons | Conversão - Mizui");
- imagem de compartilhamento (`/api/og/<página>`);
- dados estruturados (schema.org);
- sitemap com idiomas e datas;
- `llms.txt`.

O que depende de quem escreve:

- **`description`** com 100 a 160 caracteres, começando pela resposta: o que a pessoa consegue fazer e com qual produto. "Passo a passo para criar cupons na Mizui: ..." e não "Cupons". O `docs:check` avisa fora dessa faixa e quando duas páginas do mesmo idioma têm a mesma descrição.
- **`title`** com até 60 caracteres. Não repita o produto no título: ele é acrescentado no título da página.
- **Perguntas viram FAQ.** Uma seção `##`/`###` cujo título termina em `?` (e um `<Accordion title="...?">`) entra como pergunta e resposta no FAQ da página. Responda na primeira frase da seção, de forma direta, e detalhe depois.
- **Passo a passo vira HowTo.** Cada `<Steps>` com dois ou mais `<Step title="...">` é publicado como passo a passo estruturado, com o título da seção anterior como nome. Dê a cada passo um título que diga a ação ("Copiar o token de acesso").
- **Fatos concretos.** Números, limites, planos e prazos escritos no texto (e não só em imagens) são o que buscadores e IAs conseguem citar.

### Imagens e vídeos

- A mídia fica na pasta da página que a usa: `content/images/<caminho da página>/<descricao>.png`. Exemplo: `content/images/ishorts/integracoes/bagy/copiando-o-token-de-acesso.png`.
- O nome descreve o que a imagem mostra, em minúsculas, sem acentos, com hífens. Nada de `print-1.png`.
- Mídia usada por várias páginas: `images/<produto>/painel/` (telas do aplicativo), `images/logos/` (logos), ou uma pasta com o nome do fluxo (`images/ishorts/integracoes/gtm/`).
- Use o caminho absoluto sem `content/`: `<img src="/images/cashing/recursos/vendas/cupons/lista-de-cupons.png" alt="Lista de cupons no painel da Mizui" />`.
- O menu do painel não entra como print (a coluna é estreita e fica ilegível). Use `<PanelMenu>` com um `<PanelMenuItem icon="..." title="..." href="...">descrição</PanelMenuItem>` por item; com `title="Conversão"`, ele mostra o menu daquele produto. Os ícones seguem os do painel (veja `content/cashing/sobre/funcionalidades.mdx`).
- As imagens saem com borda arredondada e contorno leve (o estilo é do site); não arredonde nem recorte as bordas no próprio arquivo.
- Logo de produto ou plataforma num card vai no `icon` do próprio card, não num `<img>` dentro dele: `<Card title="Nuvemshop" href="..." icon="/images/logos/plataformas/nuvemshop.jpeg">`. O logo aparece ao lado do título.
- `alt` sempre preenchido e descritivo. O `docs:check` dá erro em imagem sem `alt`.
- Vídeos entram comprimidos, no máximo 1280 px de largura: `ffmpeg -i original.mp4 -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k content/videos/<caminho>.mp4`. O deploy tem limite de tamanho.
- Basta `<img src="..." alt="..." />`: o site lê as dimensões e entrega a imagem em AVIF/WebP no tamanho da tela, com carregamento sob demanda. Não defina `width`/`height` à mão. É o que IAs e leitores de tela "veem".
- Antes de adicionar uma imagem, procure uma igual em `content/images/`. Apague a mídia que deixar de ser usada; o `docs:check` lista as sem uso.
- Prints do painel saem do `npm run prints:cashing` (veja `scripts/cashing-prints/README.md`), com uma loja fictícia, em português e em espanhol. A página em espanhol usa a versão com o painel em espanhol: `/images/es/<mesmo caminho>`. Nunca use print com dados reais de lojista ou cliente.

### Fluxos repetidos (snippets)

Quando os mesmos passos aparecem em mais de uma página, eles ficam num snippet em `content/snippets/` e são importados:

```mdx
import AbrirIntegracoes from '/snippets/ishorts/abrir-integracoes.mdx';

<Steps>
  <AbrirIntegracoes />
  <Step title="Selecionar Bagy">...</Step>
</Steps>
```

Passos dentro de snippets entram na numeração normalmente. Snippets existentes:

| Snippet | Conteúdo |
| --- | --- |
| `/snippets/ishorts/abrir-integracoes.mdx` | Entrar na Mizui, abrir o iShorts e ir em Integrações → Integrar (2 passos) |
| `/snippets/ishorts/publicar-tag-gtm.mdx` | Criar, configurar e publicar a tag do iShorts no Google Tag Manager (5 passos) |

Ao mudar a quantidade de passos de um snippet, revise as páginas que citam números de passo ("volte ao passo 4").

## Traduzir

O espanhol espelha o português: mesmo caminho dentro de `content/es/`, mesma estrutura, mesmos componentes, mesmas imagens. Só o texto muda.

1. Leia `i18n/glossario.md` antes de começar.
2. Traduza: `title`, `description`, `sidebarTitle`, texto corrido, títulos de seção, `title` de `<Step>`/`<Card>`/`<Accordion>`/`<Tab>`, `alt` de imagens e texto de links.
3. Não altere: nomes de componentes, outros atributos, caminhos de `/images` e `/videos` (exceto os prints do painel, que têm versão em espanhol em `/images/es/`), URLs externas, blocos de código, valores e preços.
4. Caminhos internos ganham o prefixo `/es`:
   - links: `(/cashing/recursos/vendas/cupons)` → `(/es/cashing/recursos/vendas/cupons)`
   - snippets: `'/snippets/ishorts/abrir-integracoes.mdx'` → `'/es/snippets/ishorts/abrir-integracoes.mdx'`
   - links com âncora usam o título traduzido da página de destino: `#visión-general`
5. Links do Google com `?hl=pt` passam a usar `?hl=es`.
6. Rode `npm run docs:check`. Com a tradução revisada, registre-a: `npm run i18n:mark -- es/<caminho da página>`.

Quando o português de uma página muda, o `docs:check` aponta a tradução como desatualizada até ela ser revisada e marcada de novo.

## Antes de concluir

- [ ] `npm run docs:check` sem erros
- [ ] Página nova está no `docs.json` nos dois idiomas
- [ ] Tradução atualizada e marcada com `npm run i18n:mark`
- [ ] Nenhuma mídia sem uso e nenhum arquivo em `public/` (essa pasta é gerada)
