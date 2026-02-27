import { X, ExternalLink } from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';
import { AgentBadge } from './AgentBadge';
import { IssueReturnMenu } from './IssueReturnMenu';
import { kanbanApi } from '../api/kanban';
import { useKanbanStore } from '../stores/kanbanStore';
import type { Task, ColumnId } from '../types/kanban';

interface Props {
  task: Task;
  onClose: () => void;
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString('ko-KR');
}

export function TaskCardDetail({ task, onClose }: Props) {
  const fetchTasks = useKanbanStore((s) => s.fetchTasks);

  async function handleReturn(returnTo: ColumnId, reason: string) {
    await kanbanApi.returnFromIssue(task.id, returnTo, reason);
    await fetchTasks();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-mono text-slate-500">{task.docNumber}</span>
            <h2 className="text-base font-semibold text-slate-800 mt-0.5">{task.title}</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 transition-colors">
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 items-center">
            <PriorityBadge priority={task.priority} />
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {task.columnId}
            </span>
            {task.hasIssueReturnTag && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                ↩ 이슈복귀
              </span>
            )}
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">설명</p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{task.description}</p>
          </div>

          {/* Doc URL */}
          {task.docUrl && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">문서 링크</p>
              <a
                href={task.docUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
              >
                <ExternalLink size={14} />
                {task.docUrl}
              </a>
            </div>
          )}

          {/* Assigned Agents */}
          {task.assignedAgents.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">배정된 에이전트</p>
              <div className="flex flex-wrap gap-1">
                {task.assignedAgents.map((a, i) => (
                  <AgentBadge key={i} role={a.role} completedAt={a.completedAt} />
                ))}
              </div>
            </div>
          )}

          {/* Issue Description */}
          {task.issueDescription && (
            <div className="bg-red-50 rounded-lg p-3 border border-red-200">
              <p className="text-xs font-medium text-red-700 mb-1">이슈 내용</p>
              <p className="text-sm text-red-800">{task.issueDescription}</p>
              <div className="mt-2">
                <IssueReturnMenu taskId={task.id} onReturn={handleReturn} />
              </div>
            </div>
          )}

          {/* Issue Return History */}
          {task.issueReturnHistory.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">이슈 복귀 이력</p>
              <div className="space-y-2">
                {task.issueReturnHistory.map((r, i) => (
                  <div key={i} className="flex gap-2 text-xs">
                    <div className="w-1 bg-amber-400 rounded-full shrink-0" />
                    <div>
                      <p className="text-slate-500">{fmt(r.returnedAt)} → {r.returnedTo}</p>
                      <p className="text-slate-700">{r.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="border-t border-slate-100 pt-3 space-y-1">
            <p className="text-xs text-slate-400">생성: {fmt(task.createdAt)}</p>
            <p className="text-xs text-slate-400">수정: {fmt(task.updatedAt)}</p>
            <p className="text-xs text-slate-400 font-mono">ID: {task.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
