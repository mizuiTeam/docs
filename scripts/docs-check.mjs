// Valida o content/: navegação, frontmatter, links, mídia, snippets e traduções.
// Erros (exit 1) bloqueiam o build; pendências só avisam. Uso: npm run docs:check
import { existsSync } from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import {
  CONTENT_DIR,
  hashSource,
  listMdxFiles,
  localeOf,
  readConfig,
  readLocales,
  readLock,
  stripLocale,
  toPosix,
  walk,
} from './lib/content.mjs';

const MEDIA_EXT = 'png|jpe?g|gif|webp|avif|svg|ico|mp4|webm|mov|pdf';
const MEDIA_REF = new RegExp(`["'(](/[^"'()\\s]+\\.(?:${MEDIA_EXT}))["')]`, 'gi');
const LINK_REF = /\]\((\/[^)\s]*)\)|href=["'](\/[^"']*)["']/g;
const IMPORT_REF = /^import\s+[\s\S]+?\s+from\s+['"]([^'"]+)['"]/gm;
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMG_TAG = /<img\b[^>]*>/g;
const MD_IMAGE = /!\[([^\]]*)\]\([^)]*\)/g;
// Faixas recomendadas para o título e a descrição aparecerem inteiros no Google e nas respostas de IA.
const DESCRIPTION_RANGE = [100, 160];
const TITLE_MAX = 60;

const errors = [];
const warnings = [];
const error = (file, message) => errors.push(`${file}: ${message}`);
const warn = (file, message) => warnings.push(`${file}: ${message}`);

const config = readConfig();
const info = readLocales(config);
const files = listMdxFiles();
const pages = new Map(files.filter((item) => !item.isSnippet).map((item) => [item.id.replace(/(^|\/)index$/, ''), item]));
const byId = new Map(files.map((item) => [item.id, item]));
const label = (item) => `content/${item.id}.mdx`;

/** Remove blocos de código, onde links e headings são só exemplo. */
const withoutCode = (text) => text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '');

