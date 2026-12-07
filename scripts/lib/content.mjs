// Leitura do content/ compartilhada pelos scripts de verificação e tradução.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONTENT_DIR = path.join(ROOT, 'content');
export const LOCK_FILE = path.join(ROOT, 'i18n', 'traducoes.lock.json');

export const toPosix = (value) => value.split(path.sep).join('/');

export function readConfig() {
  return JSON.parse(readFileSync(path.join(CONTENT_DIR, 'docs.json'), 'utf8'));
}

/** Idiomas do docs.json: { defaultLocale, locales, navigation: { [locale]: groups } }. */
export function readLocales(config = readConfig()) {
  const languages = config.navigation.languages ?? [];
  if (!languages.length) {
    return { defaultLocale: 'pt-BR', locales: ['pt-BR'], navigation: { 'pt-BR': config.navigation } };
  }
  const defaultLocale = (languages.find((language) => language.default) ?? languages[0]).language;
  return {
    defaultLocale,
    locales: languages.map((language) => language.language),
    navigation: Object.fromEntries(languages.map((language) => [language.language, language])),
  };
}

export function walk(dir, filter, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, filter, files);
    else if (filter(full)) files.push(full);
  }
  return files;
}

/** Todos os .mdx/.md de content/, com caminho relativo sem extensão ("es/cashing/x"). */
export function listMdxFiles() {
  return walk(CONTENT_DIR, (file) => /\.mdx?$/.test(file)).map((file) => {
    const id = toPosix(path.relative(CONTENT_DIR, file)).replace(/\.mdx?$/, '');
    const raw = readFileSync(file, 'utf8');
    const { data, content } = matter(raw);
    return { file, id, raw, frontmatter: data, body: content, isSnippet: /(^|\/)snippets\//.test(id) };
  });
}

/** Idioma de um caminho relativo: "es/cashing/x" -> "es". */
export function localeOf(id, { defaultLocale, locales }) {
  const first = id.split('/')[0];
  return first !== defaultLocale && locales.includes(first) ? first : defaultLocale;
}

/** Caminho sem o prefixo do idioma: "es/cashing/x" -> "cashing/x". */
export function stripLocale(id, info) {
  const locale = localeOf(id, info);
  return locale === info.defaultLocale ? id : id.slice(locale.length + 1);
}

/** Impressão digital do texto em português usado numa tradução. */
export function hashSource(raw) {
  return createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
}

export function readLock() {
  return existsSync(LOCK_FILE) ? JSON.parse(readFileSync(LOCK_FILE, 'utf8')) : {};
}

export function writeLock(lock) {
  const sorted = Object.fromEntries(
    Object.entries(lock)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([locale, entries]) => [locale, Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)))]),
  );
  writeFileSync(LOCK_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
}
