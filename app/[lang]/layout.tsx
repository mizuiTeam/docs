import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from 'next-themes';
import { Inter } from 'next/font/google';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Background } from '@/components/layout/background';
import { LocaleProvider } from '@/components/i18n/locale-provider';
import type { LanguageOption } from '@/components/i18n/language-switcher';
import { MobileNav } from '@/components/layout/mobile-nav';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar, type ClientSidebarItem } from '@/components/layout/sidebar';
import { Icon } from '@/components/mdx/icon';
import { SearchDialog } from '@/components/search/search-dialog';
import { getAnchors, getConfig, getFavicon, getLogo, hexToRgbChannels } from '@/lib/docs/config';
import { getDefaultLocale, getLocales } from '@/lib/docs/locales';
import { getFirstPageHref, getLocaleHrefs, getSidebar, type SidebarItem } from '@/lib/docs/navigation';
import { getMessages, localePrefix } from '@/lib/i18n/locale';
import { setRequestLocale } from '@/lib/i18n/request';
import { getOrigin } from '@/lib/site';
import 'katex/dist/katex.min.css';
import '../globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return getLocales().map((lang) => ({ lang }));
}

/** Página inicial do idioma: "/" no padrão, "/es" nos demais (redireciona para a primeira página). */
function homeHref(locale: string) {
  return getFirstPageHref(locale) ?? (localePrefix(locale, getDefaultLocale()) || '/');
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { lang } = await params;
  const config = getConfig();
  const origin = getOrigin();
  const t = getMessages(lang);
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    applicationName: config.name,
    title: { default: `${t.site.helpCenter} ${config.name}`, template: `%s - ${config.name}` },
    description: t.site.description,
    // Prévia grande de imagem e trecho completo nos buscadores e respostas de IA.
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    formatDetection: { telephone: false },
    icons: { icon: getFavicon(config), apple: '/favicon/apple-touch-icon.png' },
    manifest: '/favicon/site.webmanifest',
    openGraph: {
      siteName: config.name,
      type: 'website',
      locale: lang.replace('-', '_'),
      images: [{ url: '/favicon/og_thumb.png', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
    other: config.seo?.metatags,
  };
}

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c10' },
  ],
};

function toClientItems(items: SidebarItem[]): ClientSidebarItem[] {
  return items.map((item) =>
    item.type === 'page'
      ? { ...item, icon: item.icon ? <Icon icon={item.icon} size={16} /> : undefined }
      : {
          ...item,
          icon: item.icon ? <Icon icon={item.icon} size={16} /> : undefined,
          items: toClientItems(item.items),
        },
  );
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  // Só chegam aqui os idiomas do docs.json: o next.config manda o resto para o idioma padrão.
  if (!getLocales().includes(lang)) notFound();
  setRequestLocale(lang);
  const config = getConfig();
  const home = homeHref(lang);
  const logo = getLogo(config);
  const languages: LanguageOption[] = getLocales().map((code) => ({
    code,
    name: getMessages(code).language.name,
    homeHref: homeHref(code),
    hrefs: getLocaleHrefs(code),
  }));
  const { primary, light = primary, dark = primary } = config.colors;
  const themeVars = `:root{--primary:${hexToRgbChannels(primary)};--primary-light:${hexToRgbChannels(light)};--primary-dark:${hexToRgbChannels(dark)}}`;

  const sections = getSidebar(lang).map((section) => ({ title: section.title, items: toClientItems(section.items) }));
  const anchors = getAnchors(lang).map((anchor) => ({
    anchor: anchor.anchor,
    href: anchor.href,
    icon: anchor.icon ? <Icon icon={anchor.icon} size={14} /> : undefined,
  }));
  const primaryLink = config.navbar?.primary;

  return (
    <html lang={lang} className={inter.variable} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeVars }} />
      </head>
      <body className="relative min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <LocaleProvider locale={lang} defaultLocale={getDefaultLocale()}>
            <Background decoration={config.background?.decoration} />
            <Navbar
              logo={logo && { ...logo, href: logo.href === '/' ? home : logo.href }}
              name={config.name}
              links={config.navbar?.links ?? []}
              primary={primaryLink ? { label: primaryLink.label ?? 'GitHub', href: primaryLink.href } : undefined}
              languages={languages}
            />
            <MobileNav sections={sections} anchors={anchors} homeHref={home} languages={languages} />
            <div className="mx-auto max-w-[90rem] lg:flex lg:px-4">
              <aside
                data-sidebar-scroll
                className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[18rem] shrink-0 overflow-y-auto [scrollbar-width:none] lg:block [&::-webkit-scrollbar]:hidden"
              >
                <Sidebar sections={sections} anchors={anchors} />
              </aside>
              <main className="min-w-0 flex-1 pb-24 lg:pb-0">{children}</main>
            </div>
            <SearchDialog />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
