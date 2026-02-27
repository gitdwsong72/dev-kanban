import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { kanbanApi } from '../api/kanban';
import type { Task, BoardStats, ColumnId, Priority, AgentRole } from '../types/kanban';

interface KanbanState {
  tasks: Task[];
  stats: BoardStats | null;
  loading: boolean;
  error: string | null;
  searchText: string;
  selectedPriorities: Priority[];
  selectedAgentRoles: AgentRole[];
  activeTaskId: string | null;

  fetchTasks: () => Promise<void>;
  createTask: (data: {
    docNumber: string;
    title: string;
    description: string;
    priority: Priority;
    docUrl?: string;
  }) => Promise<void>;
  moveTask: (id: string, columnId: ColumnId) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  applyWsEvent: (tasks: Task[]) => void;
  setSearchText: (text: string) => void;
  togglePriority: (p: Priority) => void;
  toggleAgentRole: (r: AgentRole) => void;
  setActiveTask: (id: string | null) => void;
  clearFilters: () => void;
}

export const useKanbanStore = create<KanbanState>()(
  devtools(
    (set, get) => ({
      tasks: [],
      stats: null,
      loading: false,
      error: null,
      searchText: '',
      selectedPriorities: [],
      selectedAgentRoles: [],
      activeTaskId: null,

      fetchTasks: async () => {
        set({ loading: true, error: null });
        try {
          const [tasks, stats] = await Promise.all([kanbanApi.listTasks(), kanbanApi.getStats()]);
          set({ tasks, stats, loading: false });
        } catch {
          set({ error: '태스크를 불러올 수 없습니다', loading: false });
        }
      },

      createTask: async (data) => {
        const task = await kanbanApi.createTask(data);
        set((s) => ({ tasks: [...s.tasks, task] }));
        const stats = await kanbanApi.getStats();
        set({ stats });
      },

      moveTask: async (id, columnId) => {
        const prevTasks = get().tasks;
        // Optimistic update
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, columnId, updatedAt: new Date().toISOString() } : t,
          ),
        }));
        try {
          await kanbanApi.moveTask(id, columnId);
        } catch {
          // Rollback
          set({ tasks: prevTasks });
        }
      },

      deleteTask: async (id) => {
        await kanbanApi.deleteTask(id);
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
        const stats = await kanbanApi.getStats();
        set({ stats });
      },

      applyWsEvent: (tasks) => {
        set({ tasks });
        kanbanApi.getStats().then((stats) => set({ stats })).catch(() => null);
      },

      setSearchText: (text) => set({ searchText: text }),

      togglePriority: (p) =>
        set((s) => ({
          selectedPriorities: s.selectedPriorities.includes(p)
            ? s.selectedPriorities.filter((x) => x !== p)
            : [...s.selectedPriorities, p],
        })),

      toggleAgentRole: (r) =>
        set((s) => ({
          selectedAgentRoles: s.selectedAgentRoles.includes(r)
            ? s.selectedAgentRoles.filter((x) => x !== r)
            : [...s.selectedAgentRoles, r],
        })),

      setActiveTask: (id) => set({ activeTaskId: id }),

      clearFilters: () => set({ searchText: '', selectedPriorities: [], selectedAgentRoles: [] }),
    }),
    { name: 'kanban-store' },
  ),
);

// Pure selectors
export function selectTasksForColumn(tasks: Task[], columnId: ColumnId): Task[] {
  return tasks.filter((t) => t.columnId === columnId).sort((a, b) => a.order - b.order);
}

export function selectFilteredTasksForColumn(
  tasks: Task[],
  columnId: ColumnId,
  searchText: string,
  selectedPriorities: Priority[],
): Task[] {
  let filtered = selectTasksForColumn(tasks, columnId);

  if (searchText) {
    const q = searchText.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.docNumber.toLowerCase().includes(q),
    );
  }

  if (selectedPriorities.length > 0) {
    filtered = filtered.filter((t) => selectedPriorities.includes(t.priority));
  }

  return filtered;
}
