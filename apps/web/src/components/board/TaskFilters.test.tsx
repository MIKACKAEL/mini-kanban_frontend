import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTaskStore } from '@/store/task.store';
import type { Task } from '@/types/task.types';
import { TaskFilters } from './TaskFilters';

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

describe('TaskFilters', () => {
  it('affiche le nombre de tâches par statut', () => {
    useTaskStore.setState({
      tasks: [
        buildTask({ id: 'a', status: 'TODO' }),
        buildTask({ id: 'b', status: 'DONE' }),
        buildTask({ id: 'c', status: 'DONE' }),
      ],
    });

    render(<TaskFilters />);

    expect(
      within(screen.getByRole('button', { name: /Tous/ })).getByText('3'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('button', { name: /À faire/ })).getByText('1'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('button', { name: /En cours/ })).getByText('0'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('button', { name: /Terminé/ })).getByText('2'),
    ).toBeInTheDocument();
  });

  it('applique le filtre de statut sélectionné', async () => {
    const user = userEvent.setup();
    render(<TaskFilters />);

    const inProgressButton = screen.getByRole('button', {
      name: /En cours/,
    });

    await user.click(inProgressButton);

    expect(useTaskStore.getState().filters.status).toBe('IN_PROGRESS');
    expect(inProgressButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Tous/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('revient à tous les statuts avec le bouton Tous', async () => {
    useTaskStore.setState({
      filters: { search: '', assigneeId: null, status: 'DONE' },
    });

    const user = userEvent.setup();
    render(<TaskFilters />);

    await user.click(screen.getByRole('button', { name: /Tous/ }));

    expect(useTaskStore.getState().filters.status).toBeNull();
  });

  it('réinitialise tous les filtres', async () => {
    useTaskStore.setState({
      tasks: [buildTask()],
      filters: { search: 'api', assigneeId: 'u1', status: 'TODO' },
    });

    const user = userEvent.setup();
    render(<TaskFilters />);

    await user.click(
      screen.getByRole('button', { name: 'Réinitialiser' }),
    );

    expect(useTaskStore.getState().filters).toEqual({
      search: '',
      assigneeId: null,
      status: null,
    });
  });
});
