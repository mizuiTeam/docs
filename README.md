# Documentação Mizui

Central de ajuda da Mizui, em **português** e **espanhol**. Site em Next.js que lê os arquivos no formato do Mintlify (`docs.json` + `.mdx`, na pasta `content/`), hospedado no AWS Amplify.

> **Vai escrever, traduzir ou revisar conteúdo?** Leia o [AGENTS.md](AGENTS.md). Ele tem as regras de escrita, imagens, snippets e tradução, para pessoas e para agentes de IA.

## Rodar localmente

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev          # http://localhost:3000
npm run docs:check   # valida conteúdo, links, mídia e traduções
```

Para conferir a versão de produção: `npm run build && npm start`.

## Publicar uma página nova

1. Crie o `.mdx` em português em `content/<produto>/...`, com `title` e `description` no frontmatter.
2. Crie a tradução no mesmo caminho dentro de `content/es/`.
3. Adicione a página nos dois idiomas em `content/docs.json` (`navigation.languages`).
4. Rode `npm run docs:check`. Com a tradução revisada, registre-a: `npm run i18n:mark -- es/<caminho>`.
5. Faça o push. O Amplify publica sozinho.

A URL é o caminho do arquivo: `content/cashing/integracoes/bling.mdx` vira `/cashing/integracoes/bling`, e `content/es/cashing/integracoes/bling.mdx` vira `/es/cashing/integracoes/bling`. A pasta `snippets/` não vira página. Uma página fora do `docs.json` continua acessível pela URL, mas não aparece no menu, na busca nem no sitemap.

### Frontmatter

| Campo | Uso |
| --- | --- |
| `title` | Título da página e do menu (obrigatório) |
| `description` | Subtítulo, meta description e resumo para IAs (obrigatório) |
| `sidebarTitle` | Título diferente só no menu |
| `icon` | Ícone ao lado do item no menu |
| `mode` | `wide` esconde o sumário; `custom` mostra só o conteúdo |
| `noindex` | `true` tira a página do Google e do sitemap |

## Idiomas

- O português é o idioma padrão e fica sem prefixo na URL. As outras línguas usam `/<código>` (`/es`).
- Quem lê troca o idioma pelo globo na barra superior ou pelas abas no menu do celular, e continua na mesma página.
- Os textos da interface (busca, menu, tema) ficam em `i18n/messages/`. Os termos fixos de tradução, em `i18n/glossario.md`.
- `i18n/traducoes.lock.json` registra de qual versão do português cada tradução partiu. Quando o português muda, o `docs:check` aponta a tradução como desatualizada.
- Para adicionar um idioma:
  1. Crie a entrada em `navigation.languages` do `docs.json`.
  2. Crie `i18n/messages/<código>.ts` e registre-o em `i18n/messages/index.ts`.
  3. Traduza o conteúdo em `content/<código>/`.

## Componentes

Os mesmos nomes e props do Mintlify, prontos em qualquer `.mdx`:

- Avisos: `Note`, `Info`, `Tip`, `Warning`, `Check`, `Danger`, `Callout`
- Estrutura: `Steps`/`Step`, `Card`/`CardGroup` (ou `Columns`), `Frame`, `Accordion`/`AccordionGroup`, `Expandable`, `Tabs`/`Tab`, `CodeGroup`
- Referência: `ResponseField`, `ParamField`
- Utilitários: `Icon`, `Tooltip`, `Latex`

Os ícones usam os nomes do Font Awesome, como no Mintlify (`icon="store"`). Se um nome não aparecer, adicione o equivalente do [Lucide](https://lucide.dev/icons) em `FA_TO_LUCIDE`, em [components/mdx/icon.tsx](components/mdx/icon.tsx). Um componente novo é implementado em `components/mdx/` e registrado em [components/mdx/index.tsx](components/mdx/index.tsx).

## O que o `content/docs.json` controla

- `navigation.languages[]`: menu de cada idioma, com grupos recolhíveis (`expanded: true` abre o grupo) e links fixos no topo (`global.anchors`)
- `colors`, `logo`, `favicon`, `background.decoration`: identidade visual
- `contextual.options`: itens do botão "Copiar página" (`copy`, `view`, `vscode`)
- `footer.socials`: ícones do rodapé
- `navbar.links` e `navbar.primary`: links no topo
- `redirects`: redirecionamentos (`{ "source": "/antiga", "destination": "/nova" }`)

## Recursos automáticos

- Busca com `Ctrl+K` / `⌘K` no idioma da página, sem diferenciar acentos
- Tema claro, escuro ou do sistema
- No celular, barra inferior flutuante com Início, Busca e Menu
- `/<pagina>.md`: a página em Markdown, com os snippets já expandidos ("Ver em Markdown")
- `/llms.txt` e `/llms-full.txt`: índice e conteúdo completo, nos dois idiomas, para IAs
- `/mcp`: servidor MCP com a ferramenta `SearchMizui`, com filtro opcional de idioma ("Conectar ao VS Code")
- `/sitemap.xml`, `/robots.txt` e `hreflang` entre as versões de cada página. Um `robots.txt`, `sitemap.xml`, `llms.txt` ou `llms-full.txt` em `content/` substitui o gerado.

## Deploy (AWS Amplify)

O `amplify.yml` já está pronto. Na criação do app no Amplify:

1. Conecte este repositório e a branch `main`. O Amplify detecta o Next.js (SSR).
2. O domínio público é `https://ajuda.mizui.com.br` (em `lib/site.ts`). Ele é usado nos links absolutos: imagem de compartilhamento, canonical, sitemap, llms.txt e MCP. Para publicar em outro domínio, crie `SITE_URL` em **Environment variables** com a URL pública.

