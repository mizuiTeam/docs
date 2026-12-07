import { Children, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { CopyButton } from './copy-button';
import { TabsClient } from './tabs-client';
import { getRequestMessages } from '@/lib/i18n/request';

type PreProps = HTMLAttributes<HTMLPreElement> & {
  'data-title'?: string;
  'data-language'?: string;
  /** Definido pelo CodeGroup: o cabeçalho fica nas abas do grupo. */
  grouped?: boolean;
};

const PRE_CLASSES = 'overflow-x-auto px-4 py-3.5 text-sm leading-6 [font-variant-ligatures:none]';

/** Substitui o <pre> gerado pelo Shiki: cabeçalho com título e botão de copiar. */
export function CodeBlock({ grouped, children, className = '', ...props }: PreProps) {
  const title = props['data-title'];
  const pre = (
    <pre {...props} className={`${className} ${PRE_CLASSES}`}>
      {children}
    </pre>
  );

  if (grouped) return pre;

  return (
    <div className="code-block not-prose group relative my-5 overflow-hidden rounded-2xl border border-gray-950/10 bg-gray-50 dark:border-white/10 dark:bg-white/5">
      {title ? (
        <div className="flex items-center justify-between gap-2 border-b border-gray-950/5 pr-2.5 pl-4 text-xs dark:border-white/5">
          <span className="relative py-2.5 font-medium text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-primary dark:text-primary-light dark:after:bg-primary-light">
            {title}
          </span>
          <CopyButton />
        </div>
      ) : (
        <CopyButton className="absolute top-3 right-3 z-10 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100" />
      )}
      {pre}
    </div>
  );
}

export function CodeGroup({ children }: { children?: ReactNode }) {
  const t = getRequestMessages();
  const blocks = Children.toArray(children).filter(isValidElement) as ReactElement<PreProps>[];
  const titles = blocks.map((block, index) => block.props['data-title'] ?? block.props['data-language'] ?? t.code.tab(index + 1));
  const panels = blocks.map((block) => <CodeBlock key={block.key} {...block.props} grouped />);
  return <TabsClient variant="code" titles={titles} panels={panels} actions={<CopyButton />} />;
}
