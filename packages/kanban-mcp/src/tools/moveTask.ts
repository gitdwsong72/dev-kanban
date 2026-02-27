import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_move_task',
  description: '태스크를 다른 컬럼으로 이동합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: '태스크 ID' },
      columnId: {
        type: 'string',
        enum: ['backlog', 'todo', 'in-progress', 'issue', 'review', 'done'],
        description: '이동할 컬럼',
      },
    },
    required: ['taskId', 'columnId'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  const { taskId, columnId } = args as { taskId: string; columnId: string };
  try {
    const res = await axios.post(`${BASE_URL}/api/tasks/${taskId}/move`, { columnId });
    return `태스크 이동 완료 → ${columnId}:\n${JSON.stringify(res.data, null, 2)}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
