import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Icon } from './icon';
import { getRequestMessages } from '@/lib/i18n/request';

interface AccordionProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}

// <details> nativo: acessível, funciona sem JavaScript e é indexável.
export function Accordion({ title, description, icon, defaultOpen, children }: AccordionProps) {
  return (
    <details
      open={defaultOpen}
      className="accordion group/accordion my-3 overflow-hidden rounded-2xl border border-gray-950/10 bg-white dark:border-white/10 dark:bg-background-dark [.accordion-group_&]:my-0 [.accordion-group_&]:rounded-none [.accordion-group_&]:border-0 [.accordion-group_&]:border-b [.accordion-group_&:last-child]:border-b-0"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-gray-900 hover:bg-gray-100/50 dark:text-gray-200 dark:hover:bg-gray-800/50 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          size={14}
          className="shrink-0 text-gray-700 transition-transform group-open/accordion:rotate-90 dark:text-gray-400"
          aria-hidden
        />
        {icon && <Icon icon={icon} size={16} className="shrink-0 text-gray-700 dark:text-gray-400" />}
        <div className="min-w-0">
          <p className="m-0 font-medium">{title}</p>
          {description && <p className="m-0 text-sm text-gray-600 dark:text-gray-400">{description}</p>}
        </div>
      </summary>
      <div className="accordion-content prose-accordion mx-6 mt-2 mb-4">{children}</div>
    </details>
  );
}

export function AccordionGroup({ children }: { children?: ReactNode }) {
  return (
    <div className="accordion-group my-3 overflow-hidden rounded-2xl border border-gray-950/10 dark:border-white/10">
      {children}
    </div>
  );
}

export function Expandable({
  title,
  defaultOpen,
  children,
}: {
  title?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}) {
  const t = getRequestMessages();
  const label = title ?? t.content.properties;
  return (
    <details open={defaultOpen} className="expandable group/expandable mt-4 rounded-xl border border-gray-950/10 dark:border-white/10">
      <summary className="flex cursor-pointer list-none items-center gap-1 px-3.5 py-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 [&::-webkit-details-marker]:hidden">
        <ChevronRight size={14} className="transition-transform group-open/expandable:rotate-90" aria-hidden />
        <span className="group-open/expandable:hidden">{t.content.show(label)}</span>
        <span className="hidden group-open/expandable:inline">{t.content.hide(label)}</span>
      </summary>
      <div className="border-t border-gray-950/10 px-4 dark:border-white/10">{children}</div>
    </details>
  );
}
