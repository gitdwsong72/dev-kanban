import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_update_task',
  description: '태스크 메타데이터를 수정합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: '태스크 ID' },
      title: { type: 'string', description: '새 제목' },
      description: { type: 'string', description: '새 설명' },
      priority: {
        type: 'string',
        enum: ['urgent', 'high', 'medium', 'low'],
        description: '새 우선순위',
      },
      docUrl: { type: 'string', description: '새 문서 URL' },
    },
    required: ['taskId'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  const { taskId, ...body } = args as { taskId: string } & Record<string, unknown>;
  try {
    const res = await axios.patch(`${BASE_URL}/api/tasks/${taskId}`, body);
    return `태스크 수정 완료:\n${JSON.stringify(res.data, null, 2)}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
