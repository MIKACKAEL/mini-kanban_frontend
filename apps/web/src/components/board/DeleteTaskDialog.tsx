'use client';

import { useTaskStore } from '@/store/task.store';

export function DeleteTaskDialog() {
  const deletingId = useTaskStore((state) => state.isDeletingId);
  const tasks = useTaskStore((state) => state.tasks);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const setDeleting = useTaskStore((state) => state.setDeleting);

  const task = deletingId
    ? tasks.find((item) => item.id === deletingId)
    : null;

  if (!deletingId || !task) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setDeleting(null);
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2
          id="delete-dialog-title"
          className="text-lg font-semibold text-slate-900"
        >
          Supprimer la tâche ?
        </h2>
        <p
          id="delete-dialog-description"
          className="mt-2 text-sm text-slate-600"
        >
          La tâche « {task.title} » sera définitivement supprimée. Cette
          action est irréversible.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => void deleteTask(task.id)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
