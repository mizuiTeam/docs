import { Check, CircleAlert, Info as InfoIcon, Lightbulb, OctagonAlert, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Icon } from './icon';

const VARIANTS = {
  note: {
    icon: CircleAlert,
    box: 'border-blue-200 bg-blue-50 dark:border-blue-500/30 dark:bg-blue-500/10',
    text: 'text-blue-800 dark:text-blue-200',
  },
  info: {
    icon: InfoIcon,
    box: 'border-neutral-200 bg-neutral-50 dark:border-neutral-500/25 dark:bg-neutral-500/10',
    text: 'text-neutral-800 dark:text-neutral-300',
  },
  tip: {
    icon: Lightbulb,
    box: 'border-green-200 bg-green-50 dark:border-green-500/30 dark:bg-green-500/10',
    text: 'text-green-800 dark:text-green-200',
  },
  check: {
    icon: Check,
    box: 'border-green-200 bg-green-50 dark:border-green-500/30 dark:bg-green-500/10',
    text: 'text-green-800 dark:text-green-200',
  },
  warning: {
    icon: TriangleAlert,
    box: 'border-yellow-200 bg-yellow-50 dark:border-yellow-500/30 dark:bg-yellow-500/10',
    text: 'text-yellow-800 dark:text-yellow-200',
  },
  danger: {
    icon: OctagonAlert,
    box: 'border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10',
    text: 'text-red-800 dark:text-red-200',
  },
} as const;

type Variant = keyof typeof VARIANTS;

interface CalloutProps {
  children?: ReactNode;
  icon?: string;
  title?: string;
}

function Callout({ variant, children, icon, title }: CalloutProps & { variant: Variant }) {
  const { icon: DefaultIcon, box, text } = VARIANTS[variant];
  return (
    <div className={`callout my-4 flex gap-3 rounded-2xl border px-5 py-4 ${box}`} data-callout-type={variant}>
      <div className={`mt-px flex h-5 w-4 shrink-0 items-center ${text}`}>
        {icon ? <Icon icon={icon} size={16} /> : <DefaultIcon size={16} strokeWidth={2} aria-hidden />}
      </div>
      <div className={`prose-callout min-w-0 w-full text-sm leading-5 ${text}`}>
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export const Note = (props: CalloutProps) => <Callout variant="note" {...props} />;
export const Info = (props: CalloutProps) => <Callout variant="info" {...props} />;
export const Tip = (props: CalloutProps) => <Callout variant="tip" {...props} />;
export const CheckCallout = (props: CalloutProps) => <Callout variant="check" {...props} />;
export const Warning = (props: CalloutProps) => <Callout variant="warning" {...props} />;
export const Danger = (props: CalloutProps) => <Callout variant="danger" {...props} />;
export const GenericCallout = ({ type = 'note', ...props }: CalloutProps & { type?: Variant }) => (
  <Callout variant={VARIANTS[type] ? type : 'note'} {...props} />
);
