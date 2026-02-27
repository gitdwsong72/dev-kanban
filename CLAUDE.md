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
      |  ↑
      |  | HTTP POST (MCP tools → Express)
      |  [kanban-mcp (stdio subprocess)]
      |        ↑
      |        | MCP protocol
      ↓  [Claude Code + kanban-team Agent]
[Auto-Trigger: POST /api/tasks/:id/trigger]
      ↓ (KANBAN_AUTO_TRIGGER=true 시 자동)
[claude -p "@kanban-team ..." subprocess]
      ↓
[TeamCreate + 병렬 Task agents]
```

## 자동화 프로세스

1. **요청접수** → backlog 카드 생성 (MCP or UI)
2. **자동 트리거** → 서버가 `claude` CLI 자동 실행 (`KANBAN_AUTO_TRIGGER=true` 필요)
   - 또는 브라우저 backlog 카드의 **🤖 AI 처리** 버튼으로 수동 트리거
3. **plan → sub-task 분해** → kanban-team이 SKTL-XXXX.1/.2/.3 카드 자동 생성
4. **병렬 에이전트** → TeamCreate + Task 동시 실행
5. **리뷰/테스트** → reviewer + tester 병렬 진행
6. **완료** → 모든 sub-task done → 부모 태스크 done

## 빠른 시작

```bash
# 1. 의존성 설치
cd ~/GITHUB/dev-kanban
pnpm install

# 2. MCP 서버 빌드
pnpm --filter kanban-mcp build

# 3. 서버 시작 (터미널 1) — 자동 트리거 활성화
KANBAN_AUTO_TRIGGER=true pnpm --filter server dev
# 또는 수동 트리거만 사용 시:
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

## 개발 표준

모든 plan/task/agent 작업은 `/Users/sktl/GITHUB/dev-standards`를 참고합니다.

| 표준 | 위치 |
|------|------|
| Agent 템플릿 | `dev-standards/templates/claude-agents/` |
| Team 템플릿 | `dev-standards/templates/claude-teams/fullstack-team.md` |
| Skills 템플릿 | `dev-standards/templates/claude-skills/` |
| PRD 템플릿 | `dev-standards/templates/prd/` |
| Git/커밋 컨벤션 | `dev-standards/docs/commit-convention.md` |
| 코딩 패턴 | `dev-standards/docs/references/coding-patterns.md` |

## Skills

| 스킬 | 설명 |
|------|------|
| `/manage-skills` | 세션 변경사항 분석 → 검증 스킬 자동 생성/업데이트 |
| `/verify-implementation` | 등록된 verify 스킬 순차 실행 → 통합 검증 보고서 |
| `/dev-toolkit` | 코드 생성 도구 (API, 컴포넌트, 테스트 보일러플레이트) |

## 프로젝트 구조

```
dev-kanban/
├── apps/
│   ├── web/          # React 18 + Vite (port 3000)
│   └── server/       # Express + WebSocket (port 3001)
├── packages/
│   └── kanban-mcp/   # MCP 서버 (stdio)
├── docs/
│   └── prd/          # PRD 문서 (dev-standards 템플릿 기반)
│       ├── index.md
│       ├── common.md
│       ├── screens/  # 화면 PRD
│       └── endpoints/ # API PRD
└── .claude/
    ├── mcp-settings.json
    ├── agents/
    │   ├── kanban-team.md          # 칸반 Team Lead (fullstack-team 패턴)
    │   ├── react-specialist.md     # dev-standards 표준
    │   ├── code-quality-reviewer.md # dev-standards 표준
    │   └── e2e-test-specialist.md  # dev-standards 표준
    └── skills/
        ├── manage-skills/SKILL.md
        ├── verify-implementation/SKILL.md
        └── dev-toolkit/SKILL.md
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
