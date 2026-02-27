# CLAUDE.md - dev-kanban

## 프로젝트 개요
Claude Agent Teams MCP 연동 칸반 보드입니다.
개발 요청이 들어오면 Claude Agent가 자동으로 태스크를 생성·분배·처리하며, 브라우저에서 실시간으로 진행 상황을 모니터링합니다.

## 아키텍처

```
[Browser: React Kanban UI :3000]
      | REST + WebSocket
      ▼
[Express Server :3001]  ←→  [~/.dev-kanban/tasks.json]
      ▲
      | HTTP POST (MCP tools → Express)
[kanban-mcp (stdio subprocess)]
      ▲
      | MCP protocol
[Claude Code + kanban-team Agent]
```

## 빠른 시작

```bash
# 1. 의존성 설치
cd ~/GITHUB/dev-kanban
pnpm install

# 2. MCP 서버 빌드
pnpm --filter kanban-mcp build

# 3. 서버 시작 (터미널 1)
pnpm --filter server dev

# 4. 프론트엔드 시작 (터미널 2)
pnpm --filter web dev

# 5. 브라우저에서 http://localhost:3000 접속
```

## MCP 연동

`.claude/mcp-settings.json`이 MCP 서버 경로를 설정합니다.
Claude Code에서 dev-kanban 디렉토리를 열면 `kanban` MCP 서버가 자동으로 로드됩니다.

### 사용 예시
```
@kanban-team SKTL-0001 로그인 기능 구현 요청
```

## 프로젝트 구조

```
dev-kanban/
├── apps/
│   ├── web/          # React 18 + Vite (port 3000)
│   └── server/       # Express + WebSocket (port 3001)
├── packages/
│   └── kanban-mcp/   # MCP 서버 (stdio)
└── .claude/
    ├── mcp-settings.json
    └── agents/
        ├── kanban-team.md          # 칸반 워크플로우 Team Lead
        ├── react-specialist.md
        ├── code-quality-reviewer.md
        └── e2e-test-specialist.md
```

## 데이터 저장소

- 위치: `~/.dev-kanban/tasks.json`
- 형식: `{ tasks: Task[], version: number }`
- 쓰기: atomic rename (tmp → final)

## 컬럼 구조

| ColumnId | 표시명 | 색상 |
|----------|--------|------|
| backlog | 요청접수 | slate |
| todo | TODO | blue |
| in-progress | 진행중 | amber |
| issue | 이슈 | red |
| review | 리뷰/테스트 | purple |
| done | 완료 | green |

## MCP 도구 (10개)

`kanban_create_task`, `kanban_move_task`, `kanban_assign_agent`, `kanban_unassign_agent`,
`kanban_flag_issue`, `kanban_return_from_issue`, `kanban_update_task`, `kanban_delete_task`,
`kanban_list_tasks`, `kanban_get_stats`
