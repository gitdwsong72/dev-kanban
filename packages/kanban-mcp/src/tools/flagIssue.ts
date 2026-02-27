import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_flag_issue',
  description: '태스크를 이슈 컬럼으로 이동하고 사유를 기록합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: '태스크 ID' },
      description: { type: 'string', description: '이슈 설명' },
    },
    required: ['taskId', 'description'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  const { taskId, description } = args as { taskId: string; description: string };
  try {
    const res = await axios.post(`${BASE_URL}/api/tasks/${taskId}/flag-issue`, { description });
    return `이슈 처리 완료 → issue 컬럼으로 이동:\n${JSON.stringify(res.data, null, 2)}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
