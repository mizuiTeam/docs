import type { CompileOptions } from '@mdx-js/mdx';
import rehypeShiki, { type RehypeShikiOptions } from '@shikijs/rehype';
import type { ShikiTransformer } from 'shiki';

type RehypePlugin = NonNullable<CompileOptions['rehypePlugins']>[number];

/** Título do bloco a partir do meta ("```bash npm" -> "npm"), sem as opções do Mintlify. */
function parseCodeTitle(meta: string | undefined): string | undefined {
  if (!meta) return undefined;
  const title = meta
    .replace(/\{[^}]*\}/g, '')
    .replace(/\b[\w-]+=("[^"]*"|'[^']*'|\S+)/g, '')
    .replace(/\b(lines|wrap|expandable)\b/g, '')
    .trim();
  return title || undefined;
}

const codeMetaTransformer: ShikiTransformer = {
  name: 'mizui:code-meta',
  pre(node) {
    const title = parseCodeTitle(this.options.meta?.__raw);
    if (title) node.properties['data-title'] = title;
    if (this.options.lang) node.properties['data-language'] = this.options.lang;
  },
};

/** Realce de código com tema claro/escuro (cores em variáveis CSS). */
const shikiOptions: RehypeShikiOptions = {
  themes: { light: 'github-light', dark: 'github-dark' },
  defaultColor: false,
  lazy: true,
  fallbackLanguage: 'text',
  addLanguageClass: true,
  transformers: [codeMetaTransformer],
};

export const rehypeCode: RehypePlugin = [rehypeShiki, shikiOptions];
