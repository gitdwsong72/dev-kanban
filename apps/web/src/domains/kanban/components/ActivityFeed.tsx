import { useState, useEffect, useCallback } from 'react';
import { Activity, ChevronDown, ChevronUp } from 'lucide-react';
import { wsClient } from '@shared/lib/wsClient';
import type { Task } from '../types/kanban';

interface SyncEvent {
  type: 'sync';
  tasks: Task[];
}

interface FeedEntry {
  timestamp: string;
  count: number;
}

const MAX_ENTRIES = 10;

export function ActivityFeed() {
  const [entries, setEntries] = useState<FeedEntry[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  const handleSync = useCallback((data: unknown) => {
    const event = data as SyncEvent;
    setEntries((prev) => {
      const next = [
        { timestamp: new Date().toISOString(), count: event.tasks.length },
        ...prev,
      ].slice(0, MAX_ENTRIES);
      return next;
    });
  }, []);

  useEffect(() => {
    wsClient.on('sync', handleSync);
    return () => wsClient.off('sync', handleSync);
  }, [handleSync]);

  if (entries.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 w-64">
      <div className="bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center justify-between w-full px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <Activity size={12} className="text-blue-500" />
            실시간 업데이트
          </div>
          {collapsed ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {!collapsed && (
          <div className="max-h-48 overflow-y-auto">
            {entries.map((e, i) => (
              <div
                key={i}
                className="px-3 py-1.5 text-xs border-b border-slate-100 last:border-0"
              >
                <span className="text-slate-500">
                  {new Date(e.timestamp).toLocaleTimeString('ko-KR')}
                </span>
                <span className="text-slate-700 ml-2">
                  보드 동기화됨 ({e.count}개 태스크)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
