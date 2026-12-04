interface BoardEmptyProps {
  onCreate: () => void;
}

function EmptyBoardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-10 w-10 text-slate-400"
      aria-hidden="true"
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M8 11h8" />
      <path d="M8 15h5" />
    </svg>
  );
}

export function BoardEmpty({ onCreate }: BoardEmptyProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-slate-200">
      <EmptyBoardIcon />
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Aucune tâche pour le moment
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Créez votre première tâche ou modifiez les filtres de recherche.
        </p>
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        Créer une tâche
      </button>
    </div>
  );
}
