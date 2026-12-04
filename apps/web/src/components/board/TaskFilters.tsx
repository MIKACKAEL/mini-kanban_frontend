'use client';

import { useShallow } from 'zustand/react/shallow';
import { selectStatusCounts, useTaskStore } from '@/store/task.store';
import {
  STATUS_LABELS,
  TASK_STATUSES,
  type TaskStatus,
} from '@/types/task.types';

const ACTIVE_OPTION_CLASS =
  'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200';
const IDLE_OPTION_CLASS = 'text-slate-600 hover:text-slate-900';

export function TaskFilters() {
  const search = useTaskStore((state) => state.filters.search);
  const assigneeId = useTaskStore((state) => state.filters.assigneeId);
  const status = useTaskStore((state) => state.filters.status);
  const users = useTaskStore((state) => state.users);
  const counts = useTaskStore(useShallow(selectStatusCounts));
  const setSearch = useTaskStore((state) => state.setSearch);
  const setAssigneeFilter = useTaskStore(
    (state) => state.setAssigneeFilter,
  );
  const setStatusFilter = useTaskStore((state) => state.setStatusFilter);
  const resetFilters = useTaskStore((state) => state.resetFilters);

  const totalCount = TASK_STATUSES.reduce(
    (total, value) => total + counts[value],
    0,
  );

  const statusOptions: {
    value: TaskStatus | null;
    label: string;
    count: number;
  }[] = [
    { value: null, label: 'Tous', count: totalCount },
    ...TASK_STATUSES.map((value) => ({
      value,
      label: STATUS_LABELS[value],
      count: counts[value],
    })),
  ];

  const hasFilters =
    search.trim() !== '' || assigneeId !== null || status !== null;

  return (
    <section
      aria-label="Recherche et filtres"
      className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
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
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span
            id="status-filter-label"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Statut
          </span>
          <div
            role="group"
            aria-labelledby="status-filter-label"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {statusOptions.map((option) => {
              const isActive = status === option.value;

              return (
                <button
                  key={option.value ?? 'all'}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setStatusFilter(option.value)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    isActive ? ACTIVE_OPTION_CLASS : IDLE_OPTION_CLASS
                  }`}
                >
                  {option.label}
                  <span
                    className={`rounded-full px-1.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-white text-slate-500 ring-1 ring-slate-200'
                    }`}
                  >
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {hasFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="self-start rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:self-auto"
          >
            Réinitialiser
          </button>
        ) : null}
      </div>
    </section>
  );
}
