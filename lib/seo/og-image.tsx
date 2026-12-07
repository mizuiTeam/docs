import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { getConfig } from '@/lib/docs/config';
import { resolveContentPath } from '@/lib/docs/paths';
import { getOrigin } from '@/lib/site';
import { OG_SIZE } from './page';

const FONT_DIR = path.join(process.cwd(), 'node_modules', '@fontsource', 'inter', 'files');
let assets: Promise<{ logo: string; fonts: { name: string; data: Buffer; weight: 400 | 700 }[] }> | undefined;

/** Logo e fontes lidos uma vez por processo (o build gera todas as imagens de uma vez). */
function loadAssets() {
  assets ??= (async () => {
    const logo = await sharp(resolveContentPath('logo/logo-mizui.png')).resize({ width: 240 }).png().toBuffer();
    return {
      logo: `data:image/png;base64,${logo.toString('base64')}`,
      fonts: [
        { name: 'Inter', data: readFileSync(path.join(FONT_DIR, 'inter-latin-400-normal.woff')), weight: 400 as const },
        { name: 'Inter', data: readFileSync(path.join(FONT_DIR, 'inter-latin-700-normal.woff')), weight: 700 as const },
      ],
    };
  })();
  return assets;
}

const truncate = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

interface OgImageProps {
  title: string;
  description?: string;
  /** Produto e seção, ex.: "Cashing · Integrações". */
  eyebrow?: string;
  /** "Central de Ajuda" no idioma da página. */
  label: string;
}

/** Imagem de compartilhamento (Open Graph/Twitter) no visual da marca. */
export async function renderOgImage({ title, description, eyebrow, label }: OgImageProps) {
  const { logo, fonts } = await loadAssets();
  const { primary, dark = primary, light = primary } = getConfig().colors;
  const host = getOrigin().replace(/^https?:\/\//, '');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          backgroundColor: '#ffffff',
          backgroundImage: `radial-gradient(circle at 100% 0%, ${light}55 0%, #ffffff00 45%), radial-gradient(circle at 0% 100%, ${primary}33 0%, #ffffff00 40%)`,
          fontFamily: 'Inter',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={160} height={50} alt="" />
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              fontWeight: 700,
              color: dark,
              backgroundColor: `${light}26`,
              borderRadius: 999,
              padding: '10px 24px',
            }}
          >
            {label}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {eyebrow && (
            <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: primary, marginBottom: 20 }}>{eyebrow}</div>
          )}
          <div
            style={{
              display: 'flex',
              fontSize: title.length > 40 ? 58 : 68,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#0f0f14',
            }}
          >
            {truncate(title, 80)}
          </div>
          {description && (
            <div style={{ display: 'flex', marginTop: 24, fontSize: 28, lineHeight: 1.4, color: '#4b4b57' }}>
              {truncate(description, 150)}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', fontSize: 24, color: '#6b6b78' }}>
          <div style={{ display: 'flex', width: 48, height: 6, borderRadius: 3, backgroundColor: primary, marginRight: 16 }} />
          {host || getConfig().name}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
