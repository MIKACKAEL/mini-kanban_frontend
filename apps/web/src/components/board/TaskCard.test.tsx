import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useTaskStore } from '@/store/task.store';
import type { Task } from '@/types/task.types';
import { TaskCard } from './TaskCard';

function buildTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Développer la page de connexion',
    description: 'Créer le formulaire et connecter l’API',
    status: 'TODO',
    priority: 'HIGH',
    assigneeId: null,
    assignee: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('TaskCard', () => {
  it('affiche le titre, la priorité et le membre affecté', () => {
    render(
      <TaskCard
        task={buildTask({
          assigneeId: 'user-1',
          assignee: {
            id: 'user-1',
            name: 'Jean Dupont',
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        })}
      />,
    );

    expect(
      screen.getByText('Développer la page de connexion'),
    ).toBeInTheDocument();
    expect(screen.getByText('Élevée')).toBeInTheDocument();
    expect(screen.getByText('Jean Dupont')).toBeInTheDocument();
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('affiche un état cohérent pour une tâche sans membre', () => {
    render(<TaskCard task={buildTask()} />);

    expect(screen.getByText('Non affecté')).toBeInTheDocument();
  });

  it('déclenche le déplacement vers une autre colonne', async () => {
    const moveTask = vi.fn().mockResolvedValue(true);
    useTaskStore.setState({ moveTask });

    const user = userEvent.setup();
    render(<TaskCard task={buildTask()} />);

    await user.selectOptions(
      screen.getByLabelText('Déplacer la tâche'),
      'DONE',
    );

    expect(moveTask).toHaveBeenCalledWith('task-1', 'DONE');
  });
});
