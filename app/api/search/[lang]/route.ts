import { getLocales } from '@/lib/docs/locales';
import { getSearchRecords } from '@/lib/search/records';

// Um índice por idioma, gerado no build e servido como arquivo estático.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return getLocales().map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  return Response.json(getSearchRecords((await params).lang));
}
