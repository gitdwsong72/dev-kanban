import { useState, useRef, useEffect } from 'react';
import { CornerUpLeft } from 'lucide-react';
import type { ColumnId } from '../types/kanban';

interface Props {
  taskId: string;
  onReturn: (returnTo: ColumnId, reason: string) => void;
}

const RETURN_TARGETS: { id: ColumnId; label: string }[] = [
  { id: 'backlog', label: '요청접수' },
  { id: 'todo', label: 'TODO' },
  { id: 'in-progress', label: '진행중' },
  { id: 'review', label: '리뷰/테스트' },
];

export function IssueReturnMenu({ onReturn }: Props) {
  const [open, setOpen] = useState(false);
  const [returnTo, setReturnTo] = useState<ColumnId>('in-progress');
  const [reason, setReason] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSubmit() {
    if (!reason.trim()) return;
    onReturn(returnTo, reason.trim());
    setOpen(false);
    setReason('');
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors"
      >
        <CornerUpLeft size={12} />
        이슈복귀
      </button>

      {open && (
        <div
          className="absolute bottom-full mb-1 left-0 z-50 w-64 bg-white rounded-lg shadow-lg border border-slate-200 p-3"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-xs font-medium text-slate-700 mb-2">이슈 복귀</p>
          <select
            value={returnTo}
            onChange={(e) => setReturnTo(e.target.value as ColumnId)}
            className="w-full text-xs border border-slate-200 rounded px-2 py-1 mb-2"
          >
            {RETURN_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="복귀 사유를 입력하세요"
            className="w-full text-xs border border-slate-200 rounded px-2 py-1 mb-2 resize-none"
            rows={2}
          />
          <button
            onClick={handleSubmit}
            disabled={!reason.trim()}
            className="w-full text-xs bg-amber-500 text-white rounded px-2 py-1 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            복귀 처리
          </button>
        </div>
      )}
    </div>
  );
}
