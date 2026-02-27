import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_delete_task',
  description: '태스크 카드를 삭제합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: '태스크 ID' },
    },
    required: ['taskId'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  const { taskId } = args as { taskId: string };
  try {
    await axios.delete(`${BASE_URL}/api/tasks/${taskId}`);
    return `태스크 ${taskId}가 삭제되었습니다`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
