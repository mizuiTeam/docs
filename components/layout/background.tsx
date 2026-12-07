/** Decoração "grid" do docs.json (background.decoration), com o brilho do tema. */
export function Background({ decoration }: { decoration?: string }) {
  if (!decoration) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[64rem] overflow-hidden">
      <div className="absolute -top-64 left-1/2 h-[40rem] w-[90rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--primary-light)/0.22),transparent)] blur-3xl dark:bg-[radial-gradient(closest-side,rgb(var(--primary)/0.14),transparent)]" />
      {decoration === 'grid' && (
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgb(var(--gray-500)/0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--gray-500)/0.07)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black_30%,transparent_100%)] dark:[background-image:linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)]" />
      )}
    </div>
  );
}
