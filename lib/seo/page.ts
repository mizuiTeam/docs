import 'server-only';
import { getLastModified } from '@/lib/docs/dates';
import { getNavigationPages } from '@/lib/docs/navigation';
import type { Page } from '@/lib/docs/pages';
import { getOrigin } from '@/lib/site';

/** Tamanho da imagem de compartilhamento (Open Graph/Twitter). */
export const OG_SIZE = { width: 1200, height: 630 };

/** URL absoluta quando SITE_URL está definida; relativa em desenvolvimento. */
export function absoluteUrl(href: string): string {
  return `${getOrigin()}${encodeURI(href)}`;
}

/** Imagem de compartilhamento gerada para a página (app/api/og). */
export function ogImageHref(page: Page): string {
  return `/api/og${page.href}`;
}

/** Título para buscadores: inclui o produto quando o título sozinho não o cita ("Bling | Cashing"). */
export function seoTitle(page: Page, breadcrumbs: string[]): string {
  const product = breadcrumbs[0];
  if (!product || page.title.toLowerCase().includes(product.toLowerCase())) return page.title;
  return `${page.title} | ${product}`;
}

export function pageLastModified(page: Page): string | undefined {
  return getLastModified(page.filePath);
}

/** Trilha de navegação com URL: cada grupo aponta para a primeira página dele. */
export function breadcrumbLinks(page: Page, breadcrumbs: string[]): { name: string; href: string }[] {
  const navPages = getNavigationPages(page.locale);
  const links = breadcrumbs.map((name, index) => {
    const trail = breadcrumbs.slice(0, index + 1);
    const first = navPages.find((item) => trail.every((group, position) => item.breadcrumbs[position] === group));
    return { name, href: first?.href ?? page.href };
  });
  return [...links, { name: page.title, href: page.href }];
}
