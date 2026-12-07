'use client';

import { AlignLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/mdx/headings';
import { useMessages } from '@/components/i18n/locale-provider';

const OFFSET = 112;

/** "Nesta página": destaca a seção visível conforme a rolagem. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const t = useMessages();
  const [activeId, setActiveId] = useState(items[0]?.id);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!headings.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActiveId(headings[headings.length - 1].id);
        return;
      }
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top - OFFSET <= 0) current = heading.id;
        else break;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [items]);

  return (
    <div id="table-of-contents" className="text-sm leading-6">
      <div className="mb-2 flex items-center gap-2 font-medium text-gray-700 dark:text-gray-300">
        <AlignLeft size={14} aria-hidden />
        {t.toc.title}
      </div>
      <ul>
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id} style={{ paddingLeft: item.depth === 3 ? 13 : 0 }}>
              <a
                href={`#${encodeURIComponent(item.id)}`}
                className={`block py-1 ${
                  active
                    ? 'font-medium text-primary dark:text-primary-light'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
