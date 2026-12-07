/** Nó da árvore mdast (Markdown + MDX), com os campos usados pelos plugins. */
export interface MdNode {
  type: string;
  value?: string;
  depth?: number;
  children?: MdNode[];
  attributes?: { type: string; name?: string; value?: unknown }[];
  data?: Record<string, unknown> & { hProperties?: Record<string, unknown> };
  [key: string]: unknown;
}

const CODE_NODES = new Set(['mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression']);

export function visit(node: MdNode, fn: (node: MdNode) => void) {
  fn(node);
  node.children?.forEach((child) => visit(child, fn));
}

/** Texto visível de um nó, ignorando imports e expressões JavaScript. */
export function nodeToText(node: MdNode): string {
  if (CODE_NODES.has(node.type)) return '';
  if (typeof node.value === 'string') return node.value;
  return node.children?.map(nodeToText).join('') ?? '';
}
