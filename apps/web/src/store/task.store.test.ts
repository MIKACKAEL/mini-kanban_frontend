import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Task } from '@/types/task.types';

const apiMocks = vi.hoisted(() => ({
  fetchTasks: vi.fn(),
  fetchUsers: vi.fn(),
  fetchTask: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  changeTaskStatus: vi.fn(),
  updateTaskAssignee: vi.fn(),
  deleteTask: vi.fn(),
}));

vi.mock('@/lib/api-client', () => ({
  apiClient: apiMocks,
  ApiError: class ApiError extends Error {},
}));

import {
  selectFilteredTasks,
  selectStatusCounts,
  useTaskStore,
} from './task.store';

function buildTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Tâche de test',
    description: null,
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: null,
    assignee: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  useTaskStore.setState({
    tasks: [],
    users: [],
    filters: { search: '', assigneeId: null, status: null },
    isModalOpen: false,
    editingTaskId: null,
    isDeletingId: null,
    isLoading: false,
    error: null,
  });
});

describe('task store', () => {
  it('déplace une tâche de façon optimiste et conserve le nouveau statut', async () => {
    const initial = buildTask({ id: 'task-1', status: 'TODO' });
    useTaskStore.setState({ tasks: [initial] });
    apiMocks.changeTaskStatus.mockResolvedValue({
      ...initial,
      status: 'IN_PROGRESS',
    });

    const promise = useTaskStore
      .getState()
      .moveTask('task-1', 'IN_PROGRESS');

    // L'état est mis à jour avant la réponse de l'API.
    expect(useTaskStore.getState().tasks[0].status).toBe('IN_PROGRESS');

    const success = await promise;

    expect(success).toBe(true);
    expect(useTaskStore.getState().tasks[0].status).toBe('IN_PROGRESS');
    expect(apiMocks.changeTaskStatus).toHaveBeenCalledWith(
      'task-1',
      'IN_PROGRESS',
    );
  });

  it('restaure le statut précédent lorsque l’API échoue', async () => {
    const initial = buildTask({ id: 'task-1', status: 'TODO' });
    useTaskStore.setState({ tasks: [initial] });
    apiMocks.changeTaskStatus.mockRejectedValue(
      new Error('API indisponible'),
    );

    const promise = useTaskStore.getState().moveTask('task-1', 'DONE');

    expect(useTaskStore.getState().tasks[0].status).toBe('DONE');

    const success = await promise;

    expect(success).toBe(false);
    expect(useTaskStore.getState().tasks[0].status).toBe('TODO');
    // Le message d'erreur de l'API est conservé pour l'utilisateur.
    expect(useTaskStore.getState().error).toContain('API indisponible');
  });

  it('dérive les tâches filtrées sans les stocker en double', () => {
    useTaskStore.setState({
      tasks: [
        buildTask({ id: 'a', title: 'API utilisateurs', assigneeId: 'u1' }),
        buildTask({ id: 'b', title: 'Design du tableau' }),
      ],
    });

    expect(selectFilteredTasks(useTaskStore.getState())).toHaveLength(2);

    useTaskStore.setState({
      filters: { search: 'api', assigneeId: null, status: null },
    });

    expect(
      selectFilteredTasks(useTaskStore.getState()).map((task) => task.id),
    ).toEqual(['a']);

    useTaskStore.setState({
      filters: { search: '', assigneeId: 'u1', status: null },
    });

    expect(
      selectFilteredTasks(useTaskStore.getState()).map((task) => task.id),
    ).toEqual(['a']);
  });

  it('filtre par statut et compte les tâches de chaque colonne', () => {
    useTaskStore.setState({
      tasks: [
        buildTask({ id: 'a', status: 'TODO' }),
        buildTask({ id: 'b', status: 'IN_PROGRESS' }),
        buildTask({ id: 'c', status: 'DONE' }),
        buildTask({ id: 'd', status: 'DONE', assigneeId: 'u1' }),
      ],
      filters: { search: '', assigneeId: null, status: 'DONE' },
    });

    expect(
      selectFilteredTasks(useTaskStore.getState()).map((task) => task.id),
    ).toEqual(['c', 'd']);

    // Les compteurs ignorent le filtre de statut pour rester informatifs.
    expect(selectStatusCounts(useTaskStore.getState())).toEqual({
      TODO: 1,
      IN_PROGRESS: 1,
      DONE: 2,
    });

    useTaskStore.setState({
      filters: { search: '', assigneeId: 'u1', status: 'DONE' },
    });

    expect(
      selectFilteredTasks(useTaskStore.getState()).map((task) => task.id),
    ).toEqual(['d']);
    expect(selectStatusCounts(useTaskStore.getState())).toEqual({
      TODO: 0,
      IN_PROGRESS: 0,
      DONE: 1,
    });
  });

  it('modifie et réinitialise le filtre de statut', () => {
    useTaskStore.getState().setStatusFilter('IN_PROGRESS');

    expect(useTaskStore.getState().filters.status).toBe('IN_PROGRESS');

    useTaskStore.getState().setSearch('api');
    useTaskStore.getState().resetFilters();

    expect(useTaskStore.getState().filters).toEqual({
      search: '',
      assigneeId: null,
      status: null,
    });
  });
});
