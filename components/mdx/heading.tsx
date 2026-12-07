import { Link2 } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import { getRequestMessages } from '@/lib/i18n/request';

type HeadingProps = HTMLAttributes<HTMLHeadingElement>;

/** Heading com link de âncora ao passar o mouse. */
function createHeading(Tag: 'h2' | 'h3' | 'h4') {
  return function Heading({ id, children, ...props }: HeadingProps) {
    const t = getRequestMessages();
    return (
      <Tag id={id} {...props} className="group relative scroll-mt-24">
        {id && (
          <a
            href={`#${id}`}
            aria-label={t.content.headingLink}
            className="absolute top-1/2 -left-8 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-gray-400 opacity-0 ring-1 ring-gray-400/30 transition-opacity group-hover:opacity-100 hover:text-gray-700 dark:ring-gray-700/30 dark:hover:text-gray-200"
          >
            <Link2 size={12} aria-hidden />
          </a>
        )}
        {children}
      </Tag>
    );
  };
}

export const H2 = createHeading('h2');
export const H3 = createHeading('h3');
export const H4 = createHeading('h4');
