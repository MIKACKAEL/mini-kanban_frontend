import type {
  CreateTaskInput,
  Task,
  TaskQuery,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@/types/task.types';

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
).replace(/\/$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Erreur ${response.status}`;

    try {
      const body = (await response.json()) as {
        message?: string | string[];
      };

      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (typeof body.message === 'string') {
        message = body.message;
      }
    } catch {
      // La réponse d'erreur n'est pas forcément du JSON.
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function buildQuery(filters?: TaskQuery): string {
  if (!filters) {
    return '';
  }

  const params = new URLSearchParams();

  if (filters.status) {
    params.set('status', filters.status);
  }

  if (filters.assigneeId) {
    params.set('assigneeId', filters.assigneeId);
  }

  if (filters.search) {
    params.set('search', filters.search);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export const apiClient = {
  fetchUsers(): Promise<User[]> {
    return request<User[]>('/users');
  },

  fetchTasks(filters?: TaskQuery): Promise<Task[]> {
    return request<Task[]>(`/tasks${buildQuery(filters)}`);
  },

  fetchTask(id: string): Promise<Task> {
    return request<Task>(`/tasks/${id}`);
  },

  createTask(input: CreateTaskInput): Promise<Task> {
    return request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
    const { title, description, priority } = input;

    return request<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ title, description, priority }),
    });
  },

  changeTaskStatus(id: string, status: TaskStatus): Promise<Task> {
    return request<Task>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  updateTaskAssignee(
    id: string,
    assigneeId: string | null,
  ): Promise<Task> {
    return request<Task>(`/tasks/${id}/assignee`, {
      method: 'PATCH',
      body: JSON.stringify({ assigneeId }),
    });
  },

  deleteTask(id: string): Promise<void> {
    return request<void>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};
