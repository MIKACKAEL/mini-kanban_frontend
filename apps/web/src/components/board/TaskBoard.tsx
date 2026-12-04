'use client';

import { useEffect, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  selectFilteredTasks,
  selectTasksByStatus,
  useTaskStore,
} from '@/store/task.store';
import { STATUS_LABELS, TASK_STATUSES } from '@/types/task.types';
import { BoardEmpty } from './BoardEmpty';
import { BoardLoading } from './BoardLoading';
import { DeleteTaskDialog } from './DeleteTaskDialog';
import { TaskColumn } from './TaskColumn';
import { TaskFilters } from './TaskFilters';
import { TaskFormDialog } from './TaskFormDialog';

export function TaskBoard() {
  const filteredTasks = useTaskStore(
    useShallow(selectFilteredTasks),
  );
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const initialize = useTaskStore((state) => state.initialize);
  const openCreateModal = useTaskStore(
    (state) => state.openCreateModal,
  );
  const clearError = useTaskStore((state) => state.clearError);
  const statusFilter = useTaskStore((state) => state.filters.status);
  const resetFilters = useTaskStore((state) => state.resetFilters);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Lorsqu'un statut est sélectionné, seule sa colonne reste visible.
  const columns = useMemo(
    () =>
      (statusFilter ? [statusFilter] : TASK_STATUSES).map((status) => ({
        status,
        tasks: selectTasksByStatus(filteredTasks, status),
      })),
    [filteredTasks, statusFilter],
  );

  const filteredLabel = `${filteredTasks.length} tâche${
    filteredTasks.length > 1 ? 's' : ''
  }`;
  const resultSummary =
    filteredTasks.length === tasks.length
      ? `${filteredLabel} dans le tableau`
      : `${filteredLabel} affichée${
          filteredTasks.length > 1 ? 's' : ''
        } sur ${tasks.length}`;

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Mini Kanban
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Organisez vos tâches et suivez leur avancement.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            + Nouvelle tâche
          </button>
        </header>

        <TaskFilters />

        {error ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              aria-label="Masquer l'erreur"
              className="shrink-0 rounded px-1 font-semibold hover:bg-rose-100"
            >
              ✕
            </button>
          </div>
        ) : null}

        {isLoading && tasks.length === 0 ? (
          <BoardLoading />
        ) : tasks.length === 0 ? (
          <BoardEmpty onCreate={openCreateModal} />
        ) : filteredTasks.length === 0 ? (
          <BoardEmpty
            variant="no-results"
            onCreate={resetFilters}
            title="Aucune tâche ne correspond aux filtres"
            description="Modifiez la recherche, le membre ou le statut sélectionné, ou réinitialisez les filtres."
            actionLabel="Réinitialiser les filtres"
          />
        ) : (
          <>
            <p
              role="status"
              aria-live="polite"
              className="text-xs font-medium text-slate-500"
            >
              {resultSummary}
              {statusFilter
                ? ` · Colonne « ${STATUS_LABELS[statusFilter]} »`
                : ''}
            </p>
            <div
              className={
                statusFilter ? 'grid gap-4' : 'grid gap-4 md:grid-cols-3'
              }
            >
              {columns.map((column) => (
                <TaskColumn
                  key={column.status}
                  status={column.status}
                  tasks={column.tasks}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <TaskFormDialog />
      <DeleteTaskDialog />
    </div>
  );
}
