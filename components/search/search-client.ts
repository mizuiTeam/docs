'use client';

import type { SearchRecord } from '@/lib/search/core';

export const OPEN_SEARCH_EVENT = 'docs:open-search';

/** Abre a busca de qualquer lugar (barra mobile, atalhos). */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
}

const recordsByLocale = new Map<string, Promise<SearchRecord[]>>();

/** Carrega o índice de busca do idioma uma única vez; tenta de novo se falhar. */
export function loadSearchRecords(locale: string): Promise<SearchRecord[]> {
  let records = recordsByLocale.get(locale);
  if (!records) {
    records = fetch(`/api/search/${encodeURIComponent(locale)}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Falha ao carregar o índice de busca (${response.status})`);
        return response.json() as Promise<SearchRecord[]>;
      })
      .catch((error) => {
        recordsByLocale.delete(locale);
        throw error;
      });
    recordsByLocale.set(locale, records);
  }
  return records;
}
