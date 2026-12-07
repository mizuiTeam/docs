/** Funções puras de busca: usadas no navegador (Ctrl+K) e no servidor (MCP). */

export interface SearchRecord {
  /** URL com âncora, ex.: "/cashing/integracoes/bling#requisitos". */
  href: string;
  pageTitle: string;
  /** Título da seção; vazio para o topo da página. */
  heading: string;
  /** Grupos da navegação, ex.: ["Cashing", "Integrações"]. */
  breadcrumbs: string[];
  content: string;
}

export interface SearchResult extends SearchRecord {
  score: number;
  snippet: string;
}

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function tokenize(query: string): string[] {
  return normalize(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 0);
}

function makeSnippet(content: string, normalizedContent: string, tokens: string[], size = 160): string {
  const positions = tokens.map((token) => normalizedContent.indexOf(token)).filter((index) => index >= 0);
  if (!positions.length) return content.slice(0, size).trim() + (content.length > size ? '…' : '');
  const first = Math.min(...positions);
  const start = Math.max(0, first - 40);
  const end = Math.min(content.length, start + size);
  return `${start > 0 ? '…' : ''}${content.slice(start, end).trim()}${end < content.length ? '…' : ''}`;
}

/** Busca por todos os termos (prefixo, sem acentos), priorizando título > seção > conteúdo. */
export function search(records: SearchRecord[], query: string, limit = 20): SearchResult[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const phrase = tokens.join(' ');
  const results: SearchResult[] = [];

  for (const record of records) {
    const title = normalize(record.pageTitle);
    const heading = normalize(record.heading);
    const crumbs = normalize(record.breadcrumbs.join(' '));
    const content = normalize(record.content);

    let score = 0;
    let matchedAll = true;
    for (const token of tokens) {
      const inTitle = title.includes(token);
      const inHeading = heading.includes(token);
      const inCrumbs = crumbs.includes(token);
      const inContent = content.includes(token);
      if (!inTitle && !inHeading && !inCrumbs && !inContent) {
        matchedAll = false;
        break;
      }
      if (inTitle) score += record.heading ? 6 : 10;
      if (inHeading) score += 8;
      if (inCrumbs) score += 2;
      if (inContent) score += 1 + Math.min(content.split(token).length - 1, 5) * 0.2;
    }
    if (!matchedAll) continue;

    // Bônus de frase: título da página vale para o registro da página; título da seção, para a seção.
    const label = record.heading ? heading : title;
    if (label === phrase) score += 20;
    else if (label.startsWith(phrase)) score += 8;
    else if (content.includes(phrase)) score += 3;

    results.push({ ...record, score, snippet: makeSnippet(record.content, content, tokens) });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
