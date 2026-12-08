import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Icon } from '@/components/mdx/icon';
import { getRequestMessages } from '@/lib/i18n/request';

interface PageFooterProps {
  previous?: { title: string; href: string };
  next?: { title: string; href: string };
  socials: Record<string, string>;
}

/** O perfil mostrado no botão: "@mizuioficial" nas redes, o endereço sem protocolo no resto. */
function socialHandle(url: string) {
  const { hostname, pathname } = new URL(url);
  const last = pathname.split('/').filter(Boolean).pop() ?? '';
  if (/instagram|tiktok|youtube|linkedin/.test(hostname) && last) return `@${last.replace(/^@/, '')}`;
  return `${hostname.replace(/^www\./, '')}${pathname.replace(/\/$/, '')}`;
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
      {socialEntries.length > 0 && (
        <footer className="mt-14 border-t border-gray-100 pt-8 pb-16 dark:border-gray-800/50">
          <p className="text-base font-semibold text-gray-900 dark:text-gray-200">{t.follow.title}</p>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{t.follow.description}</p>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {socialEntries.map(([network, url]) => (
              <li key={network}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-2xl border border-gray-950/10 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/5 dark:border-white/10 dark:hover:border-primary-light/40 dark:hover:bg-primary-light/5"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary-light/10 dark:text-primary-light">
                    <Icon icon={network} size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-gray-900 dark:text-gray-200">
                      {t.follow.networks[network] ?? network}
                    </span>
                    <span className="block truncate text-xs text-gray-500 dark:text-gray-400">{socialHandle(url)}</span>
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="ml-auto shrink-0 text-gray-400 transition-colors group-hover:text-primary dark:group-hover:text-primary-light"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </footer>
      )}
    </>
  );
}
