import axios from 'axios';
import type { AxiosResponse } from 'axios';

const BASE_URL = process.env['KANBAN_SERVER_URL'] ?? 'http://localhost:3001';

export const definition = {
  name: 'kanban_get_stats',
  description: '칸반 보드 통계를 조회합니다',
  inputSchema: {
    type: 'object' as const,
    properties: {},
    required: [],
  },
};

interface Stats {
  total: number;
  byColumn: Record<string, number>;
  byPriority: Record<string, number>;
  hasIssueReturnTag: number;
  inProgress: number;
}

export async function execute(_args: Record<string, unknown>): Promise<string> {
  try {
    const res: AxiosResponse<Stats> = await axios.get(`${BASE_URL}/api/stats`);
    const s = res.data;

    return [
      `=== 칸반 보드 통계 ===`,
      `전체: ${s.total}개`,
      ``,
      `컬럼별:`,
      `  요청접수(backlog): ${s.byColumn['backlog'] ?? 0}`,
      `  TODO: ${s.byColumn['todo'] ?? 0}`,
      `  진행중: ${s.byColumn['in-progress'] ?? 0}`,
      `  이슈: ${s.byColumn['issue'] ?? 0}`,
      `  리뷰/테스트: ${s.byColumn['review'] ?? 0}`,
      `  완료: ${s.byColumn['done'] ?? 0}`,
      ``,
      `우선순위별:`,
      `  긴급: ${s.byPriority['urgent'] ?? 0}`,
      `  높음: ${s.byPriority['high'] ?? 0}`,
      `  보통: ${s.byPriority['medium'] ?? 0}`,
      `  낮음: ${s.byPriority['low'] ?? 0}`,
      ``,
      `↩ 이슈복귀 태그: ${s.hasIssueReturnTag}개`,
    ].join('\n');
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return `오류: ${err.response?.data?.error ?? err.message}`;
    }
    return `오류: ${String(err)}`;
  }
}
