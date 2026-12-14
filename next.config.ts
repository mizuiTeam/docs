import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

interface DocsRedirect {
  source: string;
  destination: string;
  permanent?: boolean;
}

// Redirects e idiomas declarados no content/docs.json (mesmo formato do Mintlify).
const docsConfig = JSON.parse(readFileSync(path.join(process.cwd(), 'content', 'docs.json'), 'utf8')) as {
  redirects?: DocsRedirect[];
  navigation: { languages?: { language: string; default?: boolean }[] };
};

const languages = docsConfig.navigation.languages ?? [];
const locales = languages.map((language) => language.language);
const defaultLocale = (languages.find((language) => language.default) ?? languages[0])?.language ?? 'pt-BR';

for (const locale of [...locales, defaultLocale]) {
  if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(locale)) throw new Error(`docs.json: código de idioma inválido "${locale}"`);
}

// Tudo que não é outro idioma, o próprio prefixo padrão ou rota interna é página do idioma padrão.
const reserved = [...new Set([...locales, defaultLocale])].map((code) => `${code}(?:/|$)`);
const defaultLocalePages = `/:path((?!${[...reserved, 'api/', '_next/'].join('|')}).+)`;

// Área legada (content/legacy): só para o time, por link. Nem a página nem a versão .md são indexadas.
const legacyPrefixes = ['', ...locales.filter((code) => code !== defaultLocale).map((code) => `/${code}`)].flatMap(
  (prefix) => [`${prefix}/legacy`, `${prefix}/legacy/:path*`, `/api/markdown${prefix}/legacy/:path*`, `/api/og${prefix}/legacy/:path*`],
);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Imagens do conteúdo (components/mdx/image.tsx) servidas em AVIF/WebP no tamanho da tela.
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24,
  },
  // Lidos em tempo de execução: o content/ pelas páginas e versões .md (geradas no primeiro acesso), com os
  // dados do build (lib/build-data.ts); pelo servidor MCP; e pelas imagens de compartilhamento, que também
  // usam o logo e a fonte Inter (lib/seo/og-image.tsx).
  outputFileTracingIncludes: {
    '/[lang]/[...slug]': ['./content/docs.json', './content/**/*.mdx', './content/**/*.md', './generated/build-data.json'],
    '/api/markdown/**': ['./content/docs.json', './content/**/*.mdx', './content/**/*.md', './generated/build-data.json'],
    '/mcp': ['./content/docs.json', './content/**/*.mdx', './content/**/*.md'],
    '/api/og/**': [
      './content/docs.json',
      './content/**/*.mdx',
      './content/logo/logo-mizui.png',
      './node_modules/@fontsource/inter/files/inter-latin-400-normal.woff',
      './node_modules/@fontsource/inter/files/inter-latin-700-normal.woff',
    ],
  },
  async redirects() {
    return [
      // Antes da remoção do prefixo: URLs antigas com /pt-BR (central anterior) vão ao destino num único redirect.
      ...(docsConfig.redirects ?? []).map((redirect) => ({
        source: redirect.source,
        destination: redirect.destination,
        permanent: redirect.permanent ?? true,
      })),
      // O idioma padrão não tem prefixo na URL: /pt-BR/cashing/x -> /cashing/x.
      { source: `/${defaultLocale}`, destination: '/', permanent: true },
      { source: `/${defaultLocale}/:path*`, destination: '/:path*', permanent: true },
    ];
  },
  async rewrites() {
    return [
      // /cashing/integracoes/bling.md e /es/cashing/integracoes/bling.md -> versão Markdown da página.
      { source: '/:path((?!api/|_next/).+)\\.md', destination: '/api/markdown/:path' },
      // Páginas do idioma padrão são servidas pela rota [lang] sem mostrar o prefixo.
      { source: '/', destination: `/${defaultLocale}` },
      { source: defaultLocalePages, destination: `/${defaultLocale}/:path` },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      ...legacyPrefixes.map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      })),
    ];
  },
};

export default nextConfig;
