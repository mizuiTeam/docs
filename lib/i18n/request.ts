import 'server-only';
import { cache } from 'react';
import { getDefaultLocale } from '@/lib/docs/locales';
import { getMessages } from './locale';

// Idioma da renderização atual, compartilhado pelos Server Components (inclusive os do MDX).
const requestStore = cache(() => ({ locale: '' }));

/** Chame no início do layout e da página de cada rota [lang]. */
export function setRequestLocale(locale: string) {
  requestStore().locale = locale;
}

export function getRequestLocale(): string {
  return requestStore().locale || getDefaultLocale();
}

export function getRequestMessages() {
  return getMessages(getRequestLocale());
}
