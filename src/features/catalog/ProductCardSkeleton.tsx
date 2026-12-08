export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div>
        <div className="mb-4 aspect-square w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />

        <div className="mb-2 flex items-center justify-between">
          <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-10 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>

        <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
        <div className="h-6 w-14 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-8 w-24 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </div>
  );
}