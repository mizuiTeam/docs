import 'server-only';
import { FALLBACK_LOCALE } from '@/lib/i18n/locale';
import { cached } from '@/lib/cache';
import { getConfig } from './config';

/**
 * Idiomas do site, definidos em navigation.languages do docs.json (formato do Mintlify).
 * O idioma padrão fica na raiz de content/ e da URL; os demais, em content/<idioma>/ e /<idioma>/.
 */
export function getLocales(): string[] {
  return cached('locales', () => {
    const languages = getConfig().navigation.languages ?? [];
    return languages.length ? languages.map((language) => language.language) : [FALLBACK_LOCALE];
  });
}

export function getDefaultLocale(): string {
  return cached('default-locale', () => {
    const languages = getConfig().navigation.languages ?? [];
    return (languages.find((language) => language.default) ?? languages[0])?.language ?? FALLBACK_LOCALE;
  });
}

/** Idioma de uma página pelo slug: "es/cashing/x" -> "es"; "cashing/x" -> idioma padrão. */
export function localeOfSlug(slug: string): string {
  const first = slug.split('/')[0];
  return first !== getDefaultLocale() && getLocales().includes(first) ? first : getDefaultLocale();
}

/** Prefixo do idioma no slug e na URL: "" no padrão, "es/" nos demais. */
export function slugPrefix(locale: string): string {
  return locale === getDefaultLocale() ? '' : `${locale}/`;
}
