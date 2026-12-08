import { getPage, slugFromParams } from '@/lib/docs/pages';
import { pageToMarkdown } from '@/lib/export/markdown';
import { absoluteUrl } from '@/lib/seo/page';

// Atende /pagina.md (rewrite em next.config.ts), como no Mintlify. Gerada no primeiro acesso e guardada em
// cache, como as páginas (gerar todas no build estoura o limite de tamanho do deploy no Amplify).
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const page = getPage(slugFromParams((await params).slug));
  if (!page) return new Response('Not found', { status: 404 });
  return new Response(pageToMarkdown(page), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // A página HTML é a versão a indexar; o .md continua aberto para IAs e ferramentas.
      Link: `<${absoluteUrl(page.href)}>; rel="canonical"`,
    },
  });
}
