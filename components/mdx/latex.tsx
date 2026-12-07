import katex from 'katex';
import { Children, type ReactNode } from 'react';

export function Latex({ children }: { children?: ReactNode }) {
  const source = Children.toArray(children)
    .map((child) => (typeof child === 'string' || typeof child === 'number' ? String(child) : ''))
    .join('');
  const html = katex.renderToString(source, { throwOnError: false, output: 'html' });
  // Saída do KaTeX a partir de conteúdo do próprio repositório (confiável).
  return <span className="latex" dangerouslySetInnerHTML={{ __html: html }} />;
}
