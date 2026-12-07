'use client';

import { House, Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { LanguageTabs, type LanguageOption } from '@/components/i18n/language-switcher';
import { openSearch } from '@/components/search/search-client';
import { useScrollLock } from '@/hooks/use-scroll-lock';
import { useMessages } from '@/components/i18n/locale-provider';
import { Sidebar, type ClientAnchor, type ClientSidebarSection } from './sidebar';

interface MobileNavProps {
  sections: ClientSidebarSection[];
  anchors: ClientAnchor[];
  homeHref: string;
  languages: LanguageOption[];
}

const GLASS =
  'border border-white/60 bg-white/65 shadow-[0_8px_32px_rgb(0_0_0/0.12)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10 dark:bg-gray-900/55 dark:shadow-[0_8px_32px_rgb(0_0_0/0.5)]';

function BarItem({
  label,
  icon,
  active,
  href,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active?: boolean;
  href?: string;
  onClick?: () => void;
}) {
  const className = `flex h-full flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium transition-colors ${
    active ? 'text-primary dark:text-primary-light' : 'text-gray-700 active:text-gray-900 dark:text-gray-300 dark:active:text-white'
  }`;
  const content = (
    <>
      {icon}
      <span>{label}</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={className} aria-current={active ? 'page' : undefined}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className} aria-expanded={active}>
      {content}
    </button>
  );
}

/** Mobile: barra inferior flutuante (vidro) com Início, Busca e Menu. */
export function MobileNav({ sections, anchors, homeHref, languages }: MobileNavProps) {
  const t = useMessages();
  const pathname = decodeURI(usePathname());
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <nav
        aria-label={t.nav.mobileBar}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] lg:hidden"
      >
        <div className={`pointer-events-auto mx-auto flex h-16 max-w-xs items-stretch gap-1 rounded-full p-1.5 ${GLASS}`}>
          <BarItem
            label={t.nav.home}
            href={homeHref}
            active={!open && pathname === homeHref}
            icon={<House size={22} strokeWidth={1.75} />}
          />
          <BarItem
            label={t.nav.search}
            onClick={() => {
              setOpen(false);
              openSearch();
            }}
            icon={<Search size={22} strokeWidth={1.75} />}
          />
          <BarItem
            label={t.nav.menu}
            active={open}
            onClick={() => setOpen((value) => !value)}
            icon={<Menu size={22} strokeWidth={1.75} />}
          />
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <div
            className="animate-[fade-in_150ms_ease-out] fixed inset-0 bg-background-dark/30 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div
            className={`animate-[sheet-up_220ms_cubic-bezier(0.32,0.72,0,1)] fixed inset-x-2 bottom-2 flex max-h-[85dvh] flex-col overflow-hidden rounded-[1.75rem] pb-[env(safe-area-inset-bottom)] ${GLASS} bg-white/85 dark:bg-gray-900/80`}
          >
            <div className="flex shrink-0 items-center justify-between px-5 pt-3 pb-1">
              <span className="mx-auto h-1 w-10 rounded-full bg-gray-400/40" aria-hidden />
            </div>
            <div className="flex shrink-0 items-center justify-between px-5 pb-1">
              <span className="text-base font-semibold text-gray-900 dark:text-gray-100">{t.nav.menu}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.nav.closeMenu}
                className="flex size-8 items-center justify-center rounded-full bg-gray-500/10 text-gray-600 dark:text-gray-300"
              >
                <X size={16} />
              </button>
            </div>
            <div className="shrink-0 px-5 pt-2 pb-1">
              <LanguageTabs languages={languages} onNavigate={() => setOpen(false)} />
            </div>
            <div data-sidebar-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
              <Sidebar sections={sections} anchors={anchors} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
