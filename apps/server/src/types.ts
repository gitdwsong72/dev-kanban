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
}

export interface KanbanStore {
  tasks: Task[];
  version: number;
}
