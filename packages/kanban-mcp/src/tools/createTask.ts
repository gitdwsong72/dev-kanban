import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_create_task',
  description: '칸반 보드에 새 태스크 카드를 생성합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      docNumber: { type: 'string', description: '문서 번호 (예: SKTL-1234)' },
      title: { type: 'string', description: '태스크 제목' },
      description: { type: 'string', description: '태스크 설명' },
      priority: {
        type: 'string',
        enum: ['urgent', 'high', 'medium', 'low'],
        description: '우선순위 (기본값: medium)',
      },
      docUrl: { type: 'string', description: '문서 URL (선택)' },
      columnId: {
        type: 'string',
        enum: ['backlog', 'todo', 'in-progress', 'issue', 'review', 'done'],
        description: '초기 컬럼 (기본값: backlog)',
      },
    },
    required: ['docNumber', 'title', 'description'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  try {
    const res = await axios.post(`${BASE_URL}/api/tasks`, args);
    return `태스크 생성 완료:\n${JSON.stringify(res.data, null, 2)}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
