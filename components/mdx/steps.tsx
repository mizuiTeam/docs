import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import { Icon } from './icon';

type TitleSize = 'p' | 'h2' | 'h3';

interface StepProps {
  title?: ReactNode;
  icon?: string;
  stepNumber?: number;
  titleSize?: TitleSize;
  children?: ReactNode;
}

const TITLE_CLASSES: Record<TitleSize, string> = {
  p: 'text-base',
  h2: 'text-2xl',
  h3: 'text-xl',
};

export function Step({ title, icon, stepNumber, titleSize = 'p', children }: StepProps) {
  const TitleTag = titleSize;
  return (
    // A numeração vem do contador CSS de .steps; assim passos vindos de snippets também contam.
    <div
      role="listitem"
      className="step relative flex items-start pb-5"
      style={stepNumber === undefined ? undefined : { counterSet: `step ${stepNumber}` }}
    >
      <div className="absolute top-11 h-[calc(100%-2.75rem)] w-px bg-gray-200/70 dark:bg-white/10" />
      <div className="absolute -ml-3.5 py-2">
        <div className="step-number flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-50 text-xs font-semibold text-gray-900 dark:bg-white/10 dark:text-gray-50">
          {icon && <Icon icon={icon} size={14} className="text-gray-900 dark:text-gray-50" />}
        </div>
      </div>
      <div className="w-full overflow-hidden pr-px pl-8">
        {title && (
          <TitleTag className={`mt-2 mb-5 font-semibold text-gray-900 dark:text-gray-200 ${TITLE_CLASSES[titleSize]}`}>
            {title}
          </TitleTag>
        )}
        <div className="step-content prose-step">{children}</div>
      </div>
    </div>
  );
}

export function Steps({ children, titleSize }: { children?: ReactNode; titleSize?: TitleSize }) {
  return (
    <div role="list" className="steps mt-10 mb-6 ml-3.5">
      {Children.map(children, (child) =>
        isValidElement<StepProps>(child) && child.type === Step && titleSize && !child.props.titleSize
          ? cloneElement(child, { titleSize })
          : child,
      )}
    </div>
  );
}
