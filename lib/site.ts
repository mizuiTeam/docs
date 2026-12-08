/** Domínio público da central de ajuda. SITE_URL (variável de ambiente) substitui, se definida. */
const PRODUCTION_ORIGIN = 'https://ajuda.mizui.com.br';

/**
 * URL pública do site, usada em links absolutos (imagem de compartilhamento, canonical, sitemap,
 * llms.txt, MCP). Em produção vale SITE_URL ou o domínio público; em desenvolvimento, sem SITE_URL,
 * os links saem relativos. Não usamos o header Host para evitar injeção de host.
 */
export function getOrigin(): string {
  const origin = process.env.SITE_URL || (process.env.NODE_ENV === 'production' ? PRODUCTION_ORIGIN : '');
  return origin.replace(/\/+$/, '');
}
