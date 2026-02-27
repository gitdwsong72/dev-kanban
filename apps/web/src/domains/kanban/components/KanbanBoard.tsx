import { useEffect, useCallback, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { TaskCardDetail } from './TaskCardDetail';
import { COLUMNS } from '../types/kanban';
import { useKanbanStore } from '../stores/kanbanStore';
import { wsClient } from '@shared/lib/wsClient';
import type { Task, ColumnId } from '../types/kanban';

interface SyncEvent {
  type: 'sync';
  tasks: Task[];
}

export function KanbanBoard() {
  const tasks = useKanbanStore((s) => s.tasks);
  const activeTaskId = useKanbanStore((s) => s.activeTaskId);
  const fetchTasks = useKanbanStore((s) => s.fetchTasks);
  const moveTask = useKanbanStore((s) => s.moveTask);
  const setActiveTask = useKanbanStore((s) => s.setActiveTask);
  const applyWsEvent = useKanbanStore((s) => s.applyWsEvent);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  const activeTask = activeTaskId ? tasks.find((t) => t.id === activeTaskId) ?? null : null;
  const draggingTask = draggingTaskId ? tasks.find((t) => t.id === draggingTaskId) ?? null : null;

  const handleSync = useCallback(
    (data: unknown) => {
      const event = data as SyncEvent;
      applyWsEvent(event.tasks);
    },
    [applyWsEvent],
  );

  useEffect(() => {
    void fetchTasks();
    wsClient.on('sync', handleSync);
    return () => wsClient.off('sync', handleSync);
  }, [fetchTasks, handleSync]);

  function handleDragStart(event: DragStartEvent) {
    setDraggingTaskId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingTaskId(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    // Check if dropped over a column
    const isColumn = COLUMNS.some((c) => c.id === overId);
    if (isColumn) {
      void moveTask(taskId, overId as ColumnId);
      return;
    }

    // Dropped over another task — find that task's column
    const targetTask = tasks.find((t) => t.id === overId);
    if (targetTask && targetTask.columnId !== tasks.find((t) => t.id === taskId)?.columnId) {
      void moveTask(taskId, targetTask.columnId);
    }
  }

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              columnId={col.id}
              onTaskClick={(id) => setActiveTask(id)}
            />
          ))}
        </div>

        <DragOverlay>
          {draggingTask ? (
            <TaskCard task={draggingTask} onClick={() => null} />
          ) : null}
        </DragOverlay>
      </DndContext>

      {activeTask && (
        <TaskCardDetail task={activeTask} onClose={() => setActiveTask(null)} />
      )}
    </>
  );
}
