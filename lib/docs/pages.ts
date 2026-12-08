import 'server-only';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { cached } from '@/lib/cache';
import { localeOfSlug, slugPrefix } from './locales';
import { CONTENT_ROOT } from './paths';

export interface Frontmatter {
  title?: string;
  description?: string;
  sidebarTitle?: string;
  icon?: string;
  /** "wide" esconde o sumário lateral; "custom" esconde sidebar e sumário. */
  mode?: 'default' | 'wide' | 'custom';
  hidden?: boolean;
  noindex?: boolean;
  [key: string]: unknown;
}

export interface Page {
  /** Caminho sem extensão, ex.: "cashing/integracoes/bling". */
  slug: string;
  /** Idioma da página ("pt-BR", "es"), pelo prefixo do caminho. */
  locale: string;
  href: string;
  filePath: string;
  frontmatter: Frontmatter;
  title: string;
  sidebarTitle: string;
  description?: string;
  /** Conteúdo MDX sem o frontmatter. */
  body: string;
}

// snippets/ guarda trechos importados pelas páginas; não são páginas.
const IGNORED_DIRS = new Set(['snippets']);
const IGNORED_ROOT_FILES = new Set(['readme.md', 'license.md', 'changelog.md']);
const CONTENT_EXTENSIONS = new Set(['.mdx', '.md']);

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name) && !entry.name.startsWith('.')) walk(full, files);
    } else if (CONTENT_EXTENSIONS.has(path.extname(entry.name))) {
      if (dir === CONTENT_ROOT && IGNORED_ROOT_FILES.has(entry.name.toLowerCase())) continue;
      files.push(full);
    }
  }
  return files;
}

function toSlug(filePath: string): string {
  const relative = path.relative(CONTENT_ROOT, filePath).split(path.sep).join('/');
  const withoutExt = relative.replace(/\.(mdx|md)$/, '');
  return withoutExt === 'index' ? '' : withoutExt.replace(/\/index$/, '');
}

function humanize(slug: string): string {
  const last = slug.split('/').pop() || slug;
  const text = last.replace(/[-_]+/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function loadPage(filePath: string): Page {
  const { data, content } = matter(readFileSync(filePath, 'utf8'));
  const frontmatter = data as Frontmatter;
  const slug = toSlug(filePath);
  const title = frontmatter.title ?? humanize(slug);
  return {
    slug,
    locale: localeOfSlug(slug),
    href: `/${slug}`,
    filePath,
    frontmatter,
    title,
    sidebarTitle: frontmatter.sidebarTitle ?? title,
    description: frontmatter.description,
    body: content,
  };
}

export function getAllPages(): Page[] {
  return cached('pages', () => walk(CONTENT_ROOT).map(loadPage));
}

function pageMap(): Map<string, Page> {
  return cached('page-map', () => new Map(getAllPages().map((page) => [page.slug, page])));
}

/** Normaliza referências do docs.json ("/cashing/x", "cashing/x.mdx") para slug. */
function normalizeRef(ref: string): string {
  return ref.replace(/^\/+/, '').replace(/\.(mdx|md)$/, '').replace(/\/index$/, '').replace(/^index$/, '');
}

export function getPage(ref: string): Page | undefined {
  return pageMap().get(normalizeRef(ref));
}

/** Converte os segmentos da URL de volta no slug da página. */
export function slugFromParams(slug: string[]): string {
  return slug.map((part) => decodeURIComponent(part)).join('/');
}

/** Parâmetros da rota .md: o slug completo, com o prefixo do idioma. */
export function getMarkdownParams(): { slug: string[] }[] {
  return getAllPages()
    .filter((page) => page.slug)
    .map((page) => ({ slug: page.slug.split('/') }));
}

/** Parâmetros da rota [lang]/[...slug]: o slug sem o prefixo do idioma. */
export function getLocalePageParams(locale: string): { slug: string[] }[] {
  const prefix = slugPrefix(locale);
  return getAllPages()
    .filter((page) => page.locale === locale && page.slug.length > prefix.length)
    .map((page) => ({ slug: page.slug.slice(prefix.length).split('/') }));
}

/** Página a partir dos parâmetros da rota [lang]/[...slug]. */
export function getLocalePage(locale: string, slug: string[]): Page | undefined {
  const page = getPage(`${slugPrefix(locale)}${slugFromParams(slug)}`);
  return page?.locale === locale ? page : undefined;
}

/**
 * Área interna com os apps antigos (content/legacy e content/<idioma>/legacy): só para o time, por link.
 * Fica fora da navegação (logo, do sitemap, da busca, do llms.txt e do MCP) e não é indexada.
 */
export const LEGACY_DIR = 'legacy';

export function isLegacyPage(page: Page): boolean {
  const localSlug = page.slug.slice(slugPrefix(page.locale).length);
  return localSlug === LEGACY_DIR || localSlug.startsWith(`${LEGACY_DIR}/`);
}

/** A mesma página em cada idioma em que existe: { "pt-BR": Page, es: Page }. */
export function getPageTranslations(page: Page, locales: string[]): Record<string, Page> {
  const localSlug = page.slug.slice(slugPrefix(page.locale).length);
  const translations: Record<string, Page> = {};
  for (const locale of locales) {
    const translation = getPage(`${slugPrefix(locale)}${localSlug}`);
    if (translation?.locale === locale) translations[locale] = translation;
  }
  return translations;
}
