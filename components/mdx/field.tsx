import type { ReactNode } from 'react';
import { getRequestMessages } from '@/lib/i18n/request';

interface FieldProps {
  name?: string;
  type?: string;
  required?: boolean;
  deprecated?: boolean;
  default?: unknown;
  children?: ReactNode;
  /** ParamField usa query/path/body/header no lugar de name. */
  query?: string;
  path?: string;
  body?: string;
  header?: string;
}

export function ResponseField({ name, type, required, deprecated, default: defaultValue, children, ...rest }: FieldProps) {
  const t = getRequestMessages();
  const label = name ?? rest.query ?? rest.path ?? rest.body ?? rest.header;
  return (
    <div className="field border-b border-gray-100 py-6 last:border-b-0 dark:border-gray-800">
      <div className="not-prose flex flex-wrap items-center gap-2 font-mono text-sm">
        {label && <span className="font-semibold text-primary dark:text-primary-light">{label}</span>}
        {type && (
          <span className="rounded-md bg-gray-100/50 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-white/5 dark:text-gray-200">
            {type}
          </span>
        )}
        {defaultValue !== undefined && (
          <span className="rounded-md bg-gray-100/50 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-white/5 dark:text-gray-200">
            {t.content.defaultValue}: {String(defaultValue)}
          </span>
        )}
        {required && (
          <span className="rounded-md bg-red-100/50 px-2 py-0.5 text-xs font-medium text-red-600 dark:bg-red-400/10 dark:text-red-300">
            {t.content.required}
          </span>
        )}
        {deprecated && (
          <span className="rounded-md bg-amber-100/50 px-2 py-0.5 text-xs font-medium text-amber-600 dark:bg-amber-400/10 dark:text-amber-300">
            {t.content.deprecated}
          </span>
        )}
      </div>
      {children && <div className="prose-field mt-4">{children}</div>}
    </div>
  );
}

export const ParamField = ResponseField;
