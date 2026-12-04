'use client';

import { useState, type FormEvent } from 'react';
import { selectEditingTask, useTaskStore } from '@/store/task.store';
import {
  PRIORITY_LABELS,
  TASK_PRIORITIES,
  type Task,
  type TaskPriority,
} from '@/types/task.types';

const FIELD_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

export function TaskFormDialog() {
  const isOpen = useTaskStore((state) => state.isModalOpen);
  const editingTask = useTaskStore(selectEditingTask);

  if (!isOpen) {
    return null;
  }

  // Le composant interne est remonté à chaque ouverture : l'état est
  // initialisé une seule fois, sans effet de synchronisation.
  return (
    <TaskFormContent
      key={editingTask?.id ?? 'create'}
      editingTask={editingTask}
    />
  );
}

function TaskFormContent({
  editingTask,
}: {
  editingTask: Task | null;
}) {
  const users = useTaskStore((state) => state.users);
  const closeModal = useTaskStore((state) => state.closeModal);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const storeError = useTaskStore((state) => state.error);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(
    editingTask?.description ?? '',
  );
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? 'MEDIUM',
  );
  const [assigneeId, setAssigneeId] = useState(
    editingTask?.assigneeId ?? '',
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setFormError('Le titre est obligatoire.');
      return;
    }

    if (trimmedTitle.length > 150) {
      setFormError('Le titre ne peut pas dépasser 150 caractères.');
      return;
    }

    if (trimmedDescription.length > 2000) {
      setFormError('La description ne peut pas dépasser 2000 caractères.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    const selectedAssignee = assigneeId || null;

    const success = editingTask
      ? await updateTask(editingTask.id, {
          title: trimmedTitle,
          description: trimmedDescription || null,
          priority,
          assigneeId: selectedAssignee,
        })
      : await addTask({
          title: trimmedTitle,
          description: trimmedDescription || undefined,
          priority,
          assigneeId: selectedAssignee,
        });

    if (!success) {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2
            id="task-form-title"
            className="text-lg font-semibold text-slate-900"
          >
            {editingTask ? 'Modifier la tâche' : 'Nouvelle tâche'}
          </h2>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Fermer"
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="task-title"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Titre *
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={150}
              required
              className={FIELD_CLASS}
              placeholder="Ex. Développer la page de connexion"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={4}
              className={FIELD_CLASS}
              placeholder="Détails de la tâche..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Priorité
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TaskPriority)
                }
                className={FIELD_CLASS}
              >
                {TASK_PRIORITIES.map((value) => (
                  <option key={value} value={value}>
                    {PRIORITY_LABELS[value]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-assignee"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Membre affecté
              </label>
              <select
                id="task-assignee"
                value={assigneeId}
                onChange={(event) => setAssigneeId(event.target.value)}
                className={FIELD_CLASS}
              >
                <option value="">Non affecté</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formError || storeError ? (
            <p role="alert" className="text-sm text-rose-600">
              {formError ?? storeError}
            </p>
          ) : null}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
