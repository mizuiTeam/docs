// Grava em generated/build-data.json o que as páginas precisam e que só existe na máquina do build:
// - data do último commit de cada arquivo de content/ (o servidor em produção não tem git);
// - largura e altura de cada imagem de content/ (as imagens vão para o CDN, não para o servidor).
// As páginas são geradas no primeiro acesso (gerar todas no build estoura o limite de tamanho do
// deploy no Amplify), então leem esses dados deste arquivo. Ver lib/build-data.ts.
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const OUTPUT = path.join(ROOT, 'generated', 'build-data.json');
// Mesmos formatos que components/mdx/image.tsx passa pelo next/image.
const OPTIMIZABLE = /\.(png|jpe?g|webp|avif)$/i;

const git = (args) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });

// Mesma regra de lib/docs/dates.ts: num clone raso todo arquivo teria a data do último commit.
function readGitDates() {
  const dates = {};
  try {
    if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') return dates;
    let current = '';
    for (const line of git(['log', '--format=%x00%cI', '--name-only', '--', 'content']).split('\n')) {
      if (line.startsWith('\0')) current = line.slice(1).trim();
      else if (line && !(line in dates)) dates[line] = current;
    }
  } catch {
    // Sem git: as páginas saem sem data de atualização.
  }
  return dates;
}

async function collectImages(dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.')) await collectImages(full, files);
    } else if (OPTIMIZABLE.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const imageSizes = {};
for (const file of await collectImages(CONTENT_DIR)) {
  try {
    const { width, height } = await sharp(file).metadata();
    if (width && height) imageSizes['/' + path.relative(CONTENT_DIR, file).split(path.sep).join('/')] = { width, height };
  } catch {
    // Imagem ilegível: sai como <img> comum, como antes.
  }
}

const gitDates = readGitDates();
await mkdir(path.dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, JSON.stringify({ gitDates, imageSizes }));
console.log(
  `[build-data] ${Object.keys(gitDates).length} datas de arquivos, ${Object.keys(imageSizes).length} tamanhos de imagem.`,
);
