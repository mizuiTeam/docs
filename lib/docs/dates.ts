import 'server-only';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { getBuildData } from '@/lib/build-data';

let gitDates: Map<string, string> | undefined;

const git = (args: string[]) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });

/**
 * Data do último commit de cada arquivo de content/, numa única leitura do histórico.
 * Sem git, ou num clone raso (em que todo arquivo teria a data do último commit), não há datas.
 */
function readGitDates(): Map<string, string> {
  const dates = new Map<string, string>();
  try {
    if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') return dates;
    let current = '';
    for (const line of git(['log', '--format=%x00%cI', '--name-only', '--', 'content']).split('\n')) {
      if (line.startsWith('\0')) current = line.slice(1).trim();
      else if (line && !dates.has(line)) dates.set(line, current);
    }
  } catch {
    // Sem git no ambiente: as páginas saem sem data de atualização.
  }
  return dates;
}

/** Data ISO 8601 da última alteração de um arquivo do content/ (ou undefined). */
export function getLastModified(filePath: string): string | undefined {
  const buildDates = getBuildData()?.gitDates;
  if (buildDates) return buildDates[path.relative(process.cwd(), filePath).split(path.sep).join('/')];
  gitDates ??= readGitDates();
  return gitDates.get(path.relative(process.cwd(), filePath).split(path.sep).join('/'));
}