O build roda o `docs:check` antes. Um link quebrado ou uma imagem inexistente impede a publicação, e a versão anterior continua no ar.

O Amplify recusa um deploy com mais de 230 MB (páginas geradas, `public/` e dependências do servidor). Para ficar longe desse limite:

- as páginas, as versões `.md` e as imagens de compartilhamento (`/api/og/...`) são geradas no primeiro acesso e ficam em cache, em vez de saírem todas no build (só as páginas somavam 130 MB). O que elas precisam e só existe no build (datas do git e tamanhos das imagens) fica em `generated/build-data.json`, gravado por `scripts/build-data.mjs`;
- vídeos entram comprimidos (veja "Imagens e vídeos" no `AGENTS.md`). Um vídeo de tela de 30 s fica em cerca de 1 MB.

Se o deploy falhar com "The size of the build output exceeds the max allowed size", procure primeiro a mídia mais pesada: `du -sh content/videos content/images`.

## Estrutura

```
AGENTS.md                 regras de conteúdo e tradução (pessoas e IAs)
content/                  conteúdo no formato do Mintlify (é aqui que se publica)
  docs.json               navegação de cada idioma e configuração
  cashing/ ishorts/ ...   páginas em português
  es/                     tradução em espanhol, mesma estrutura
  snippets/               fluxos reutilizáveis (es/snippets/ para o espanhol)
  images/ videos/         mídia, compartilhada pelos idiomas, organizada por página
i18n/
  messages/               textos da interface por idioma
  glossario.md            termos com tradução fixa
  traducoes.lock.json     versão do português de cada tradução (gerado)
app/
  [lang]/                 layout, páginas e 404 de cada idioma
  api/                    índice de busca por idioma e versão .md das páginas
  (seo)/                  sitemap.xml e robots.txt
  (ai)/                   llms.txt, llms-full.txt e servidor MCP
components/
  layout/                 barra superior, menu lateral, barra mobile, fundo
  page/                   ações da página, sumário, rodapé, zoom de imagem
  search/                 botão e janela de busca
  i18n/                   idioma da página e seletor de idioma
  theme/                  seletor de tema
  mdx/                    componentes usados nos .mdx (um arquivo por componente)
hooks/                    hooks de interface compartilhados
lib/
  docs/                   leitura do content/: docs.json, idiomas, páginas, navegação
  i18n/                   idioma da requisição e caminhos entre idiomas
  mdx/                    compilação MDX e plugins (headings, snippets, código)
  search/                 índice e ranqueamento da busca
  export/                 Markdown e llms.txt
styles/                   tema, estilos do conteúdo e animações
scripts/                  validação (docs:check), traduções (i18n:mark), cópia de mídia, dev
```

`public/` é gerada a cada `dev`/`build` e fica fora do git. Não edite nada lá.
