import { readContentOverride } from '@/lib/docs/paths';
import { buildLlmsFullTxt } from '@/lib/export/markdown';
import { getOrigin } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  const body = readContentOverride('llms-full.txt') ?? buildLlmsFullTxt(getOrigin());
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
