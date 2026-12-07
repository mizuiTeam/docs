import { readContentOverride } from '@/lib/docs/paths';
import { buildLlmsTxt } from '@/lib/export/markdown';
import { getOrigin } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  const body = readContentOverride('llms.txt') ?? buildLlmsTxt(getOrigin());
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
