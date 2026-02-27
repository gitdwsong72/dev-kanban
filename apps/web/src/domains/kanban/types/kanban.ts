export type ColumnId = 'backlog' | 'todo' | 'in-progress' | 'issue' | 'review' | 'done';
export type Priority = 'urgent' | 'high' | 'medium' | 'low';
export type AgentRole = 'planner' | 'coder' | 'reviewer' | 'tester' | 'security' | 'deployer';

export interface AgentAssignment {
  role: AgentRole;
  assignedAt: string;
  completedAt?: string;
}

export interface IssueReturnRecord {
  returnedAt: string;
  returnedTo: ColumnId;
  reason: string;
}

export interface Task {
  id: string;
  docNumber: string;
  docUrl?: string;
  title: string;
  description: string;
  columnId: ColumnId;
  priority: Priority;
  assignedAgents: AgentAssignment[];
  issueDescription?: string;
  issueReturnHistory: IssueReturnRecord[];
  hasIssueReturnTag: boolean;
  createdAt: string;
  updatedAt: string;
  order: number;
  parentTaskId?: string;   // 서브태스크인 경우 부모 태스크 ID
  triggeredAt?: string;    // AI 처리 트리거된 시각
  projectPath?: string;    // 독립 프로젝트 경로 (예: /Users/sktl/GITHUB/sktl-0005-login/)
}

export interface BoardStats {
  total: number;
  byColumn: Record<ColumnId, number>;
  byPriority: Record<Priority, number>;
  hasIssueReturnTag: number;
  inProgress: number;
}

export const COLUMNS: { id: ColumnId; label: string; color: string }[] = [
  { id: 'backlog', label: '요청접수', color: 'slate' },
  { id: 'todo', label: 'TODO', color: 'blue' },
  { id: 'in-progress', label: '진행중', color: 'amber' },
  { id: 'issue', label: '이슈', color: 'red' },
  { id: 'review', label: '리뷰/테스트', color: 'purple' },
  { id: 'done', label: '완료', color: 'green' },
];

export const PRIORITY_CONFIG: Record<Priority, { label: string; bgColor: string; textColor: string }> = {
  urgent: { label: '긴급', bgColor: 'bg-red-100', textColor: 'text-red-700' },
  high: { label: '높음', bgColor: 'bg-orange-100', textColor: 'text-orange-700' },
  medium: { label: '보통', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' },
  low: { label: '낮음', bgColor: 'bg-green-100', textColor: 'text-green-700' },
};

export const AGENT_ROLE_CONFIG: Record<AgentRole, { label: string; icon: string }> = {
  planner: { label: '플래너', icon: '📋' },
  coder: { label: '코더', icon: '💻' },
  reviewer: { label: '리뷰어', icon: '👁️' },
  tester: { label: '테스터', icon: '🧪' },
  security: { label: '보안', icon: '🔒' },
  deployer: { label: '배포', icon: '🚀' },
};

export const COLUMN_STYLES: Record<ColumnId, { header: string; bg: string; border: string }> = {
  backlog: { header: 'bg-slate-500', bg: 'bg-slate-50', border: 'border-slate-200' },
  todo: { header: 'bg-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' },
  'in-progress': { header: 'bg-amber-500', bg: 'bg-amber-50', border: 'border-amber-200' },
  issue: { header: 'bg-red-500', bg: 'bg-red-50', border: 'border-red-200' },
  review: { header: 'bg-purple-500', bg: 'bg-purple-50', border: 'border-purple-200' },
  done: { header: 'bg-green-500', bg: 'bg-green-50', border: 'border-green-200' },
};
