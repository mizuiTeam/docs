import { visit, type MdNode } from './tree';

/**
 * <img> escrito como JSX no .mdx não passa pelo mapa de componentes do MDX.
 * Este plugin o troca pelo componente ContentImage (o mesmo usado em ![alt](src)).
 */
export function remarkContentImages() {
  return (tree: MdNode) => {
    visit(tree, (node) => {
      if ((node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.name === 'img') {
        node.name = 'ContentImage';
      }
    });
  };
}
