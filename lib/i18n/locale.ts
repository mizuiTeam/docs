import { MESSAGES, type Messages } from '@/i18n/messages';

/** Idioma usado quando o docs.json não declara navigation.languages. */
export const FALLBACK_LOCALE = 'pt-BR';

/** Textos da interface no idioma pedido (idioma sem tradução cai no padrão). */
export function getMessages(locale: string): Messages {
  return MESSAGES[locale] ?? MESSAGES[FALLBACK_LOCALE];
}

/** Prefixo de URL do idioma: "" no padrão, "/es" nos demais. */
export function localePrefix(locale: string, defaultLocale: string): string {
  return locale === defaultLocale ? '' : `/${locale}`;
}

/** Caminho equivalente em outro idioma: "/cashing/x" <-> "/es/cashing/x". */
export function switchLocalePath(pathname: string, from: string, to: string, defaultLocale: string): string {
  const fromPrefix = localePrefix(from, defaultLocale);
  const bare =
    fromPrefix && (pathname === fromPrefix || pathname.startsWith(`${fromPrefix}/`))
      ? pathname.slice(fromPrefix.length)
      : pathname;
  return `${localePrefix(to, defaultLocale)}${bare === '/' ? '' : bare}` || '/';
}
