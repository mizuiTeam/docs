import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { mdxComponents } from '@/components/mdx';
import { ImageZoom } from '@/components/page/image-zoom';
import { PageActions } from '@/components/page/page-actions';
import { PageFooter } from '@/components/page/page-footer';
import { TableOfContents } from '@/components/page/table-of-contents';
import { getConfig } from '@/lib/docs/config';
import { getDefaultLocale, getLocales } from '@/lib/docs/locales';
import { getPageContext } from '@/lib/docs/navigation';
import { getLocalePage, getLocalePageParams, getPageTranslations, isLegacyPage } from '@/lib/docs/pages';
import { compilePage } from '@/lib/mdx/compile';
import { getRequestMessages, setRequestLocale } from '@/lib/i18n/request';
import { OG_SIZE, ogImageHref, pageLastModified, seoTitle } from '@/lib/seo/page';
import { buildPageJsonLd, serializeJsonLd } from '@/lib/seo/structured-data';

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

// Todas as páginas são geradas no build. Um caminho desconhecido cai no notFound() abaixo,
// que mostra o 404 do idioma com o layout do site (dynamicParams = false usaria o 404 genérico).
export const dynamicParams = true;

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return getLocalePageParams(params.lang);
}

const ogLocale = (locale: string) => locale.replace('-', '_');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = getLocalePage(lang, slug);
  if (!page) return {};
  const config = getConfig();
  const { breadcrumbs } = getPageContext(page);
  const translations = getPageTranslations(page, getLocales());
  const languages = Object.fromEntries(Object.entries(translations).map(([locale, item]) => [locale, item.href]));
  const defaultTranslation = translations[getDefaultLocale()];
  if (defaultTranslation) languages['x-default'] = defaultTranslation.href;
  const title = seoTitle(page, breadcrumbs);
  const image = { url: ogImageHref(page), ...OG_SIZE, alt: page.title, type: 'image/png' };

  return {
    title,
    description: page.description,
    alternates: {
      canonical: page.href,
      languages,
      // Versão em Markdown da página, para IAs e ferramentas.
      types: { 'text/markdown': `${page.href}.md` },
    },
    openGraph: {
      type: 'article',
      siteName: config.name,
      title,
      description: page.description,
      url: page.href,
      locale: ogLocale(lang),
      alternateLocale: Object.keys(translations).filter((locale) => locale !== lang).map(ogLocale),
      images: [image],
      modifiedTime: pageLastModified(page),
      section: breadcrumbs[0],
    },
    twitter: { card: 'summary_large_image', title, description: page.description, images: [image] },
    // A área legada não é indexada nem seguida; sem noindex, vale o robots do layout (prévia grande, trecho completo).
    ...(isLegacyPage(page)
      ? { robots: { index: false, follow: false, nocache: true } }
      : page.frontmatter.noindex && { robots: { index: false, follow: true } }),
  };
}

export default async function DocPage({ params }: Props) {
  const { lang, slug } = await params;
  setRequestLocale(lang);
  const page = getLocalePage(lang, slug);
  if (!page) notFound();

  const { breadcrumbs, previous, next } = getPageContext(page);
  const config = getConfig();
  const { Content, toc } = await compilePage(page.body, page.filePath);
  const mode = page.frontmatter.mode ?? 'default';
  const jsonLd = (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildPageJsonLd(page, breadcrumbs)) }} />
  );

  if (mode === 'custom') {
    return (
      <div id="content" className="px-4 lg:pl-11">
        {jsonLd}
        <Content components={mdxComponents} />
      </div>
    );
  }

  const t = getRequestMessages();
  const updated = pageLastModified(page);

  const showToc = mode !== 'wide' && toc.length > 0;
  const eyebrow = breadcrumbs.at(-1);

  return (
    <div className="flex">
      <article className="min-w-0 flex-1 px-4 pt-8 sm:px-6 lg:pt-10 lg:pr-0 lg:pl-11">
        <div className={mode === 'wide' ? 'max-w-none' : 'mx-auto max-w-[45rem] lg:mx-0'}>
          <header id="header">
            {eyebrow && <div className="mb-2.5 text-sm font-semibold text-primary dark:text-primary-light">{eyebrow}</div>}
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl lg:leading-10 dark:text-gray-200">
                {page.title}
              </h1>
              <PageActions href={page.href} options={config.contextual?.options ?? []} siteName={config.name} />
            </div>
            {page.description && <p className="mt-2 text-lg text-gray-700 dark:text-gray-400">{page.description}</p>}
          </header>

          <div id="content" className="prose mt-8">
            <Content components={mdxComponents} />
          </div>
          <ImageZoom />
          {jsonLd}

          {updated && (
            <p className="mt-12 text-sm text-gray-500 dark:text-gray-400">
              {t.site.updated}{' '}
              <time dateTime={updated}>
                {new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date(updated))}
              </time>
            </p>
          )}

          <PageFooter previous={previous} next={next} socials={config.footer?.socials ?? {}} />
        </div>
      </article>

      {showToc && (
        <aside className="sticky top-16 ml-[5.75rem] hidden h-[calc(100vh-4rem)] w-[16.5rem] shrink-0 overflow-y-auto pt-10 pb-10 xl:block">
          <TableOfContents items={toc} />
        </aside>
      )}
    </div>
  );
}
