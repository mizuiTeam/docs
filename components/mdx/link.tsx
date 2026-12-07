import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';

export function isExternalHref(href: string) {
  return /^(https?:)?\/\//.test(href) || /^(mailto|tel|vscode):/.test(href);
}

/** Links do conteúdo: internos via next/link, externos em nova aba (como no Mintlify). */
export function MdxLink({ href = '', children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  if (isExternalHref(href)) {
    const opensTab = /^(https?:)?\/\//.test(href);
    return (
      <a href={href} {...(opensTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
