import GithubSlugger from 'github-slugger';
import { nodeToText, visit, type MdNode } from './tree';

export interface TocItem {
  id: string;
  title: string;
  depth: 2 | 3;
}

/** Título de um heading, usado tanto no id quanto na busca. */
export function headingTitle(node: MdNode): string {
  return nodeToText(node).replace(/\s+/g, ' ').trim();
}

/** Gera ids de âncora iguais aos do Mintlify (github-slugger, mantém acentos). */
export function createHeadingSlugger() {
  const slugger = new GithubSlugger();
  return (node: MdNode) => slugger.slug(headingTitle(node));
}

/** Aplica os ids nos headings e guarda o sumário (h2/h3) em file.data.toc. */
export function remarkHeadings() {
  return (tree: MdNode, file: { data: Record<string, unknown> }) => {
    const slug = createHeadingSlugger();
    const toc: TocItem[] = [];
    visit(tree, (node) => {
      if (node.type !== 'heading') return;
      const id = slug(node);
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
      if (node.depth === 2 || node.depth === 3) toc.push({ id, title: headingTitle(node), depth: node.depth });
    });
    file.data.toc = toc;
  };
}
