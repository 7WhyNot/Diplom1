export default function SkeletonCard() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/50 animate-pulse h-40">
      <div className="space-y-4">
        <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
        <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700"></div>
        <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-700"></div>
      </div>
      <div className="mt-5 flex items-center gap-2">
        <div className="h-3 w-1/4 rounded bg-slate-200 dark:bg-slate-700"></div>
      </div>
    </div>
  );
}
