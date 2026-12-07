'use client';

import { FileText, Hash, Search as SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useScrollLock } from '@/hooks/use-scroll-lock';
import { search, type SearchRecord } from '@/lib/search/core';
import { useLocale, useMessages } from '@/components/i18n/locale-provider';
import { loadSearchRecords, OPEN_SEARCH_EVENT } from './search-client';

/** Janela de busca (Ctrl+K / ⌘K), com navegação por teclado. */
export function SearchDialog() {
  const t = useMessages();
  const { locale } = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<SearchRecord[] | null>(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => (records ? search(records, query, 20) : []), [records, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActive(0);
  }, []);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    setError(false);
    loadSearchRecords(locale)
      .then(setRecords)
      .catch(() => setError(true));
  }, [open, locale]);

  useScrollLock(open);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  function go(href: string) {
    close();
    router.push(href);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && results[active]) {
      event.preventDefault();
      go(results[active].href);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-center px-4 pt-[6vh] sm:pt-2" role="dialog" aria-modal="true" aria-label={t.search.label}>
      <div className="fixed inset-0 bg-background-dark/20 backdrop-blur-sm dark:bg-background-dark/60" onClick={close} />
      <div
        className="relative flex h-fit max-h-[70vh] w-full max-w-[40rem] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-background-dark"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-gray-100 px-4 dark:border-white/5">
          <SearchIcon size={16} className="shrink-0 text-gray-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.label}
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-result-${active}` : undefined}
            className="h-12 flex-1 bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-400 sm:text-sm dark:text-gray-200"
          />
          <button type="button" onClick={close} className="text-sm font-medium text-primary sm:hidden dark:text-primary-light">
            {t.search.cancel}
          </button>
        </div>

        {query.trim() && (
          <ul id="search-results" ref={listRef} role="listbox" className="overflow-y-auto p-2">
            {error && <li className="px-3 py-6 text-center text-sm text-gray-500">{t.search.error}</li>}
            {!error && !records && <li className="px-3 py-6 text-center text-sm text-gray-500">{t.search.loading}</li>}
            {!error && records && results.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-gray-500">{t.search.noResults(query)}</li>
            )}
            {results.map((result, index) => {
              const title = result.heading || result.pageTitle;
              const path = [...result.breadcrumbs, ...(result.heading ? [result.pageTitle] : [])].join(' › ');
              const selected = index === active;
              const ResultIcon = result.heading ? Hash : FileText;
              return (
                <li
                  key={result.href}
                  id={`search-result-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(result.href)}
                  className={`flex cursor-pointer gap-2.5 rounded-xl px-3 py-2 ${selected ? 'bg-primary/10 dark:bg-primary-light/10' : ''}`}
                >
                  <ResultIcon
                    size={14}
                    className={`mt-1 shrink-0 ${selected ? 'text-primary dark:text-primary-light' : 'text-gray-500'}`}
                  />
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-medium ${selected ? 'text-primary dark:text-primary-light' : 'text-gray-900 dark:text-gray-200'}`}>
                      {title}
                    </p>
                    {path && <p className="truncate text-xs text-gray-500 dark:text-gray-400">{path}</p>}
                    {result.snippet && <p className="mt-0.5 line-clamp-2 text-xs text-gray-500 dark:text-gray-500">{result.snippet}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="hidden items-center gap-4 border-t border-gray-100 px-4 py-2 text-xs text-gray-500 sm:flex dark:border-white/5">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-gray-200 px-1 font-sans dark:border-white/10">↑↓</kbd> {t.search.navigate}
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-gray-200 px-1 font-sans dark:border-white/10">↵</kbd> {t.search.open}
          </span>
          <button type="button" onClick={close} className="ml-auto flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300">
            <kbd className="rounded border border-gray-200 px-1 font-sans dark:border-white/10">esc</kbd> {t.search.close}
          </button>
        </div>
      </div>
    </div>
  );
}
