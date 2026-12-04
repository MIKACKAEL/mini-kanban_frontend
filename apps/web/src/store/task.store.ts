import { create } from 'zustand';
import { apiClient } from '@/lib/api-client';
import type {
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@/types/task.types';

function toMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export interface TaskStore {
  // Données brutes : une seule source de vérité.
  tasks: Task[];
  users: User[];

  // Filtres.
  filters: TaskFilters;

  // État de l'interface.
  isModalOpen: boolean;
  editingTaskId: string | null;
  isDeletingId: string | null;
  isLoading: boolean;
  error: string | null;

  // Chargement.
  initialize: () => Promise<void>;
  fetchTasks: () => Promise<void>;
  fetchUsers: () => Promise<void>;

  // Filtres.
  setSearch: (search: string) => void;
  setAssigneeFilter: (assigneeId: string | null) => void;
  setStatusFilter: (status: TaskStatus | null) => void;
  resetFilters: () => void;

  // Modale.
  openCreateModal: () => void;
  openEditModal: (taskId: string) => void;
  closeModal: () => void;
  setDeleting: (taskId: string | null) => void;

  // Mutations.
  addTask: (input: CreateTaskInput) => Promise<boolean>;
  updateTask: (taskId: string, input: UpdateTaskInput) => Promise<boolean>;
  moveTask: (taskId: string, status: TaskStatus) => Promise<boolean>;
  assignTask: (
    taskId: string,
    assigneeId: string | null,
  ) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<boolean>;
  clearError: () => void;
}

const replaceTask = (tasks: Task[], updated: Task): Task[] =>
  tasks.map((task) => (task.id === updated.id ? updated : task));

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  users: [],
  filters: { search: '', assigneeId: null, status: null },
  isModalOpen: false,
  editingTaskId: null,
  isDeletingId: null,
  isLoading: false,
  error: null,

  initialize: async () => {
    set({ isLoading: true, error: null });

    const results = await Promise.allSettled([
      apiClient.fetchTasks(),
      apiClient.fetchUsers(),
    ]);

    const [tasksResult, usersResult] = results;

    set((state) => ({
      tasks:
        tasksResult.status === 'fulfilled' ? tasksResult.value : state.tasks,
      users:
        usersResult.status === 'fulfilled' ? usersResult.value : state.users,
      isLoading: false,
      error:
        tasksResult.status === 'rejected'
          ? toMessage(tasksResult.reason, 'Impossible de charger les tâches.')
          : usersResult.status === 'rejected'
            ? toMessage(
                usersResult.reason,
                'Impossible de charger les membres de l’équipe.',
              )
            : null,
    }));
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null });

    try {
      const tasks = await apiClient.fetchTasks();
      set({ tasks, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: toMessage(error, 'Impossible de charger les tâches.'),
      });
    }
  },

  fetchUsers: async () => {
    try {
      const users = await apiClient.fetchUsers();
      set({ users });
    } catch (error) {
      set({
        error: toMessage(
          error,
          'Impossible de charger les membres de l’équipe.',
        ),
      });
    }
  },

  setSearch: (search) => {
    set((state) => ({ filters: { ...state.filters, search } }));
  },

  setAssigneeFilter: (assigneeId) => {
    set((state) => ({ filters: { ...state.filters, assigneeId } }));
  },

  setStatusFilter: (status) => {
    set((state) => ({ filters: { ...state.filters, status } }));
  },

  resetFilters: () => {
    set({ filters: { search: '', assigneeId: null, status: null } });
  },

  openCreateModal: () => {
    set({ isModalOpen: true, editingTaskId: null, error: null });
  },

  openEditModal: (taskId) => {
    set({ isModalOpen: true, editingTaskId: taskId, error: null });
  },

  closeModal: () => {
    set({ isModalOpen: false, editingTaskId: null });
  },

  setDeleting: (taskId) => {
    set({ isDeletingId: taskId });
  },

  addTask: async (input) => {
    try {
      const created = await apiClient.createTask(input);
      set((state) => ({
        tasks: [created, ...state.tasks],
        isModalOpen: false,
        editingTaskId: null,
        error: null,
      }));
      return true;
    } catch (error) {
      set({
        error: toMessage(error, 'Impossible de créer la tâche.'),
      });
      return false;
    }
  },

  updateTask: async (taskId, input) => {
    try {
      await apiClient.updateTask(taskId, input);
      const updated = await apiClient.updateTaskAssignee(
        taskId,
        input.assigneeId,
      );

      set((state) => ({
        tasks: replaceTask(state.tasks, updated),
        isModalOpen: false,
        editingTaskId: null,
        error: null,
      }));
      return true;
    } catch (error) {
      set({
        error: toMessage(error, 'Impossible de modifier la tâche.'),
      });
      return false;
    }
  },

  moveTask: async (taskId, status) => {
    const previous = get().tasks.find((task) => task.id === taskId);

    if (!previous || previous.status === status) {
      return true;
    }

    // Mise à jour optimiste : l'interface réagit immédiatement.
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, status } : task,
      ),
      error: null,
    }));

    try {
      const updated = await apiClient.changeTaskStatus(taskId, status);
      set((state) => ({ tasks: replaceTask(state.tasks, updated) }));
      return true;
    } catch (error) {
      // Rollback : on restaure le statut précédent.
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: previous.status }
            : task,
        ),
        error: toMessage(
          error,
          'Impossible de déplacer la tâche. Le statut a été restauré.',
        ),
      }));
      return false;
    }
  },

  assignTask: async (taskId, assigneeId) => {
    try {
      const updated = await apiClient.updateTaskAssignee(
        taskId,
        assigneeId,
      );

      set((state) => ({
        tasks: replaceTask(state.tasks, updated),
        error: null,
      }));
      return true;
    } catch (error) {
      set({
        error: toMessage(
          error,
          'Impossible de modifier le responsable de la tâche.',
        ),
      });
      return false;
    }
  },

  deleteTask: async (taskId) => {
    try {
      await apiClient.deleteTask(taskId);
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== taskId),
        isDeletingId: null,
        error: null,
      }));
      return true;
    } catch (error) {
      set({
        isDeletingId: null,
        error: toMessage(error, 'Impossible de supprimer la tâche.'),
      });
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

/**
 * Prédicat commun : recherche par titre + membre affecté.
 * Le statut est traité à part pour pouvoir compter les tâches de chaque
 * colonne sans tenir compte du filtre de statut.
 */
function matchesSearchAndAssignee(
  task: Task,
  filters: TaskFilters,
): boolean {
  const search = filters.search.trim().toLowerCase();
  const matchesSearch = !search || task.title.toLowerCase().includes(search);
  const matchesAssignee =
    !filters.assigneeId || task.assigneeId === filters.assigneeId;

  return matchesSearch && matchesAssignee;
}

/**
 * Sélecteur dérivé : les tâches filtrées ne sont jamais stockées.
 * Le composant doit l'utiliser avec `useShallow` pour stabiliser le tableau.
 */
export function selectFilteredTasks(state: TaskStore): Task[] {
  return state.tasks.filter(
    (task) =>
      matchesSearchAndAssignee(task, state.filters) &&
      (!state.filters.status || task.status === state.filters.status),
  );
}

/**
 * Sélecteur dérivé : nombre de tâches par statut pour les filtres actifs
 * (recherche + membre), afin d'afficher des compteurs cohérents.
 */
export function selectStatusCounts(
  state: TaskStore,
): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = {
    TODO: 0,
    IN_PROGRESS: 0,
    DONE: 0,
  };

  state.tasks.forEach((task) => {
    if (matchesSearchAndAssignee(task, state.filters)) {
      counts[task.status] += 1;
    }
  });

  return counts;
}

export function selectTasksByStatus(
  tasks: Task[],
  status: TaskStatus,
): Task[] {
  return tasks.filter((task) => task.status === status);
}

export function selectEditingTask(state: TaskStore): Task | null {
  if (!state.editingTaskId) {
    return null;
  }

  return (
    state.tasks.find((task) => task.id === state.editingTaskId) ?? null
  );
}

