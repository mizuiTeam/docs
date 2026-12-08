import 'server-only';
import Image from 'next/image';
import type { ComponentProps } from 'react';
import sharp from 'sharp';
import { getBuildData } from '@/lib/build-data';
import { cached } from '@/lib/cache';
import { resolveContentPath } from '@/lib/docs/paths';

// Formatos que o otimizador não converte (SVG e animações) saem como <img> comum.
const OPTIMIZABLE = /\.(png|jpe?g|webp|avif)$/i;
// Largura máxima da coluna de conteúdo (max-w-[45rem]).
const COLUMN_WIDTH = 720;
// Os prints saem com densidade de tela 1,5x (2x no celular): exibidos pixel a pixel, ficam
// maiores do que a tela real. Mostrar na largura em CSS deixa cada um no tamanho de verdade.
const PRINT_DENSITY = 1.5;
// Prints altos (celular, formulários longos) cabem na tela sem rolar; o clique amplia.
const MAX_HEIGHT = 'min(70vh, 40rem)';

async function readSize(src: string): Promise<{ width: number; height: number } | undefined> {
  // Em produção as imagens não estão no servidor: os tamanhos vêm do build (scripts/build-data.mjs).
  const buildSizes = getBuildData()?.imageSizes;
  if (buildSizes) return buildSizes[decodeURI(src)];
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

  const displayWidth = Math.min(COLUMN_WIDTH, Math.round(size.width / PRINT_DENSITY));

  return (
    <Image
      src={src}
      alt={alt}
      width={size.width}
      height={size.height}
      sizes={`(min-width: 768px) ${displayWidth}px, 100vw`}
      style={{ width: 'auto', height: 'auto', maxWidth: `min(100%, ${displayWidth}px)`, maxHeight: MAX_HEIGHT, ...style }}
      data-zoom-src={src}
      {...props}
    />
  );
}
