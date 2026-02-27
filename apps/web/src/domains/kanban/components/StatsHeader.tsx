import { useKanbanStore } from '../stores/kanbanStore';
import { COLUMNS, PRIORITY_CONFIG } from '../types/kanban';
import type { BoardStats, ColumnId, Priority } from '../types/kanban';

// Tailwind-safe color map for column bars (must be complete class strings)
const COLUMN_BAR_COLOR: Record<ColumnId, string> = {
  backlog: 'bg-slate-400',
  todo: 'bg-blue-400',
  'in-progress': 'bg-amber-400',
  issue: 'bg-red-400',
  review: 'bg-purple-400',
  done: 'bg-green-400',
};

// Hex colors for SVG donut segments
const PRIORITY_HEX: Record<Priority, string> = {
  urgent: '#ef4444', // red-500
  high: '#f97316',   // orange-500
  medium: '#eab308', // yellow-500
  low: '#22c55e',    // green-500
};

// ─── Column Bar Chart ───────────────────────────────────────────────────────

interface ColumnBarChartProps {
  byColumn: Record<ColumnId, number>;
  total: number;
}

function ColumnBarChart({ byColumn, total }: ColumnBarChartProps) {
  return (
    <div className="flex flex-col gap-1 min-w-[180px]">
      <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">컬럼별</span>
      <div className="flex flex-col gap-0.5">
        {COLUMNS.map((col) => {
          const count = byColumn[col.id] ?? 0;
          const pct = total > 0 ? Math.max((count / total) * 100, count > 0 ? 4 : 0) : 0;
          return (
            <div key={col.id} className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 w-14 shrink-0 truncate">{col.label}</span>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${COLUMN_BAR_COLOR[col.id]}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 w-4 text-right shrink-0">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Priority Donut Chart ────────────────────────────────────────────────────

interface PriorityDonutChartProps {
  byPriority: Record<Priority, number>;
  total: number;
}

const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

function PriorityDonutChart({ byPriority, total }: PriorityDonutChartProps) {
  const size = 64;
  const radius = 24;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  // Build segments
  let offset = 0; // start from top (rotation applied on SVG)
  const segments: { priority: Priority; dasharray: string; dashoffset: string }[] = [];

  for (const p of PRIORITIES) {
    const count = byPriority[p] ?? 0;
    const fraction = total > 0 ? count / total : 0;
    const dash = fraction * circumference;
    const gap = circumference - dash;
    segments.push({
      priority: p,
      dasharray: `${dash.toFixed(3)} ${gap.toFixed(3)}`,
      dashoffset: `${(-offset).toFixed(3)}`,
    });
    offset += dash;
  }

  const isEmpty = total === 0;

  return (
    <div className="flex flex-col items-center gap-1 min-w-[90px]">
      <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">우선순위</span>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* rotate so first segment starts at top */}
          <g transform={`rotate(-90 ${cx} ${cy})`}>
            {isEmpty ? (
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={8}
              />
            ) : (
              segments.map((seg) => (
                <circle
                  key={seg.priority}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={PRIORITY_HEX[seg.priority]}
                  strokeWidth={8}
                  strokeDasharray={seg.dasharray}
                  strokeDashoffset={seg.dashoffset}
                />
              ))
            )}
          </g>
        </svg>
        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[11px] font-bold text-slate-600">{total}</span>
        </div>
      </div>
      {/* Legend */}
      <div className="flex flex-col gap-0.5">
        {PRIORITIES.map((p) => {
          const count = byPriority[p] ?? 0;
          return (
            <div key={p} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: PRIORITY_HEX[p] }}
              />
              <span className="text-[10px] text-slate-400">{PRIORITY_CONFIG[p].label}</span>
              <span className="text-[10px] font-semibold text-slate-600 ml-auto pl-1">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Stats Summary Row ───────────────────────────────────────────────────────

function StatBox({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-sm font-semibold ${color}`}>{value}</span>
    </div>
  );
}

// ─── Charts Section ──────────────────────────────────────────────────────────

function ChartsSection({ stats }: { stats: BoardStats }) {
  return (
    <div className="flex items-start gap-6 px-6 py-3 bg-slate-50 border-b border-slate-200">
      <ColumnBarChart byColumn={stats.byColumn} total={stats.total} />
      <div className="w-px self-stretch bg-slate-200" />
      <PriorityDonutChart byPriority={stats.byPriority} total={stats.total} />
    </div>
  );
}

// ─── StatsHeader (main export) ───────────────────────────────────────────────

export function StatsHeader() {
  const stats = useKanbanStore((s) => s.stats);

  if (!stats) return null;

  return (
    <>
      {/* Existing numeric summary row */}
      <div className="flex items-center gap-4 px-6 py-2 bg-white border-b border-slate-200 text-sm overflow-x-auto">
        <StatBox label="전체" value={stats.total} color="text-slate-700" />
        <div className="w-px h-4 bg-slate-200" />
        <StatBox label="진행중" value={stats.inProgress} color="text-amber-600" />
        <StatBox
          label="이슈"
          value={stats.byColumn['issue'] ?? 0}
          color={(stats.byColumn['issue'] ?? 0) > 0 ? 'text-red-600' : 'text-slate-500'}
        />
        <StatBox label="완료" value={stats.byColumn['done'] ?? 0} color="text-green-600" />
        {stats.hasIssueReturnTag > 0 && (
          <>
            <div className="w-px h-4 bg-slate-200" />
            <StatBox label="↩ 이슈복귀" value={stats.hasIssueReturnTag} color="text-amber-600" />
          </>
        )}
      </div>

      {/* New visual charts section */}
      <ChartsSection stats={stats} />
    </>
  );
}
