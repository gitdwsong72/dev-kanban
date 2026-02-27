import { PRIORITY_CONFIG } from '../types/kanban';
import type { Priority } from '../types/kanban';

interface Props {
  priority: Priority;
}

export function PriorityBadge({ priority }: Props) {
  const { label, bgColor, textColor } = PRIORITY_CONFIG[priority];
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
}
