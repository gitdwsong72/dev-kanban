import { Search, X } from 'lucide-react';
import { useKanbanStore } from '../stores/kanbanStore';
import { PRIORITY_CONFIG } from '../types/kanban';
import type { Priority } from '../types/kanban';

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

export function FilterBar() {
  const searchText = useKanbanStore((s) => s.searchText);
  const selectedPriorities = useKanbanStore((s) => s.selectedPriorities);
  const setSearchText = useKanbanStore((s) => s.setSearchText);
  const togglePriority = useKanbanStore((s) => s.togglePriority);
  const clearFilters = useKanbanStore((s) => s.clearFilters);

  const hasFilters = searchText || selectedPriorities.length > 0;

  return (
    <div className="flex items-center gap-3 px-6 py-3 bg-white border-b border-slate-200 flex-wrap">
      <div className="relative flex-1 min-w-48">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="제목, 설명, 문서번호 검색..."
          className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex gap-1">
        {PRIORITIES.map((p) => {
          const active = selectedPriorities.includes(p);
          const { label, bgColor, textColor } = PRIORITY_CONFIG[p];
          return (
            <button
              key={p}
              onClick={() => togglePriority(p)}
              className={`px-2 py-1 rounded-full text-xs font-medium transition-opacity ${bgColor} ${textColor} ${
                active ? 'ring-2 ring-offset-1 ring-current' : 'opacity-60 hover:opacity-100'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 transition-colors"
        >
          <X size={12} />
          초기화
        </button>
      )}
    </div>
  );
}
