'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMessages } from '@/components/i18n/locale-provider';

export type ClientSidebarItem =
  | { type: 'page'; title: string; href: string; icon?: ReactNode }
  | { type: 'group'; title: string; icon?: ReactNode; expanded?: boolean; items: ClientSidebarItem[] };

export interface ClientSidebarSection {
  title: string;
  items: ClientSidebarItem[];
}

export interface ClientAnchor {
  anchor: string;
  href: string;
  icon?: ReactNode;
}

const INDENT = 12;
const BASE_PADDING = 16;

function containsPath(items: ClientSidebarItem[], pathname: string): boolean {
  return items.some((item) => (item.type === 'page' ? item.href === pathname : containsPath(item.items, pathname)));
}

function SidebarGroup({
  item,
  depth,
  pathname,
  onNavigate,
}: {
  item: Extract<ClientSidebarItem, { type: 'group' }>;
  depth: number;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = containsPath(item.items, pathname);
  const [open, setOpen] = useState(Boolean(item.expanded) || active);

  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        style={{ paddingLeft: BASE_PADDING + depth * INDENT }}
        className="group flex w-full items-center gap-x-2.5 rounded-xl py-1.5 pr-3 text-left text-sm leading-6 text-gray-700 hover:bg-gray-600/5 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-200/5 dark:hover:text-gray-300"
      >
        {item.icon && <span className="flex size-4 shrink-0 items-center">{item.icon}</span>}
        <span>{item.title}</span>
        <ChevronRight
          size={12}
          strokeWidth={2}
          className={`-ml-1 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-90' : ''}`}
          aria-hidden
        />
      </button>
      {open && (
        <ul className="mt-px space-y-px">
          <SidebarItems items={item.items} depth={depth + 1} pathname={pathname} onNavigate={onNavigate} />
        </ul>
      )}
    </li>
  );
}

function SidebarItems({
  items,
  depth,
  pathname,
  onNavigate,
}: {
  items: ClientSidebarItem[];
  depth: number;
  pathname: string;
  onNavigate?: () => void;
}) {
  return items.map((item) => {
    if (item.type === 'group') {
      return (
        <SidebarGroup key={`group:${item.title}`} item={item} depth={depth} pathname={pathname} onNavigate={onNavigate} />
      );
    }
    const active = item.href === pathname;
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          data-active={active || undefined}
          style={{ paddingLeft: BASE_PADDING + depth * INDENT }}
          className={`flex items-center gap-x-2.5 rounded-xl py-1.5 pr-3 text-sm leading-6 ${
            active
              ? 'bg-primary/10 font-medium text-primary dark:bg-primary-light/10 dark:text-primary-light'
              : 'text-gray-700 hover:bg-gray-600/5 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-200/5 dark:hover:text-gray-300'
          }`}
        >
          {item.icon && <span className="flex size-4 shrink-0 items-center">{item.icon}</span>}
          <span className="break-words">{item.title}</span>
        </Link>
      </li>
    );
  });
}

export function Sidebar({
  sections,
  anchors,
  onNavigate,
}: {
  sections: ClientSidebarSection[];
  anchors: ClientAnchor[];
  onNavigate?: () => void;
}) {
  const t = useMessages();
  const pathname = decodeURI(usePathname());
  const ref = useRef<HTMLElement>(null);

  // Mantém o item ativo visível ao abrir a página (como no Mintlify).
  useEffect(() => {
    const container = ref.current?.closest('[data-sidebar-scroll]');
    const activeLink = ref.current?.querySelector<HTMLElement>('[data-active]');
    if (!container || !activeLink) return;
    const containerRect = container.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (linkRect.top < containerRect.top || linkRect.bottom > containerRect.bottom) {
      container.scrollTop += linkRect.top - containerRect.top - containerRect.height / 2;
    }
  }, [pathname]);

  return (
    <nav ref={ref} aria-label={t.nav.sidebar} className="pt-5 pb-10 text-sm">
      {anchors.length > 0 && (
        <ul className="mt-2 mb-8 space-y-1">
          {anchors.map((anchor) => (
            <li key={anchor.href}>
              <a
                href={anchor.href}
                target={anchor.href.startsWith('http') ? '_blank' : undefined}
                rel={anchor.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-x-4 rounded-xl px-4 py-1.5 font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-200"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md text-gray-500 ring-1 ring-gray-400/25 group-hover:ring-gray-600/30 dark:text-gray-400 dark:ring-gray-600/40 dark:group-hover:ring-gray-500/50">
                  {anchor.icon}
                </span>
                {anchor.anchor}
              </a>
            </li>
          ))}
        </ul>
      )}
      {sections.map((section, index) => (
        <div key={`${section.title}-${index}`} className={index > 0 ? 'mt-8' : undefined}>
          {section.title && (
            <h5 className="mb-3.5 pl-4 text-sm font-semibold text-gray-900 dark:text-gray-200">{section.title}</h5>
          )}
          <ul className="space-y-px">
            <SidebarItems items={section.items} depth={0} pathname={pathname} onNavigate={onNavigate} />
          </ul>
        </div>
      ))}
    </nav>
  );
}
