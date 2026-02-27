import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_return_from_issue',
  description: '이슈 컬럼에서 태스크를 복귀시키고 ↩ 이슈복귀 태그를 표시합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: '태스크 ID' },
      returnTo: {
        type: 'string',
        enum: ['backlog', 'todo', 'in-progress', 'review'],
        description: '복귀할 컬럼',
      },
      reason: { type: 'string', description: '복귀 사유' },
    },
    required: ['taskId', 'returnTo', 'reason'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  const { taskId, returnTo, reason } = args as { taskId: string; returnTo: string; reason: string };
  try {
    const res = await axios.post(`${BASE_URL}/api/tasks/${taskId}/return-from-issue`, { returnTo, reason });
    return `이슈 복귀 완료 → ${returnTo} 컬럼 (↩ 이슈복귀 태그 활성화):\n${JSON.stringify(res.data, null, 2)}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
