'use client';

import { Check, Globe } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { useDismiss } from '@/hooks/use-dismiss';
import { switchLocalePath } from '@/lib/i18n/locale';
import { useLocale, useMessages } from './locale-provider';

export interface LanguageOption {
  code: string;
  name: string;
  /** Página inicial do idioma, usada quando a página atual não tem tradução. */
  homeHref: string;
  /** URLs das páginas existentes no idioma. */
  hrefs: string[];
}

/** Links para a página atual em cada idioma (ou a inicial, se não houver tradução). */
function useLanguageLinks(languages: LanguageOption[]) {
  const pathname = decodeURI(usePathname());
  const { locale, defaultLocale } = useLocale();
  return languages.map((language) => {
    const target = switchLocalePath(pathname, locale, language.code, defaultLocale);
    return {
      ...language,
      active: language.code === locale,
      href: language.hrefs.includes(target) ? target : language.homeHref,
    };
  });
}

const shortCode = (code: string) => code.split('-')[0].toUpperCase();

/** Seletor de idioma da barra superior (desktop). */
export function LanguageMenu({ languages }: { languages: LanguageOption[] }) {
  const t = useMessages();
  const links = useLanguageLinks(languages);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  if (links.length < 2) return null;
  const current = links.find((link) => link.active);

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button
        type="button"
        aria-label={t.language.label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <Globe size={16} strokeWidth={1.75} />
        {current && shortCode(current.code)}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-50 mt-1 w-40 rounded-xl border border-gray-200 bg-white p-1 shadow-lg dark:border-white/10 dark:bg-background-dark"
        >
          {links.map((link) => (
            <Link
              key={link.code}
              href={link.href}
              hrefLang={link.code}
              lang={link.code}
              role="menuitemradio"
              aria-checked={link.active}
              onClick={close}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-white/5 ${
                link.active ? 'text-primary dark:text-primary-light' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <span className="flex-1">{link.name}</span>
              {link.active && <Check size={14} />}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** Seletor de idioma em abas, usado no menu do celular. */
export function LanguageTabs({ languages, onNavigate }: { languages: LanguageOption[]; onNavigate?: () => void }) {
  const t = useMessages();
  const links = useLanguageLinks(languages);
  if (links.length < 2) return null;

  return (
    <nav aria-label={t.language.label} className="flex gap-1 rounded-full bg-gray-500/10 p-1">
      {links.map((link) => (
        <Link
          key={link.code}
          href={link.href}
          hrefLang={link.code}
          lang={link.code}
          aria-current={link.active ? 'true' : undefined}
          onClick={onNavigate}
          className={`flex-1 rounded-full px-3 py-1.5 text-center text-sm font-medium transition-colors ${
            link.active
              ? 'bg-white text-gray-900 shadow-sm dark:bg-white/15 dark:text-white'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          {link.name}
        </Link>
      ))}
    </nav>
  );
}
