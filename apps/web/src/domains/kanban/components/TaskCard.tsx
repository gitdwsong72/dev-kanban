import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PriorityBadge } from './PriorityBadge';
import { AgentBadge } from './AgentBadge';
import { kanbanApi } from '../api/kanban';
import type { Task } from '../types/kanban';

interface Props {
  task: Task;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });
  const [triggering, setTriggering] = useState(false);
  const [triggered, setTriggered] = useState(!!task.triggeredAt);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const visibleAgents = task.assignedAgents.slice(0, 3);

  const isSubTask = !!task.parentTaskId;
  const showAiButton = task.columnId === 'backlog' && !isSubTask && !triggered;

  async function handleTrigger(e: React.MouseEvent) {
    e.stopPropagation();
    if (triggering || triggered) return;
    setTriggering(true);
    try {
      await kanbanApi.triggerAI(task.id);
      setTriggered(true);
    } catch {
      // 트리거 실패해도 UI에서 조용히 처리
    } finally {
      setTriggering(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="bg-white rounded-lg shadow-sm border border-slate-200 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow select-none"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-mono text-slate-500 shrink-0">{task.docNumber}</span>
        <div className="flex items-center gap-1 flex-wrap justify-end">
          {task.hasIssueReturnTag && (
            <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">
              ↩
            </span>
          )}
          {isSubTask && (
            <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full font-medium">
              sub
            </span>
          )}
          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      <p className="text-sm font-medium text-slate-800 mb-2 line-clamp-2">{task.title}</p>

      {visibleAgents.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {visibleAgents.map((a, i) => (
            <AgentBadge key={i} role={a.role} completedAt={a.completedAt} />
          ))}
          {task.assignedAgents.length > 3 && (
            <span className="text-xs text-slate-400">+{task.assignedAgents.length - 3}</span>
          )}
        </div>
      )}

      {showAiButton && (
        <button
          onClick={handleTrigger}
          disabled={triggering}
          className="mt-2 w-full text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 rounded px-2 py-1 transition-colors disabled:opacity-50"
        >
          {triggering ? '⏳ AI 처리 중...' : '🤖 AI 처리'}
        </button>
      )}

      {triggered && task.columnId === 'backlog' && !isSubTask && (
        <div className="mt-2 text-xs text-indigo-500 flex items-center gap-1">
          <span>✓</span>
          <span>AI 처리 요청됨</span>
        </div>
      )}
    </div>
  );
}
