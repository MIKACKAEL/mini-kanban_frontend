export function BoardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid gap-4 md:grid-cols-3"
    >
      <span className="sr-only">Chargement des tâches...</span>
      {[0, 1, 2].map((column) => (
        <div
          key={column}
          className="flex min-h-[24rem] flex-col gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200"
        >
          <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="h-24 animate-pulse rounded-xl bg-white ring-1 ring-slate-200"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
