import { readContentOverride } from '@/lib/docs/paths';
import { getOrigin } from '@/lib/site';

export const dynamic = 'force-static';

// Buscadores e assistentes de IA podem ler todo o conteúdo. O índice de busca interno (JSON) não é página.
export function GET() {
  const origin = getOrigin();
  const body =
    readContentOverride('robots.txt') ??
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/search/',
      '',
      ...(origin ? [`Sitemap: ${origin}/sitemap.xml`, '', `# Conteúdo para IAs: ${origin}/llms.txt e ${origin}/llms-full.txt`] : []),
      '',
    ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
