import 'server-only';
import { getConfig } from '@/lib/docs/config';
import { getDefaultLocale, getLocales } from '@/lib/docs/locales';
import { getNavigationPageEntries, getSidebar, type SidebarItem } from '@/lib/docs/navigation';
import { getPage, type Page } from '@/lib/docs/pages';
import { getMessages } from '@/lib/i18n/locale';
import { inlineSnippets } from '@/lib/mdx/snippets';

/** Versão Markdown da página ("Ver em Markdown", /pagina.md e llms-full.txt), com os snippets expandidos. */
export function pageToMarkdown(page: Page): string {
  const header = [`# ${page.title}`, page.description ? `> ${page.description}` : ''].filter(Boolean).join('\n\n');
  return `${header}\n\n${inlineSnippets(page.body, page.filePath).trim()}\n`;
}

function listItems(items: SidebarItem[], origin: string, out: string[]) {
  for (const item of items) {
    if (item.type === 'group') {
      listItems(item.items, origin, out);
      continue;
    }
    const description = getPage(item.href)?.description;
    out.push(`- [${item.title}](${origin}${item.href}.md)${description ? `: ${description}` : ''}`);
  }
}

/** Índice no padrão llms.txt (https://llmstxt.org), com uma parte por idioma. */
export function buildLlmsTxt(origin: string): string {
  const config = getConfig();
  const defaultLocale = getDefaultLocale();
  const lines = [`# ${config.name}`, '', `> ${config.description ?? getMessages(defaultLocale).site.description}`, ''];
  for (const locale of getLocales()) {
    const language = locale === defaultLocale ? '' : ` (${getMessages(locale).language.name})`;
    for (const section of getSidebar(locale)) {
      lines.push(`## ${section.title || config.name}${language}`, '');
      listItems(section.items, origin, lines);
      lines.push('');
    }
  }
  return lines.join('\n');
}

/** Conteúdo completo de todas as páginas da navegação, em todos os idiomas, com a URL de cada uma para citação. */
export function buildLlmsFullTxt(origin: string): string {
  return getNavigationPageEntries()
    .map(({ page }) => `${pageToMarkdown(page)}\nSource: ${origin}${encodeURI(page.href)}\n`)
    .join('\n---\n\n');
}
