import 'server-only';
import { cached } from '@/lib/cache';
import { getNavigationPageEntries } from '@/lib/docs/navigation';
import type { Page } from '@/lib/docs/pages';
import { createHeadingSlugger, headingTitle } from '@/lib/mdx/headings';
import { blockText, cleanText, parsePageTree } from '@/lib/mdx/page-tree';
import { visit } from '@/lib/mdx/tree';
import type { SearchRecord } from './core';

/** Divide a página em seções por h2/h3, com os mesmos ids usados na renderização. */
function pageToRecords(page: Page, breadcrumbs: string[]): SearchRecord[] {
  const tree = parsePageTree(page);
  const slug = createHeadingSlugger();
  const records: SearchRecord[] = [];
  let current: SearchRecord = { href: page.href, pageTitle: page.title, heading: '', breadcrumbs, content: '' };

  for (const node of tree.children ?? []) {
    if (node.type === 'heading') {
      const id = slug(node);
      if (node.depth === 2 || node.depth === 3) {
        records.push(current);
        current = { href: `${page.href}#${id}`, pageTitle: page.title, heading: headingTitle(node), breadcrumbs, content: '' };
        continue;
      }
    } else {
      // Mantém a contagem do slugger em headings aninhados (ex.: dentro de componentes).
      visit(node, (child) => child.type === 'heading' && slug(child));
    }
    current.content += ` ${blockText(node)}`;
  }
  records.push(current);

  if (page.description) records[0].content = `${page.description} ${records[0].content}`;
  return records
    .map((record) => ({ ...record, content: cleanText(record.content) }))
    .filter((record, index) => index === 0 || record.content || record.heading);
}

/** Índice de busca das páginas da navegação de um idioma (ou de todos). */
export function getSearchRecords(locale?: string): SearchRecord[] {
  return cached(`search-records:${locale ?? '*'}`, () =>
    getNavigationPageEntries(locale).flatMap(({ page, navPage }) => pageToRecords(page, navPage.breadcrumbs)),
  );
}
