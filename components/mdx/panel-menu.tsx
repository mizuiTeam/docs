import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from './icon';
import { isExternalHref } from './link';

interface PanelMenuProps {
  /** O produto aberto no menu (ex.: "Conversão"); sem ele, mostra a coluna de produtos. */
  title?: string;
  children?: ReactNode;
}

interface PanelMenuItemProps {
  icon: string;
  title: string;
  href?: string;
  children?: ReactNode;
}

/**
 * O menu do painel desenhado em HTML: à esquerda os ícones como aparecem no painel, à direita o
 * que cada item faz. Fica nítido em qualquer tela e traduz junto com a página (ao contrário de um
 * print estreito do menu).
 */
export function PanelMenu({ title, children }: PanelMenuProps) {
  return (
    <div className="panel-menu not-prose my-6 overflow-hidden rounded-2xl border border-gray-950/10 dark:border-white/10">
      {title && (
        <p className="border-b border-gray-950/10 bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-200">
          {title}
        </p>
      )}
      <ul className="divide-y divide-gray-950/5 dark:divide-white/5">{children}</ul>
    </div>
  );
}

export function PanelMenuItem({ icon, title, href, children }: PanelMenuItemProps) {
  const body = (
    <>
      <span className="flex w-16 shrink-0 items-center justify-center self-stretch border-r border-gray-950/10 bg-gray-50 py-3 dark:border-white/10 dark:bg-white/[0.03]">
        <span className="flex size-9 items-center justify-center rounded-xl bg-white text-gray-700 ring-1 ring-gray-950/10 group-hover:bg-primary/10 group-hover:text-primary dark:bg-white/5 dark:text-gray-300 dark:ring-white/10 dark:group-hover:bg-primary-light/10 dark:group-hover:text-primary-light">
          <Icon icon={icon} size={18} />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center px-5 py-3">
        <span className="block text-sm font-semibold text-gray-900 dark:text-gray-200">{title}</span>
        {children && (
          <span className="mt-0.5 block text-sm leading-6 text-gray-600 dark:text-gray-400 [&_p]:m-0">{children}</span>
        )}
      </span>
      {href && (
        <ChevronRight
          size={16}
          className="mr-4 shrink-0 self-center text-gray-400 transition-colors group-hover:text-primary dark:group-hover:text-primary-light"
          aria-hidden
        />
      )}
    </>
  );

  const className = 'group flex items-stretch';
  if (!href) {
    return (
      <li>
        <div className={className}>{body}</div>
      </li>
    );
  }
  const interactive = `${className} transition-colors hover:bg-primary/[0.03] dark:hover:bg-primary-light/[0.03]`;
  return (
    <li>
      {isExternalHref(href) ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={interactive}>
          {body}
        </a>
      ) : (
        <Link href={href} className={interactive}>
          {body}
        </Link>
      )}
    </li>
  );
}
