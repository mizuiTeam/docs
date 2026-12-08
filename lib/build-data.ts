import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';

interface BuildData {
  gitDates: Record<string, string>;
  imageSizes: Record<string, { width: number; height: number }>;
}

let data: BuildData | null | undefined;

/**
 * Dados gravados no build por scripts/build-data.mjs (datas do git e tamanhos das imagens), porque o
 * servidor em produção, que gera as páginas no primeiro acesso, não tem git nem as imagens.
 * Só vale em produção; em desenvolvimento (ou sem o arquivo) retorna null e quem chama lê na hora.
 */
export function getBuildData(): BuildData | null {
  if (process.env.NODE_ENV !== 'production') return null;
  if (data === undefined) {
    try {
      data = JSON.parse(readFileSync(path.join(process.cwd(), 'generated', 'build-data.json'), 'utf8')) as BuildData;
    } catch {
      data = null;
    }
  }
  return data;
}
