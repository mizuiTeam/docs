/**
 * URL pública do site, usada em links absolutos (sitemap, llms.txt, MCP).
 * Defina SITE_URL nas variáveis de ambiente do Amplify (ex.: https://docs.mizui.com.br).
 * Sem ela, os links saem relativos. Não usamos o header Host para evitar injeção de host.
 */
export function getOrigin(): string {
  return process.env.SITE_URL?.replace(/\/+$/, '') ?? '';
}
