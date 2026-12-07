'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { FALLBACK_LOCALE, getMessages } from '@/lib/i18n/locale';

interface LocaleValue {
  locale: string;
  defaultLocale: string;
}

const LocaleContext = createContext<LocaleValue>({ locale: FALLBACK_LOCALE, defaultLocale: FALLBACK_LOCALE });

/** Disponibiliza o idioma da página para os componentes de cliente. */
export function LocaleProvider({ locale, defaultLocale, children }: LocaleValue & { children: ReactNode }) {
  return <LocaleContext.Provider value={{ locale, defaultLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleValue {
  return useContext(LocaleContext);
}

/** Textos da interface no idioma da página. */
export function useMessages() {
  return getMessages(useLocale().locale);
}
