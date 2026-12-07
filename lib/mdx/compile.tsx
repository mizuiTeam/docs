import 'server-only';
import { readFileSync } from 'node:fs';
import { compile, run } from '@mdx-js/mdx';
import matter from 'gray-matter';
import type { MDXContent } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/mdx';
import { cached } from '@/lib/cache';
import { rehypeCode } from './code';
import { remarkHeadings, type TocItem } from './headings';
import { remarkContentImages } from './images';
import { remarkSnippetImports, resolveSnippetPath } from './snippets';

interface MdxModule {
  default: MDXContent;
  [key: string]: unknown;
}

export interface CompiledPage {
  Content: MDXContent;
  toc: TocItem[];
}

async function evaluateFile(source: string, filePath: string): Promise<{ mod: MdxModule; toc: TocItem[] }> {
  const file = await compile(
    { value: source, path: filePath },
    {
      outputFormat: 'function-body',
      development: false,
      remarkPlugins: [remarkGfm, remarkHeadings, remarkContentImages, [remarkSnippetImports, { importer: filePath }]],
      rehypePlugins: [rehypeCode],
    },
  );
  const mod = (await run(file, {
    ...runtime,
    baseUrl: import.meta.url,
    importSnippet: loadSnippet,
  } as Parameters<typeof run>[1])) as MdxModule;
  return { mod, toc: (file.data.toc as TocItem[]) ?? [] };
}

async function loadSnippet(source: string, importer: string): Promise<MdxModule> {
  const filePath = resolveSnippetPath(source, importer);
  const { content } = matter(readFileSync(filePath, 'utf8'));
  const { mod } = await evaluateFile(content, filePath);
  const Content = mod.default;
  // O snippet herda os componentes do site (Note, Card, Steps...).
  const Snippet = (props: Record<string, unknown>) => <Content {...props} components={mdxComponents} />;
  return { ...mod, default: Snippet as MDXContent };
}

/** Compila o corpo MDX de uma página (memoizado em produção). */
export async function compilePage(body: string, filePath: string): Promise<CompiledPage> {
  return cached(`mdx:${filePath}`, async () => {
    const { mod, toc } = await evaluateFile(body, filePath);
    return { Content: mod.default, toc };
  });
}
