import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Parser } from 'acorn';
import matter from 'gray-matter';
import { resolveContentPath } from '@/lib/docs/paths';
import { visit, type MdNode } from './tree';

/*
 * Snippets: `import X from '/snippets/arquivo.mdx'` e `import { a } from ...`,
 * como no Mintlify. Cada import vira uma chamada ao carregador de snippets,
 * recebido em `run()` como `importSnippet`.
 */

interface EstreeNode {
  type: string;
  [key: string]: unknown;
}

interface ImportSpecifier {
  type: string;
  local: { name: string };
  imported?: { name: string };
}

function isSnippetSource(source: string) {
  return /\.(mdx|md)$/.test(source) && (source.startsWith('/') || source.startsWith('.'));
}

function importToDeclarations(node: EstreeNode, importer: string): EstreeNode[] {
  const source = (node.source as { value: string }).value;
  const specifiers = node.specifiers as ImportSpecifier[];
  const bindings = specifiers
    .filter((spec) => spec.type !== 'ImportNamespaceSpecifier')
    .map((spec) =>
      spec.type === 'ImportDefaultSpecifier' ? `default: ${spec.local.name}` : `${spec.imported!.name}: ${spec.local.name}`,
    );
  const namespace = specifiers.find((spec) => spec.type === 'ImportNamespaceSpecifier');
  const call = `await arguments[0].importSnippet(${JSON.stringify(source)}, ${JSON.stringify(importer)})`;
  const code = [
    bindings.length ? `const { ${bindings.join(', ')} } = ${call};` : '',
    namespace ? `const ${namespace.local.name} = ${call};` : '',
  ].join('\n');
  const program = Parser.parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'module',
    allowAwaitOutsideFunction: true,
  }) as unknown as { body: EstreeNode[] };
  return program.body;
}

export function remarkSnippetImports(options: { importer: string }) {
  return (tree: MdNode) => {
    visit(tree, (node) => {
      if (node.type !== 'mdxjsEsm') return;
      const estree = node.data?.estree as { body: EstreeNode[] } | undefined;
      if (!estree) return;
      estree.body = estree.body.flatMap((statement) => {
        if (statement.type !== 'ImportDeclaration') return [statement];
        const source = (statement.source as { value: string }).value;
        if (!isSnippetSource(source)) {
          throw new Error(`Import não suportado em ${options.importer}: "${source}". Use snippets .mdx.`);
        }
        return importToDeclarations(statement, options.importer);
      });
    });
  };
}

/** "/snippets/x.mdx" é relativo a content/; "./x.mdx", ao arquivo que importa. */
export function resolveSnippetPath(source: string, importer: string): string {
  if (source.startsWith('/')) return resolveContentPath(source.replace(/^\/+/, ''));
  return resolveContentPath(path.dirname(importer), source);
}

const SNIPPET_IMPORT = /^import\s+(\w+)\s+from\s+['"]([^'"]+\.mdx?)['"];?[ \t]*\r?\n?/gm;

/**
 * Troca `<Snippet />` pelo conteúdo do snippet no texto MDX, para a versão Markdown,
 * o llms-full.txt e a busca (IAs e o índice veem o passo a passo completo).
 */
export function inlineSnippets(body: string, importer: string): string {
  const imports = [...body.matchAll(SNIPPET_IMPORT)].filter(([, , source]) => isSnippetSource(source));
  let text = body.replace(SNIPPET_IMPORT, (statement, _name, source: string) => (isSnippetSource(source) ? '' : statement));
  for (const [, name, source] of imports) {
    const filePath = resolveSnippetPath(source, importer);
    const snippet = inlineSnippets(matter(readFileSync(filePath, 'utf8')).content.trim(), filePath);
    text = text.replace(new RegExp(`^([ \\t]*)<${name}\\s*/>`, 'gm'), (_tag, indent: string) =>
      snippet.replace(/^(?=.)/gm, indent),
    );
  }
  return text.replace(/^\s+/, '');
}
