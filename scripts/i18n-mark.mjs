// Registra que traduções estão em dia com o português atual (i18n/traducoes.lock.json).
// Uso: npm run i18n:mark -- es/cashing/sobre/o-que-e [outras páginas...]
//      npm run i18n:mark -- --all   (todas as traduções existentes; use só após revisar tudo)
import path from 'node:path';
import { CONTENT_DIR, hashSource, listMdxFiles, localeOf, readLocales, readLock, stripLocale, toPosix, writeLock } from './lib/content.mjs';

const args = process.argv.slice(2);
if (!args.length) {
  console.error('Informe as traduções: npm run i18n:mark -- es/cashing/sobre/o-que-e (ou --all)');
  process.exit(1);
}

const info = readLocales();
const files = new Map(listMdxFiles().map((item) => [item.id, item]));
const translations = [...files.values()].filter((item) => localeOf(item.id, info) !== info.defaultLocale);

const normalize = (arg) =>
  toPosix(path.relative(CONTENT_DIR, path.resolve(CONTENT_DIR, arg.replace(/^content[\\/]/, ''))))
    .replace(/\.mdx?$/, '');

const targets = args.includes('--all') ? translations.map((item) => item.id) : args.map(normalize);
const lock = readLock();
let failed = false;

for (const id of targets) {
  const translation = files.get(id);
  const locale = localeOf(id, info);
  const source = files.get(stripLocale(id, info));
  if (!translation || locale === info.defaultLocale) {
    console.error(`✗ ${id}: não é uma tradução existente em content/<idioma>/`);
    failed = true;
    continue;
  }
  if (!source) {
    console.error(`✗ ${id}: não há página correspondente em português`);
    failed = true;
    continue;
  }
  lock[locale] ??= {};
  lock[locale][source.id] = hashSource(source.raw);
  console.log(`✓ ${id}`);
}

writeLock(lock);
process.exit(failed ? 1 : 0);
