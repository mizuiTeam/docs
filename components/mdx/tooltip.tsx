import type { ReactNode } from 'react';

export function Tooltip({ tip, children }: { tip: string; children?: ReactNode }) {
  return (
    <span className="group/tooltip relative inline-block border-b border-dashed border-gray-400 dark:border-gray-500" tabIndex={0}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-xs -translate-x-1/2 rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs text-white opacity-0 transition-opacity group-hover/tooltip:opacity-100 group-focus/tooltip:opacity-100 dark:bg-gray-800"
      >
        {tip}
      </span>
    </span>
  );
}