function headingIds(body) {
  const slugger = new GithubSlugger();
  const ids = new Set();
  for (const [, text] of withoutCode(body).matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const plain = text
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[*`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    ids.add(slugger.slug(plain));
  }
  return ids;
}

// Área interna com os apps antigos: fica fora da navegação e não pode ser citada pelas páginas públicas.
const isLegacy = (id) => /^legacy(\/|$)/.test(stripLocale(id, info));

const normalizeRef = (ref) => ref.replace(/^\/+/, '').replace(/\.mdx?$/, '').replace(/\/$/, '').replace(/(^|\/)index$/, '');

// Navegação ---------------------------------------------------------------------------------------
const navRefs = new Map();
for (const locale of info.locales) {
  const refs = [];
  const collect = (entries = []) =>
    entries.forEach((entry) => (typeof entry === 'string' ? refs.push(normalizeRef(entry)) : collect(entry.pages)));
  const nav = info.navigation[locale];
  collect(nav.pages);
  (nav.groups ?? []).forEach((group) => collect(group.pages));
  navRefs.set(locale, refs);

  const seen = new Set();
  for (const ref of refs) {
    if (seen.has(ref)) error('content/docs.json', `"${ref}" aparece duas vezes na navegação de ${locale}`);
    seen.add(ref);
    if (!pages.has(ref)) error('content/docs.json', `"${ref}" (${locale}) não existe em content/`);
    else if (localeOf(ref, info) !== locale) error('content/docs.json', `"${ref}" está na navegação de ${locale}, mas é de outro idioma`);
  }
}
const inNav = new Set([...navRefs.values()].flat());

// Páginas -----------------------------------------------------------------------------------------
const mediaUsed = new Set();
const seenDescriptions = new Map();
for (const ref of [config.logo?.light, config.logo?.dark, config.logo, config.favicon].filter((v) => typeof v === 'string')) {
  mediaUsed.add(ref);
}

for (const item of files) {
  const locale = localeOf(item.id, info);
  const body = withoutCode(item.body);

  if (!item.isSnippet) {
    const { title, description } = item.frontmatter;
    if (!title) error(label(item), 'falta "title" no frontmatter');
    if (!description) error(label(item), 'falta "description" no frontmatter');
    // /api/ é das rotas internas do site (busca, OG, Markdown): uma página ali nunca seria servida.
    if (/^api(\/|$)/.test(stripLocale(item.id, info))) error(label(item), 'páginas não podem ficar em api/ (caminho reservado do site)');
    if (isLegacy(item.id)) {
      if (inNav.has(item.id)) error(label(item), 'página de legacy/ não pode estar na navegação do docs.json');
    } else if (!inNav.has(item.id)) warn(label(item), `fora da navegação do docs.json (acessível só pela URL)`);
    if (title && title.length > TITLE_MAX) warn(label(item), `"title" com ${title.length} caracteres (máximo ${TITLE_MAX})`);
    if (description && (description.length < DESCRIPTION_RANGE[0] || description.length > DESCRIPTION_RANGE[1])) {
      warn(label(item), `"description" com ${description.length} caracteres (use de ${DESCRIPTION_RANGE.join(' a ')})`);
    }
    // Títulos podem se repetir entre produtos (o título da página recebe o produto); descrições, não.
    if (description && !isLegacy(item.id)) {
      const seenKey = `${locale}:${description.trim().toLowerCase()}`;
      const other = seenDescriptions.get(seenKey);
      if (other) warn(label(item), `"description" igual à de ${other}`);
      else seenDescriptions.set(seenKey, label(item));
    }
  }

  for (const [tag] of body.matchAll(IMG_TAG)) {
    if (!/\balt=["'][^"']*\S[^"']*["']/.test(tag)) error(label(item), `imagem sem "alt" descritivo: ${tag.slice(0, 80)}`);
  }
  for (const [image, alt] of body.matchAll(MD_IMAGE)) {
    if (!alt.trim()) error(label(item), `imagem sem texto alternativo: ${image}`);
  }

  for (const [, source] of body.matchAll(IMPORT_REF)) {
    if (!/^[./]/.test(source)) {
      error(label(item), `import "${source}" não suportado; use snippets .mdx`);
      continue;
    }
    const target = source.startsWith('/')
      ? path.join(CONTENT_DIR, source)
      : path.resolve(path.dirname(item.file), source);
    const id = toPosix(path.relative(CONTENT_DIR, target)).replace(/\.mdx?$/, '');
    if (!existsSync(target)) error(label(item), `snippet "${source}" não existe`);
    else if (localeOf(id, info) !== locale) error(label(item), `snippet "${source}" é de outro idioma (use o prefixo /${locale === info.defaultLocale ? '' : locale})`);
  }

  for (const match of body.matchAll(LINK_REF)) {
    const href = match[1] ?? match[2];
    if (new RegExp(`\\.(?:${MEDIA_EXT})$`, 'i').test(href.split(/[?#]/)[0]) || href.startsWith('/api/')) continue;
    const [pathPart, anchor] = href.split('#');
    const ref = normalizeRef(pathPart.split('?')[0].replace(/\.md$/, ''));
    const target = pages.get(ref);
    if (!target) {
      error(label(item), `link para página inexistente: ${href}`);
      continue;
    }
    if (localeOf(ref, info) !== locale) error(label(item), `link para outro idioma: ${href}`);
    if (isLegacy(ref) && !isLegacy(item.id)) error(label(item), `link para a área interna legacy/: ${href}`);
    if (anchor && !headingIds(target.body).has(decodeURIComponent(anchor))) {
      error(label(item), `âncora "#${anchor}" não existe em ${href.split('#')[0]}`);
    }
  }

  for (const [, ref] of item.body.matchAll(MEDIA_REF)) {
    mediaUsed.add(ref);
    if (!existsSync(path.join(CONTENT_DIR, ref))) error(label(item), `arquivo inexistente: ${ref}`);
  }
}

// Mídia -------------------------------------------------------------------------------------------
for (const dir of ['images', 'videos']) {
  const base = path.join(CONTENT_DIR, dir);
  if (!existsSync(base)) continue;
  for (const file of walk(base, () => true)) {
    const ref = `/${toPosix(path.relative(CONTENT_DIR, file))}`;
    if (!mediaUsed.has(ref)) warn(`content${ref}`, 'mídia sem uso (apague se não for mais necessária)');
    const segments = ref.slice(1).replace(/\.[^.]+$/, '').split('/');
    if (!segments.every((segment) => KEBAB.test(segment)) || /[A-Z]/.test(path.extname(ref))) {
      warn(`content${ref}`, 'nome fora do padrão (minúsculas, sem acentos, com hífens)');
    }
  }
}

// Traduções ---------------------------------------------------------------------------------------
const lock = readLock();
const sources = files.filter((item) => localeOf(item.id, info) === info.defaultLocale);
for (const locale of info.locales.filter((code) => code !== info.defaultLocale)) {
  for (const source of sources) {
    const translation = byId.get(`${locale}/${source.id}`);
    if (!translation) {
      warn(label(source), `sem tradução em ${locale} (crie content/${locale}/${source.id}.mdx)`);
      continue;
    }
    const recorded = lock[locale]?.[source.id];
    if (recorded !== hashSource(source.raw)) {
      warn(
        label(translation),
        recorded
          ? `tradução desatualizada: o português mudou. Revise e rode npm run i18n:mark -- ${locale}/${source.id}`
          : `tradução não registrada. Revise e rode npm run i18n:mark -- ${locale}/${source.id}`,
      );
    }
  }
  for (const item of files.filter((file) => localeOf(file.id, info) === locale)) {
    if (!byId.has(stripLocale(item.id, info))) warn(label(item), 'tradução sem página correspondente em português');
  }

  const sourceNav = navRefs.get(info.defaultLocale) ?? [];
  const localeNav = (navRefs.get(locale) ?? []).map((ref) => stripLocale(ref, info));
  const missing = sourceNav.filter((ref) => !localeNav.includes(ref));
  if (missing.length) warn('content/docs.json', `navegação de ${locale} sem: ${missing.join(', ')}`);
  if (sourceNav.join() !== localeNav.join() && !missing.length) {
    warn('content/docs.json', `ordem da navegação de ${locale} difere de ${info.defaultLocale}`);
  }
}

// Resultado ---------------------------------------------------------------------------------------
const print = (title, list) => {
  if (!list.length) return;
  console.log(`\n${title} (${list.length})`);
  for (const line of list) console.log(`  - ${line}`);
};
print('Erros', errors);
print('Pendências', warnings);
console.log(
  `\n[docs:check] ${files.length} arquivos, ${info.locales.join(' + ')}: ${errors.length} erro(s), ${warnings.length} pendência(s).`,
);
process.exit(errors.length ? 1 : 0);
