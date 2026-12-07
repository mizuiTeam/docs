'use client';

import { Check, Copy } from 'lucide-react';
import { useRef, useState } from 'react';
import { useMessages } from '@/components/i18n/locale-provider';

/** Copia o texto do bloco de código mais próximo. */
export function CopyButton({ className = '' }: { className?: string }) {
  const t = useMessages();
  const ref = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const block = ref.current?.closest('.code-block');
    const pre = block?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden]) pre') ?? block?.querySelector<HTMLElement>('pre');
    if (!pre) return;
    await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={copy}
      aria-label={copied ? t.code.copied : t.code.copy}
      className={`flex size-[26px] items-center justify-center rounded-md text-gray-400 backdrop-blur hover:text-gray-600 dark:text-white/40 dark:hover:text-white/60 ${className}`}
    >
      {copied ? <Check size={14} className="text-primary dark:text-primary-light" /> : <Copy size={14} />}
    </button>
  );
}
