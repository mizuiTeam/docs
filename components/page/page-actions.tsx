'use client';

import { Check, ChevronDown, Copy, FileText } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useDismiss } from '@/hooks/use-dismiss';
import { useMessages } from '@/components/i18n/locale-provider';

interface PageActionsProps {
  href: string;
  options: string[];
  siteName: string;
}

function VsCodeIcon() {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} fill="currentColor" aria-hidden>
      <path d="M23.15 2.59 18.21.21a1.49 1.49 0 0 0-1.7.29L7.04 9.13 2.92 6a1 1 0 0 0-1.27.06L.33 7.26a1 1 0 0 0 0 1.48L3.9 12 .33 15.26a1 1 0 0 0 0 1.48l1.32 1.2a1 1 0 0 0 1.27.06l4.12-3.13 9.47 8.63a1.49 1.49 0 0 0 1.7.29l4.94-2.38A1.5 1.5 0 0 0 24 20.06V3.94a1.5 1.5 0 0 0-.85-1.35zM18 17.45 10.82 12 18 6.55z" />
    </svg>
  );
}

/** Botão "Copiar página" com o menu de contexto (docs.json → contextual.options). */
export function PageActions({ href, options, siteName }: PageActionsProps) {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const markdownHref = `${href}.md`;

  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  async function copyPage() {
    setOpen(false);
    const response = await fetch(markdownHref);
    if (!response.ok) return;
    await navigator.clipboard.writeText(await response.text());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function connectVsCode() {
    setOpen(false);
    const config = { name: siteName, type: 'http', url: `${window.location.origin}/mcp` };
    window.open(`vscode:mcp/install?${encodeURIComponent(JSON.stringify(config))}`, '_self');
  }

  const items = [
    options.includes('copy') && {
      key: 'copy',
      icon: <Copy size={16} />,
      title: t.pageActions.copy,
      description: t.pageActions.copyDescription,
      onClick: copyPage,
    },
    options.includes('view') && {
      key: 'view',
      icon: <FileText size={16} />,
      title: t.pageActions.view,
      description: t.pageActions.viewDescription,
      external: true,
      onClick: () => {
        setOpen(false);
        window.open(markdownHref, '_blank', 'noopener');
      },
    },
    options.includes('vscode') && {
      key: 'vscode',
      icon: <VsCodeIcon />,
      title: t.pageActions.vscode,
      description: t.pageActions.vscodeDescription,
      external: true,
      onClick: connectVsCode,
    },
  ].filter(Boolean) as {
    key: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    external?: boolean;
    onClick: () => void;
  }[];

  if (!items.length) return null;

  return (
    <div ref={ref} className="relative hidden shrink-0 items-center sm:flex">
      <div className="flex h-8 items-stretch overflow-hidden rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-gray-300">
        <button
          type="button"
          onClick={options.includes('copy') ? copyPage : () => setOpen((value) => !value)}
          className="flex items-center gap-2 px-3 hover:bg-gray-50 dark:hover:bg-white/5"
        >
          {copied ? <Check size={14} className="text-primary dark:text-primary-light" /> : <Copy size={14} />}
          {copied ? t.pageActions.copied : t.pageActions.copy}
        </button>
        <button
          type="button"
          aria-label={t.pageActions.more}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex items-center border-l border-gray-200 px-2 hover:bg-gray-50 dark:border-white/[0.07] dark:hover:bg-white/5"
        >
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-40 mt-2 w-64 rounded-2xl border border-gray-200 bg-white p-1 shadow-xl dark:border-white/10 dark:bg-background-dark"
        >
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              onClick={item.onClick}
              className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-gray-50 dark:hover:bg-white/5"
            >
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 dark:border-white/10 dark:text-gray-300">
                {item.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-gray-900 dark:text-gray-200">
                  {item.title} {item.external && <span aria-hidden>↗</span>}
                </span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">{item.description}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
