import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Icon } from '@/components/mdx/icon';
import { getRequestMessages } from '@/lib/i18n/request';

interface PageFooterProps {
  previous?: { title: string; href: string };
  next?: { title: string; href: string };
  socials: Record<string, string>;
}

export function PageFooter({ previous, next, socials }: PageFooterProps) {
  const t = getRequestMessages();
  const socialEntries = Object.entries(socials);
  return (
    <>
      {(previous || next) && (
        <nav aria-label={t.nav.pagination} className="mt-14 flex items-center justify-between gap-4 text-sm font-medium text-gray-900 dark:text-gray-200">
          {previous ? (
            <Link href={previous.href} className="flex items-center gap-2 hover:text-gray-600 dark:hover:text-gray-400">
              <ChevronLeft size={14} />
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={next.href} className="flex items-center gap-2 text-right hover:text-gray-600 dark:hover:text-gray-400">
              {next.title}
              <ChevronRight size={14} />
            </Link>
          )}
        </nav>
      )}
      <footer className="mt-14 flex items-center gap-4 border-t border-gray-100 pt-8 pb-16 dark:border-gray-800/50">
        {socialEntries.map(([network, url]) => (
          <a
            key={network}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={network}
            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
          >
            <Icon icon={network} size={18} />
          </a>
        ))}
      </footer>
    </>
  );
}
