import { httpClient } from '@shared/lib/httpClient';
import type { Task, BoardStats, ColumnId, AgentRole, Priority } from '../types/kanban';

export const kanbanApi = {
  listTasks: (params?: { columnId?: ColumnId; priority?: Priority; search?: string }) =>
    httpClient.get<Task[]>('/tasks', { params }).then((r) => r.data),

  createTask: (data: {
    docNumber: string;
    title: string;
    description: string;
    priority: Priority;
    docUrl?: string;
  }) => httpClient.post<Task>('/tasks', data).then((r) => r.data),

  updateTask: (id: string, data: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'docUrl'>>) =>
    httpClient.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),

  deleteTask: (id: string) => httpClient.delete(`/tasks/${id}`),

  moveTask: (id: string, columnId: ColumnId) =>
    httpClient.post<Task>(`/tasks/${id}/move`, { columnId }).then((r) => r.data),

  assignAgent: (id: string, role: AgentRole) =>
    httpClient.post<Task>(`/tasks/${id}/assign`, { role }).then((r) => r.data),

  flagIssue: (id: string, description: string) =>
    httpClient.post<Task>(`/tasks/${id}/flag-issue`, { description }).then((r) => r.data),

  returnFromIssue: (id: string, returnTo: ColumnId, reason: string) =>
    httpClient.post<Task>(`/tasks/${id}/return-from-issue`, { returnTo, reason }).then((r) => r.data),

  getStats: () => httpClient.get<BoardStats>('/stats').then((r) => r.data),

  triggerAI: (id: string) =>
    httpClient.post<{ message: string; triggeredAt: string }>(`/tasks/${id}/trigger`).then((r) => r.data),
};
