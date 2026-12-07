import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, isImageIcon } from './icon';
import { isExternalHref } from './link';

interface CardProps {
  title?: ReactNode;
  icon?: string;
  iconType?: string;
  color?: string;
  href?: string;
  img?: string;
  horizontal?: boolean;
  cta?: string;
  children?: ReactNode;
}

const TITLE_CLASS = 'not-prose text-base font-semibold text-gray-800 dark:text-white';
const CONTENT_CLASS = 'card-content prose-card text-base font-normal leading-6 text-gray-600 dark:text-gray-400';

export function Card({ title, icon, color, href, img, horizontal, cta, children }: CardProps) {
  const ctaNode = cta && href && (
    <span className="mt-4 inline-flex text-sm font-medium text-primary dark:text-primary-light">{cta} →</span>
  );

  // Logo (icon="/images/...") fica ao lado do título, com o texto embaixo.
  const logoBody = icon && isImageIcon(icon) && (
    <>
      <div className="flex items-center gap-3">
        <Icon
          icon={icon}
          size={40}
          className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-gray-950/10 dark:ring-white/10"
        />
        {title && <h2 className={TITLE_CLASS}>{title}</h2>}
      </div>
      {children && <div className={`${CONTENT_CLASS} mt-3`}>{children}</div>}
      {ctaNode}
    </>
  );

  const body = logoBody || (
    <>
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" className="-mx-6 -mt-5 mb-5 block w-[calc(100%+3rem)] max-w-none object-cover" />
      )}
      <div className={horizontal ? 'flex items-center gap-3' : undefined}>
        {icon && (
          <div className="h-6 w-6 text-primary dark:text-primary-light" style={color ? { color } : undefined}>
            <Icon icon={icon} size={24} />
          </div>
        )}
        <div className={icon && !horizontal ? 'mt-4' : undefined}>
          {title && <h2 className={TITLE_CLASS}>{title}</h2>}
          {children && <div className={`${CONTENT_CLASS} mt-1`}>{children}</div>}
          {ctaNode}
        </div>
      </div>
    </>
  );

  const className =
    'card not-prose group relative block h-full w-full overflow-hidden rounded-2xl border border-gray-950/10 bg-white px-6 py-5 dark:border-white/10 dark:bg-background-dark';

  if (!href) return <div className={className}>{body}</div>;

  const interactive = `${className} cursor-pointer transition-colors hover:border-primary dark:hover:border-primary-light`;
  if (isExternalHref(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={interactive}>
        {body}
      </a>
    );
  }
  return (
    <Link href={href} className={interactive}>
      {body}
    </Link>
  );
}

const COLUMNS: Record<number, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
};

export function CardGroup({ cols = 2, children }: { cols?: number; children?: ReactNode }) {
  return <div className={`card-group not-prose my-5 grid gap-4 ${COLUMNS[cols] ?? COLUMNS[2]}`}>{children}</div>;
}
