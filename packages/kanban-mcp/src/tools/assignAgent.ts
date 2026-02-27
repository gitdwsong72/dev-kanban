import axios from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_assign_agent',
  description: '태스크에 에이전트를 배정합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {
      taskId: { type: 'string', description: '태스크 ID' },
      role: {
        type: 'string',
        enum: ['planner', 'coder', 'reviewer', 'tester', 'security', 'deployer'],
        description: '에이전트 역할',
      },
    },
    required: ['taskId', 'role'],
  },
};

export async function execute(args: Record<string, unknown>): Promise<string> {
  const { taskId, role } = args as { taskId: string; role: string };
  try {
    const res = await axios.post(`${BASE_URL}/api/tasks/${taskId}/assign`, { role });
    return `에이전트 배정 완료 (${role}):\n${JSON.stringify(res.data, null, 2)}`;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
