'use client';

import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
} from '@/types/task.types';
import { useTaskStore } from '@/store/task.store';

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  LOW: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  MEDIUM: 'bg-amber-50 text-amber-700 ring-amber-200',
  HIGH: 'bg-rose-50 text-rose-700 ring-rose-200',
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const moveTask = useTaskStore((state) => state.moveTask);
  const openEditModal = useTaskStore((state) => state.openEditModal);
  const setDeleting = useTaskStore((state) => state.setDeleting);

  return (
    <article className="flex flex-col gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold leading-snug text-slate-900">
          {task.title}
        </h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${PRIORITY_BADGE[task.priority]}`}
        >
          {PRIORITY_LABELS[task.priority]}
        </span>
      </div>

      {task.description ? (
        <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
          {task.description}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
        <div className="flex min-w-0 items-center gap-2">
          {task.assignee ? (
            <>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700"
              >
                {initials(task.assignee.name)}
              </span>
              <span className="truncate text-xs text-slate-600">
                {task.assignee.name}
              </span>
            </>
          ) : (
            <span className="text-xs italic text-slate-400">
              Non affecté
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => openEditModal(task.id)}
            className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50"
          >
            Modifier
          </button>
          <button
            type="button"
            onClick={() => setDeleting(task.id)}
            className="rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
          >
            Supprimer
          </button>
        </div>
      </div>

      <label className="sr-only" htmlFor={`status-${task.id}`}>
        Déplacer la tâche
      </label>
      <select
        id={`status-${task.id}`}
        value={task.status}
        onChange={(event) =>
          void moveTask(task.id, event.target.value as Task['status'])
        }
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
