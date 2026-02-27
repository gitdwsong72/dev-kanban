import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useShallow } from 'zustand/react/shallow';
import { TaskCard } from './TaskCard';
import { COLUMNS, COLUMN_STYLES } from '../types/kanban';
import { useKanbanStore, selectFilteredTasksForColumn } from '../stores/kanbanStore';
import type { ColumnId } from '../types/kanban';

interface Props {
  columnId: ColumnId;
  onTaskClick: (taskId: string) => void;
}

export function KanbanColumn({ columnId, onTaskClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  const tasks = useKanbanStore(
    useShallow((s) =>
      selectFilteredTasksForColumn(s.tasks, columnId, s.searchText, s.selectedPriorities),
    ),
  );

  const colConfig = COLUMNS.find((c) => c.id === columnId)!;
  const styles = COLUMN_STYLES[columnId];

  return (
    <div className="flex flex-col min-w-[220px] w-[220px] shrink-0">
      {/* Column header */}
      <div className={`${styles.header} rounded-t-lg px-3 py-2 flex items-center justify-between`}>
        <span className="text-sm font-semibold text-white">{colConfig.label}</span>
        <span className="text-xs bg-white/20 text-white px-1.5 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Column body */}
      <div
        ref={setNodeRef}
        className={`flex-1 min-h-48 ${styles.bg} ${styles.border} border border-t-0 rounded-b-lg p-2 space-y-2 overflow-y-auto transition-colors ${
          isOver ? 'ring-2 ring-inset ring-blue-400' : ''
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task.id)} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <p className="text-xs text-center text-slate-400 py-6">태스크 없음</p>
        )}
      </div>
    </div>
  );
}
