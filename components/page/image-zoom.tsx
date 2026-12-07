'use client';

import { useEffect, useState } from 'react';
import { useMessages } from '@/components/i18n/locale-provider';

/** Amplia as imagens do conteúdo ao clicar (delegação de evento, sem tocar nos .mdx). */
export function ImageZoom() {
  const t = useMessages();
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const content = document.getElementById('content');
    if (!content) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName !== 'IMG' || target.closest('a') || target.classList.contains('not-zoomable')) return;
      const img = target as HTMLImageElement;
      // data-zoom-src guarda o original; currentSrc seria a versão reduzida do next/image.
      setImage({ src: img.dataset.zoomSrc || img.currentSrc || img.src, alt: img.alt });
    };
    content.addEventListener('click', onClick);
    return () => content.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!image) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setImage(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [image]);

  if (!image) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || t.content.zoomedImage}
      onClick={() => setImage(null)}
      className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-background-light/90 p-4 backdrop-blur-sm sm:p-10 dark:bg-background-dark/90"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} className="max-h-full max-w-full rounded-xl object-contain shadow-2xl" />
    </div>
  );
}
