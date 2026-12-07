'use client';

import { useEffect } from 'react';

/** Trava a rolagem da página enquanto um painel (busca, menu) está aberto. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);
}
