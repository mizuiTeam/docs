import type { ReactNode } from 'react';

interface FrameProps {
  caption?: string;
  hint?: string;
  children?: ReactNode;
}

export function Frame({ caption, hint, children }: FrameProps) {
  return (
    <>
      {hint && <p className="my-2 text-sm text-gray-700 dark:text-gray-400">{hint}</p>}
      <div className="frame not-prose relative my-5 overflow-hidden rounded-2xl border border-gray-950/10 bg-gray-50/50 p-1.5 dark:border-white/10 dark:bg-gray-800/25">
        <div className="frame-content flex justify-center overflow-hidden rounded-xl [&_img]:rounded-xl [&_video]:rounded-xl">
          {children}
        </div>
        {caption && (
          <div className="flex justify-center px-8 pt-3 pb-2 text-sm text-gray-700 dark:text-gray-400">{caption}</div>
        )}
      </div>
    </>
  );
}
