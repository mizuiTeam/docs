import 'server-only';
import { cached } from '@/lib/cache';
import { getNavigationGroups, type NavEntry } from './config';
import { getLocales } from './locales';
import { getAllPages, getPage, type Page } from './pages';

export type SidebarItem =
  | { type: 'page'; title: string; href: string; icon?: string }
  | { type: 'group'; title: string; icon?: string; expanded?: boolean; items: SidebarItem[] };

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

export interface NavPage {
  title: string;
  href: string;
  /** Grupos da raiz até a página, ex.: ["Cashing", "Integrações"]. */
  breadcrumbs: string[];
}

export interface PageContext {
  page: Page;
  breadcrumbs: string[];
  previous?: NavPage;
  next?: NavPage;
}

function resolveEntries(entries: NavEntry[]): SidebarItem[] {
  const items: SidebarItem[] = [];
  for (const entry of entries) {
    if (typeof entry === 'string') {
      const page = getPage(entry);
      if (!page) {
        console.warn(`[docs] Página "${entry}" do docs.json não encontrada.`);
        continue;
      }
      items.push({ type: 'page', title: page.sidebarTitle, href: page.href, icon: page.frontmatter.icon });
    } else {
      items.push({
        type: 'group',
        title: entry.group,
        icon: entry.icon,
        expanded: entry.expanded,
        items: resolveEntries(entry.pages),
      });
    }
  }
  return items;
}

/** Menu lateral do idioma, montado a partir do docs.json. */
export function getSidebar(locale: string): SidebarSection[] {
  return cached(`sidebar:${locale}`, () =>
    getNavigationGroups(locale).map((group) => ({
      title: group.group,
      items: resolveEntries(group.pages),
    })),
  );
}

function flatten(items: SidebarItem[], trail: string[], out: NavPage[]) {
  for (const item of items) {
    if (item.type === 'page') out.push({ title: item.title, href: item.href, breadcrumbs: trail });
    else flatten(item.items, [...trail, item.title], out);
  }
  return out;
}

/** Páginas do idioma na ordem da navegação, com os grupos de cada uma. */
export function getNavigationPages(locale: string): NavPage[] {
  return cached(`nav-pages:${locale}`, () => {
    const out: NavPage[] = [];
    for (const section of getSidebar(locale)) {
      flatten(section.items, section.title ? [section.title] : [], out);
    }
    return out;
  });
}

/** Páginas da navegação já carregadas, na ordem do menu (de um idioma ou de todos). */
export function getNavigationPageEntries(locale?: string): { page: Page; navPage: NavPage }[] {
  const locales = locale ? [locale] : getLocales();
  return locales.flatMap((code) =>
    getNavigationPages(code).flatMap((navPage) => {
      const page = getPage(navPage.href);
      return page ? [{ page, navPage }] : [];
    }),
  );
}

export function getPageContext(page: Page): PageContext {
  const navPages = getNavigationPages(page.locale);
  const index = navPages.findIndex((item) => item.href === page.href);
  return {
    page,
    breadcrumbs: navPages[index]?.breadcrumbs ?? [],
    previous: index > 0 ? navPages[index - 1] : undefined,
    next: index >= 0 && index < navPages.length - 1 ? navPages[index + 1] : undefined,
  };
}

/** Primeira página do idioma (destino de "/" e "/es"). */
export function getFirstPageHref(locale: string): string | undefined {
  return getNavigationPages(locale)[0]?.href ?? getAllPages().find((page) => page.locale === locale)?.href;
}

/** URLs de todas as páginas do idioma (usado para trocar de idioma mantendo a página). */
export function getLocaleHrefs(locale: string): string[] {
  return cached(`hrefs:${locale}`, () => getAllPages().filter((page) => page.locale === locale).map((page) => page.href));
}
