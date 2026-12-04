'use client';

import { useTaskStore } from '@/store/task.store';

export function TaskFilters() {
  const search = useTaskStore((state) => state.filters.search);
  const assigneeId = useTaskStore((state) => state.filters.assigneeId);
  const users = useTaskStore((state) => state.users);
  const setSearch = useTaskStore((state) => state.setSearch);
  const setAssigneeFilter = useTaskStore(
    (state) => state.setAssigneeFilter,
  );
  const resetFilters = useTaskStore((state) => state.resetFilters);

  const hasFilters = search.trim() !== '' || assigneeId !== null;

  return (
    <section
      aria-label="Recherche et filtres"
      className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label
          htmlFor="task-search"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Rechercher une tâche
        </label>
        <input
          id="task-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Titre de la tâche..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      <div className="sm:w-64">
        <label
          htmlFor="assignee-filter"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Membre affecté
        </label>
        <select
          id="assignee-filter"
          value={assigneeId ?? ''}
          onChange={(event) =>
            setAssigneeFilter(event.target.value || null)
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        >
          <option value="">Tous les membres</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </div>

      {hasFilters ? (
        <button
          type="button"
          onClick={resetFilters}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Réinitialiser
        </button>
      ) : null}
    </section>
  );
}
