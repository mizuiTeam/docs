'use client';

import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDismiss } from '@/hooks/use-dismiss';
import { useMessages } from '@/components/i18n/locale-provider';

const OPTIONS = [
  { value: 'system', Icon: Monitor },
  { value: 'light', Icon: Sun },
  { value: 'dark', Icon: Moon },
] as const;

/** Seletor de tema: sistema, claro ou escuro. */
export function ThemeToggle() {
  const t = useMessages();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const current = OPTIONS.find((option) => option.value === (mounted ? theme : 'system')) ?? OPTIONS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={t.theme.toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-8 items-center justify-center rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <current.Icon size={16} strokeWidth={1.75} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-50 mt-1 w-36 rounded-xl border border-gray-200 bg-white p-1 shadow-lg dark:border-white/10 dark:bg-background-dark"
        >
          {OPTIONS.map(({ value, Icon }) => {
            const selected = mounted && theme === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-white/5 ${
                  selected ? 'text-primary dark:text-primary-light' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <Icon size={14} />
                <span className="flex-1 text-left">{t.theme[value]}</span>
                {selected && <Check size={14} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
