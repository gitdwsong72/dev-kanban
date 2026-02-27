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

export interface KanbanStore {
  tasks: Task[];
  version: number;
}
