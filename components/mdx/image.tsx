import 'server-only';
import Image from 'next/image';
import type { ComponentProps } from 'react';
import sharp from 'sharp';
import { cached } from '@/lib/cache';
import { resolveContentPath } from '@/lib/docs/paths';

// Formatos que o otimizador não converte (SVG e animações) saem como <img> comum.
const OPTIMIZABLE = /\.(png|jpe?g|webp|avif)$/i;
// Largura máxima da coluna de conteúdo (max-w-[45rem]).
const SIZES = '(min-width: 768px) 720px, 100vw';

async function readSize(src: string): Promise<{ width: number; height: number } | undefined> {
  try {
    const { width, height } = await sharp(resolveContentPath(decodeURI(src).slice(1))).metadata();
    return width && height ? { width, height } : undefined;
  } catch {
    return undefined;
  }
}

/**
 * <img> dos .mdx: imagens locais passam pelo next/image (AVIF/WebP, tamanhos responsivos,
 * carregamento sob demanda e dimensões reais, que evitam mudança de layout).
 */
export async function ContentImage({ src, alt = '', width, height, style, ...props }: ComponentProps<'img'>) {
  const size =
    typeof src === 'string' && src.startsWith('/') && OPTIMIZABLE.test(src)
      ? await cached(`image-size:${src}`, () => readSize(src))
      : undefined;

  if (typeof src !== 'string' || !size) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} width={width} height={height} style={style} loading="lazy" decoding="async" {...props} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size.width}
      height={size.height}
      sizes={SIZES}
      style={{ height: 'auto', ...style }}
      data-zoom-src={src}
      {...props}
    />
  );
}
