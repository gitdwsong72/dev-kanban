import axios from 'axios';
import type { AxiosResponse } from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_list_tasks',
  description: '조건에 맞는 태스크 목록을 조회합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      columnId: {
        type: 'string',
        enum: ['backlog', 'todo', 'in-progress', 'issue', 'review', 'done'],
        description: '컬럼 필터',
      },
      priority: {
        type: 'string',
        enum: ['urgent', 'high', 'medium', 'low'],
        description: '우선순위 필터',
      },
      search: { type: 'string', description: '제목/설명/문서번호 검색어' },
    },
    required: [],
  },
};

interface Task {
  id: string;
  docNumber: string;
  title: string;
  columnId: string;
  priority: string;
  assignedAgents: Array<{ role: string }>;
  hasIssueReturnTag: boolean;
}

export async function execute(args: Record<string, unknown>): Promise<string> {
  try {
    const params = Object.fromEntries(
      Object.entries(args).filter(([, v]) => v !== undefined && v !== ''),
    );
    const res: AxiosResponse<Task[]> = await axios.get(`${BASE_URL}/api/tasks`, { params });
    const tasks = res.data;

    if (tasks.length === 0) return '조건에 맞는 태스크가 없습니다';

    const lines = tasks.map(
      (t) =>
        `[${t.id}] ${t.docNumber} | ${t.title} | ${t.columnId} | ${t.priority}${t.hasIssueReturnTag ? ' ↩' : ''}${t.assignedAgents.length > 0 ? ` | 에이전트: ${t.assignedAgents.map((a) => a.role).join(', ')}` : ''}`,
    );

    return `태스크 목록 (${tasks.length}개):\n${lines.join('\n')}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
