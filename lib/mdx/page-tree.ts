import 'server-only';
import { createProcessor } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';
import type { Page } from '@/lib/docs/pages';
import { inlineSnippets } from './snippets';
import type { MdNode } from './tree';

// Props de componentes que também são texto (ex.: <Card title="...">).
const TEXT_ATTRIBUTES = new Set(['title', 'description', 'caption', 'alt', 'tip']);
const BLOCK_TYPES = new Set(['paragraph', 'heading', 'listItem', 'tableRow', 'tableCell', 'code', 'mdxJsxFlowElement', 'blockquote']);
const CODE_NODES = new Set(['mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression']);

/** Árvore mdast da página com os snippets já expandidos (busca, dados estruturados). */
export function parsePageTree(page: Page): MdNode {
  return createProcessor({ remarkPlugins: [remarkGfm] }).parse(inlineSnippets(page.body, page.filePath)) as unknown as MdNode;
}

/** Texto de um nó, incluindo textos de props de componentes e separando blocos por espaço. */
export function blockText(node: MdNode): string {
  if (CODE_NODES.has(node.type)) return '';
  if (typeof node.value === 'string') return node.value;
  let text = '';
  for (const attr of node.attributes ?? []) {
    if (attr.type === 'mdxJsxAttribute' && TEXT_ATTRIBUTES.has(attr.name ?? '') && typeof attr.value === 'string') {
      text += `${attr.value}. `;
    }
  }
  for (const child of node.children ?? []) {
    text += blockText(child);
    if (BLOCK_TYPES.has(child.type)) text += ' ';
  }
  return text;
}

/** Valor de um atributo JSX literal (<Step title="...">). */
export function jsxAttribute(node: MdNode, name: string): string | undefined {
  const attr = node.attributes?.find((item) => item.type === 'mdxJsxAttribute' && item.name === name);
  return typeof attr?.value === 'string' ? attr.value : undefined;
}

export const cleanText = (text: string) => text.replace(/\s+/g, ' ').trim();
