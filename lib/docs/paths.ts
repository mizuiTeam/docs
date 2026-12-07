import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** Pasta com o conteúdo no formato do Mintlify: docs.json, .mdx, imagens e snippets. */
export const CONTENT_ROOT = path.join(process.cwd(), 'content');

/** Resolve um caminho dentro de content/, recusando qualquer coisa fora dela. */
export function resolveContentPath(...segments: string[]): string {
  const resolved = path.resolve(CONTENT_ROOT, ...segments);
  if (resolved !== CONTENT_ROOT && !resolved.startsWith(CONTENT_ROOT + path.sep)) {
    throw new Error(`Caminho fora de content/: ${segments.join('/')}`);
  }
  return resolved;
}

/** Lê um arquivo de content/ que substitui uma rota gerada (ex.: robots.txt). */
export function readContentOverride(fileName: string): string | undefined {
  const file = resolveContentPath(fileName);
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
}
