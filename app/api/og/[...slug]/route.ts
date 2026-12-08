import { getPage, slugFromParams } from '@/lib/docs/pages';
import { getPageContext } from '@/lib/docs/navigation';
import { getMessages } from '@/lib/i18n/locale';
import { renderOgImage } from '@/lib/seo/og-image';

// Uma imagem de compartilhamento por página (/api/og/cashing/x e /api/og/es/cashing/x), gerada no primeiro
// acesso e guardada em cache: gerar todas no build estoura o limite de tamanho do deploy no Amplify.
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const page = getPage(slugFromParams((await params).slug));
  if (!page) return new Response('Not found', { status: 404 });
  const { breadcrumbs } = getPageContext(page);
  return renderOgImage({
    title: page.title,
    description: page.description,
    eyebrow: breadcrumbs.join(' · ') || undefined,
    label: getMessages(page.locale).site.helpCenter,
  });
}
