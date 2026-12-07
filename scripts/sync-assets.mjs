// Copia os arquivos estáticos de content/ (imagens, vídeos, favicons, logos)
// para public/, mantendo os mesmos caminhos. Assim "/images/x.png" continua
// funcionando exatamente como no Mintlify.
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const PUBLIC_DIR = path.join(ROOT, 'public');

const ASSET_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif', '.ico', '.bmp',
  '.mp4', '.webm', '.mov', '.mp3', '.wav',
  '.pdf', '.zip', '.csv', '.txt',
  '.xml', '.webmanifest',
  '.woff', '.woff2', '.ttf', '.otf',
]);

// Arquivos servidos por rotas próprias (que já usam a versão de content/, se existir).
const RESERVED_FILES = new Set(['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt']);

async function collect(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.')) {
        await collect(path.join(dir, entry.name), files);
      }
    } else if (dir === CONTENT_DIR && RESERVED_FILES.has(entry.name)) {
      continue;
    } else if (entry.isFile() && ASSET_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

await rm(PUBLIC_DIR, { recursive: true, force: true });
const files = await collect(CONTENT_DIR);

await Promise.all(
  files.map(async (file) => {
    const target = path.join(PUBLIC_DIR, path.relative(CONTENT_DIR, file));
    await mkdir(path.dirname(target), { recursive: true });
    await cp(file, target);
  }),
);

console.log(`[sync-assets] ${files.length} arquivos copiados para public/`);
