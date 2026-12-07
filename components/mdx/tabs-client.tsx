'use client';

import { useId, useState, type ReactNode } from 'react';

interface TabsClientProps {
  titles: string[];
  panels: ReactNode[];
  variant: 'tabs' | 'code';
  /** Elemento exibido à direita da barra de abas (ex.: botão de copiar). */
  actions?: ReactNode;
}

export function TabsClient({ titles, panels, variant, actions }: TabsClientProps) {
  const [active, setActive] = useState(0);
  const id = useId();
  const isCode = variant === 'code';

  return (
    <div className={isCode ? 'code-block code-group not-prose my-5 overflow-hidden rounded-2xl border border-gray-950/10 bg-gray-50 dark:border-white/10 dark:bg-white/5' : 'tabs my-5'}>
      <div
        role="tablist"
        className={
          isCode
            ? 'flex items-center justify-between gap-2 border-b border-gray-950/5 pr-2.5 text-xs dark:border-white/5'
            : 'not-prose mb-6 flex gap-x-6 overflow-x-auto border-b border-gray-200 text-sm dark:border-gray-200/10'
        }
      >
        <div className={isCode ? 'flex overflow-x-auto px-2' : 'contents'}>
          {titles.map((title, index) => {
            const selected = index === active;
            return (
              <button
                key={`${title}-${index}`}
                id={`${id}-tab-${index}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${id}-panel-${index}`}
                onClick={() => setActive(index)}
                className={
                  isCode
                    ? `relative px-2 py-2.5 font-medium whitespace-nowrap ${
                        selected
                          ? 'text-primary after:absolute after:inset-x-2 after:bottom-0 after:h-px after:bg-primary dark:text-primary-light dark:after:bg-primary-light'
                          : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                      }`
                    : `-mb-px border-b pt-3 pb-2.5 font-semibold whitespace-nowrap ${
                        selected
                          ? 'border-primary text-primary dark:border-primary-light dark:text-primary-light'
                          : 'border-transparent text-gray-900 hover:border-gray-300 dark:text-gray-200 dark:hover:border-gray-700'
                      }`
                }
              >
                {title}
              </button>
            );
          })}
        </div>
        {actions}
      </div>
      {panels.map((panel, index) => (
        <div
          key={index}
          id={`${id}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== active}
        >
          {panel}
        </div>
      ))}
    </div>
  );
}
