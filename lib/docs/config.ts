import 'server-only';
import { readFileSync } from 'node:fs';
import { cached } from '@/lib/cache';
import { resolveContentPath } from './paths';

export type NavEntry = string | NavGroup;

export interface NavGroup {
  group: string;
  icon?: string;
  expanded?: boolean;
  pages: NavEntry[];
}

export interface Anchor {
  anchor: string;
  href: string;
  icon?: string;
}

export interface Redirect {
  source: string;
  destination: string;
  permanent?: boolean;
}

/** Navegação de um idioma (navigation.languages[] do Mintlify). */
export interface LanguageNavigation extends NavigationItems {
  language: string;
  default?: boolean;
  hidden?: boolean;
  global?: { anchors?: Anchor[] };
}

interface NavigationItems {
  groups?: NavGroup[];
  pages?: NavEntry[];
}

export interface DocsConfig {
  name: string;
  description?: string;
  logo?: string | { light: string; dark: string; href?: string };
  favicon?: string | { light: string; dark: string };
  colors: { primary: string; light?: string; dark?: string };
  background?: { decoration?: 'gradient' | 'grid' | 'windows' };
  navigation: NavigationItems & {
    global?: { anchors?: Anchor[] };
    languages?: LanguageNavigation[];
  };
  navbar?: {
    links?: { label: string; href: string }[];
    primary?: { type: 'button' | 'github'; label?: string; href: string };
  };
  contextual?: { options?: ('copy' | 'view' | 'vscode' | string)[] };
  footer?: { socials?: Record<string, string> };
  redirects?: Redirect[];
  seo?: { metatags?: Record<string, string> };
}

/** docs.json é a fonte da verdade da navegação, igual ao Mintlify. */
export function getConfig(): DocsConfig {
  return cached('config', () => {
    const raw = readFileSync(resolveContentPath('docs.json'), 'utf8');
    return JSON.parse(raw) as DocsConfig;
  });
}

/** Navegação do idioma; sem navigation.languages, vale a navegação única do docs.json. */
function getLanguageNavigation(locale: string, config: DocsConfig): NavigationItems & { global?: { anchors?: Anchor[] } } {
  return config.navigation.languages?.find((language) => language.language === locale) ?? config.navigation;
}

export function getNavigationGroups(locale: string, config = getConfig()): NavGroup[] {
  const { groups, pages } = getLanguageNavigation(locale, config);
  if (groups?.length) return groups;
  if (pages?.length) return [{ group: '', pages }];
  return [];
}

/** Links fixos do topo do menu (ex.: WhatsApp), com o texto do idioma. */
export function getAnchors(locale: string, config = getConfig()): Anchor[] {
  return getLanguageNavigation(locale, config).global?.anchors ?? config.navigation.global?.anchors ?? [];
}

export function getLogo(config = getConfig()) {
  const { logo } = config;
  if (!logo) return null;
  if (typeof logo === 'string') return { light: logo, dark: logo, href: '/' };
  return { light: logo.light, dark: logo.dark, href: logo.href ?? '/' };
}

export function getFavicon(config = getConfig()) {
  const { favicon } = config;
  if (!favicon) return undefined;
  return typeof favicon === 'string' ? favicon : favicon.light;
}

/** "#7C3AED" -> "124 58 237", formato usado pelas variáveis CSS do tema. */
export function hexToRgbChannels(hex: string): string {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.replace(/./g, (c) => c + c) : value;
  const int = Number.parseInt(full, 16);
  return `${(int >> 16) & 255} ${(int >> 8) & 255} ${int & 255}`;
}
