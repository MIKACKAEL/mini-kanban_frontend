import type { Task, TaskStatus } from '@/types/task.types';
import { STATUS_LABELS } from '@/types/task.types';
import { TaskCard } from './TaskCard';

const COLUMN_ACCENT: Record<TaskStatus, string> = {
  TODO: 'bg-slate-400',
  IN_PROGRESS: 'bg-indigo-500',
  DONE: 'bg-emerald-500',
};

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
}

export function TaskColumn({ status, tasks }: TaskColumnProps) {
  return (
    <section
      aria-label={STATUS_LABELS[status]}
      className="flex min-h-[24rem] flex-col gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200"
    >
      <header className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${COLUMN_ACCENT[status]}`}
          />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            {STATUS_LABELS[status]}
          </h2>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
          {tasks.length}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3">
        {tasks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
            Aucune tâche dans cette colonne
          </p>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </section>
  );
}
