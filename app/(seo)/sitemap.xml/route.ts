import { getDefaultLocale, getLocales } from '@/lib/docs/locales';
import { getNavigationPageEntries } from '@/lib/docs/navigation';
import { getPageTranslations, type Page } from '@/lib/docs/pages';
import { readContentOverride } from '@/lib/docs/paths';
import { absoluteUrl, pageLastModified } from '@/lib/seo/page';

export const dynamic = 'force-static';

const IMAGE_SRC = /src=["'](\/images\/[^"']+\.(?:png|jpe?g|webp|avif|gif))["']/gi;

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char]!);

/** Versões da página em cada idioma (hreflang), só entre páginas indexáveis da navegação. */
function alternates(page: Page, indexable: Set<string>): string[] {
  const translations = Object.entries(getPageTranslations(page, getLocales())).filter(([, item]) => indexable.has(item.href));
  if (translations.length < 2) return [];
  const links = translations.map(([locale, item]) => [locale, item.href] as const);
  const fallback = translations.find(([locale]) => locale === getDefaultLocale());
  if (fallback) links.push(['x-default', fallback[1].href]);
  return links.map(
    ([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(absoluteUrl(href))}"/>`,
  );
}

function images(page: Page): string[] {
  const sources = new Set([...page.body.matchAll(IMAGE_SRC)].map((match) => match[1]));
  return [...sources].map((src) => `    <image:image><image:loc>${escapeXml(absoluteUrl(src))}</image:loc></image:image>`);
}

export function GET() {
  const override = readContentOverride('sitemap.xml');
  if (override !== undefined) return xmlResponse(override);

  const pages = getNavigationPageEntries()
    .map(({ page }) => page)
    .filter((page) => !page.frontmatter.noindex);
  const indexable = new Set(pages.map((page) => page.href));
  const urls = pages
    .map((page) => {
      const lastModified = pageLastModified(page);
      return [
        '  <url>',
        `    <loc>${escapeXml(absoluteUrl(page.href))}</loc>`,
        lastModified ? `    <lastmod>${lastModified}</lastmod>` : '',
        ...alternates(page, indexable),
        ...images(page),
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  return xmlResponse(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
  );
}

function xmlResponse(body: string) {
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
