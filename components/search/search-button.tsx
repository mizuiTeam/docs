'use client';

import { Search as SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocale, useMessages } from '@/components/i18n/locale-provider';
import { loadSearchRecords, openSearch } from './search-client';

/** Campo de busca da barra superior (desktop). */
export function SearchButton() {
  const t = useMessages();
  const { locale } = useLocale();
  const [shortcut, setShortcut] = useState('Ctrl K');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('⌘K');
  }, []);

  return (
    <button
      type="button"
      onClick={openSearch}
      onMouseEnter={() => void loadSearchRecords(locale).catch(() => undefined)}
      className="hidden h-9 w-full max-w-[28rem] items-center gap-2 rounded-xl bg-white pr-3 pl-3.5 text-sm text-gray-500 shadow-xs ring-1 ring-gray-400/30 hover:ring-gray-600/30 lg:flex dark:bg-white/[0.03] dark:text-white/50 dark:ring-white/10 dark:hover:ring-white/20"
    >
      <SearchIcon size={16} className="shrink-0" />
      <span className="flex-1 text-left">{t.search.placeholder}</span>
      <kbd className="font-sans text-xs font-semibold text-gray-500 dark:text-white/50">{shortcut}</kbd>
    </button>
  );
}
