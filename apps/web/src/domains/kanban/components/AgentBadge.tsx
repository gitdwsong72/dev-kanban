import { AGENT_ROLE_CONFIG } from '../types/kanban';
import type { AgentRole } from '../types/kanban';

interface Props {
  role: AgentRole;
  completedAt?: string;
}

export function AgentBadge({ role, completedAt }: Props) {
  const { label, icon } = AGENT_ROLE_CONFIG[role];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 ${
        completedAt ? 'opacity-50 line-through' : ''
      }`}
      title={completedAt ? `완료: ${new Date(completedAt).toLocaleString()}` : label}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </span>
  );
}
