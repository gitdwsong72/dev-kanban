import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { spawn } from 'child_process';
import { readStore, writeStore } from '../storage.js';
import { broadcast } from '../ws.js';
import type { ColumnId, Priority, AgentRole, Task } from '../types.js';

const router = Router();

/**
 * backlog에 새 태스크가 생성되면 Claude Code CLI를 자동으로 실행합니다.
 * KANBAN_AUTO_TRIGGER=true 환경 변수가 설정된 경우에만 동작합니다.
 */
function triggerClaudeCode(task: Task): void {
  if (process.env['KANBAN_AUTO_TRIGGER'] !== 'true') return;

  const slug = task.title
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join('-')
    .replace(/[^a-z0-9-]/g, '') || 'project';
  const projectName = `sktl-${task.docNumber.toLowerCase().replace('sktl-', '')}-${slug}`;
  const projectPath = `/Users/sktl/GITHUB/${projectName}/`;

  const prompt = `@kanban-team ${task.docNumber} ${task.title}\n\n요청 내용: ${task.description}\n\n독립 프로젝트 경로: ${projectPath}\n프로젝트명: ${projectName}\n\n위 요청을 칸반 워크플로우에 따라 처리해주세요. sub-task로 분해하고 병렬 에이전트를 활용하세요.\n독립 프로젝트(${projectPath})를 생성하고 모든 구현을 해당 경로에서 수행하세요.`;

  const claudeProc = spawn('claude', ['-p', prompt, '--dangerously-skip-permissions'], {
    cwd: process.cwd(),
    env: { ...process.env },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  claudeProc.stdout?.on('data', (data: Buffer) => {
    console.log(`[AUTO-TRIGGER ${task.docNumber}]`, data.toString().trim());
  });
  claudeProc.stderr?.on('data', (data: Buffer) => {
    console.error(`[AUTO-TRIGGER ERR ${task.docNumber}]`, data.toString().trim());
  });
  claudeProc.on('error', (err) => {
    console.error(`[AUTO-TRIGGER] claude CLI 실행 실패: ${err.message}`);
  });
  claudeProc.unref();
  console.log(`[AUTO-TRIGGER] Claude Code 실행 시작: ${task.docNumber} - ${task.title}`);
}

// GET /api/tasks
router.get('/tasks', async (req, res) => {
  try {
    const store = await readStore();
    let tasks = store.tasks;

    const { columnId, priority, search } = req.query as Record<string, string | undefined>;

    if (columnId) tasks = tasks.filter((t) => t.columnId === columnId);
    if (priority) tasks = tasks.filter((t) => t.priority === priority);
    if (search) {
      const q = search.toLowerCase();
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.docNumber.toLowerCase().includes(q),
      );
    }

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read tasks' });
  }
});

// POST /api/tasks
router.post('/tasks', async (req, res) => {
  try {
    const { docNumber, docUrl, title, description, priority = 'medium', columnId = 'backlog' } = req.body as {
      docNumber: string;
      docUrl?: string;
      title: string;
      description: string;
      priority?: Priority;
      columnId?: ColumnId;
    };

    if (!docNumber || !title || !description) {
      return res.status(400).json({ error: 'docNumber, title, description are required' });
    }

    const store = await readStore();
    const maxOrder = store.tasks.reduce((m, t) => Math.max(m, t.order), -1);

    const { parentTaskId } = req.body as { parentTaskId?: string };

    const task: Task = {
      id: uuidv4(),
      docNumber,
      ...(docUrl ? { docUrl } : {}),
      title,
      description,
      columnId: columnId as ColumnId,
      priority: priority as Priority,
      assignedAgents: [],
      issueReturnHistory: [],
      hasIssueReturnTag: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      order: maxOrder + 1,
      ...(parentTaskId ? { parentTaskId } : {}),
    };

    store.tasks.push(task);
    await writeStore(store);
    broadcast(store.tasks);

    // backlog 태스크 생성 시 자동 트리거 (sub-task는 제외)
    if (task.columnId === 'backlog' && !task.parentTaskId) {
      triggerClaudeCode(task);
    }

    return res.status(201).json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to create task' });
  }
});

// PATCH /api/tasks/:id
router.patch('/tasks/:id', async (req, res) => {
  try {
    const store = await readStore();
    const idx = store.tasks.findIndex((t) => t.id === req.params['id']);
    if (idx === -1) return res.status(404).json({ error: 'Task not found' });

    const { title, description, priority, docUrl } = req.body as Partial<Pick<Task, 'title' | 'description' | 'priority' | 'docUrl'>>;

    const task = store.tasks[idx];
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (docUrl !== undefined) task.docUrl = docUrl;
    task.updatedAt = new Date().toISOString();

    await writeStore(store);
    broadcast(store.tasks);
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id
router.delete('/tasks/:id', async (req, res) => {
  try {
    const store = await readStore();
    const idx = store.tasks.findIndex((t) => t.id === req.params['id']);
    if (idx === -1) return res.status(404).json({ error: 'Task not found' });

    store.tasks.splice(idx, 1);
    await writeStore(store);
    broadcast(store.tasks);
    return res.status(204).send();
  } catch {
    return res.status(500).json({ error: 'Failed to delete task' });
  }
});

// POST /api/tasks/:id/move
router.post('/tasks/:id/move', async (req, res) => {
  try {
    const store = await readStore();
    const task = store.tasks.find((t) => t.id === req.params['id']);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { columnId } = req.body as { columnId: ColumnId };
    if (!columnId) return res.status(400).json({ error: 'columnId is required' });

    task.columnId = columnId;
    task.updatedAt = new Date().toISOString();

    await writeStore(store);
    broadcast(store.tasks);
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to move task' });
  }
});

// POST /api/tasks/:id/assign
router.post('/tasks/:id/assign', async (req, res) => {
  try {
    const store = await readStore();
    const task = store.tasks.find((t) => t.id === req.params['id']);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { role } = req.body as { role: AgentRole };
    if (!role) return res.status(400).json({ error: 'role is required' });

    task.assignedAgents.push({ role, assignedAt: new Date().toISOString() });
    task.updatedAt = new Date().toISOString();

    await writeStore(store);
    broadcast(store.tasks);
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to assign agent' });
  }
});

// POST /api/tasks/:id/unassign
router.post('/tasks/:id/unassign', async (req, res) => {
  try {
    const store = await readStore();
    const task = store.tasks.find((t) => t.id === req.params['id']);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { role } = req.body as { role: AgentRole };
    const agent = task.assignedAgents.findLast((a: { role: AgentRole; completedAt?: string }) => a.role === role && !a.completedAt);
    if (agent) agent.completedAt = new Date().toISOString();
    task.updatedAt = new Date().toISOString();

    await writeStore(store);
    broadcast(store.tasks);
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to unassign agent' });
  }
});

// POST /api/tasks/:id/flag-issue
router.post('/tasks/:id/flag-issue', async (req, res) => {
  try {
    const store = await readStore();
    const task = store.tasks.find((t) => t.id === req.params['id']);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { description } = req.body as { description: string };
    if (!description) return res.status(400).json({ error: 'description is required' });

    task.columnId = 'issue';
    task.issueDescription = description;
    task.updatedAt = new Date().toISOString();

    await writeStore(store);
    broadcast(store.tasks);
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to flag issue' });
  }
});

// POST /api/tasks/:id/return-from-issue
router.post('/tasks/:id/return-from-issue', async (req, res) => {
  try {
    const store = await readStore();
    const task = store.tasks.find((t) => t.id === req.params['id']);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { returnTo, reason } = req.body as { returnTo: ColumnId; reason: string };
    if (!returnTo || !reason) return res.status(400).json({ error: 'returnTo and reason are required' });

    task.issueReturnHistory.push({ returnedAt: new Date().toISOString(), returnedTo: returnTo, reason });
    task.hasIssueReturnTag = true;
    task.columnId = returnTo;
    task.issueDescription = undefined;
    task.updatedAt = new Date().toISOString();

    await writeStore(store);
    broadcast(store.tasks);
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to return from issue' });
  }
});

// POST /api/tasks/:id/trigger  — 수동 AI 처리 트리거
router.post('/tasks/:id/trigger', async (req, res) => {
  try {
    const store = await readStore();
    const task = store.tasks.find((t) => t.id === req.params['id']);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.triggeredAt = new Date().toISOString();
    task.updatedAt = new Date().toISOString();
    await writeStore(store);
    broadcast(store.tasks);

    triggerClaudeCode(task);
    return res.json({ message: 'Claude Code 트리거 완료', triggeredAt: task.triggeredAt });
  } catch {
    return res.status(500).json({ error: 'Failed to trigger' });
  }
});

// GET /api/stats
router.get('/stats', async (_req, res) => {
  try {
    const store = await readStore();
    const tasks = store.tasks;

    const byColumn = {
      backlog: 0,
      todo: 0,
      'in-progress': 0,
      issue: 0,
      review: 0,
      done: 0,
    } as Record<ColumnId, number>;

    const byPriority = {
      urgent: 0,
      high: 0,
      medium: 0,
      low: 0,
    } as Record<Priority, number>;

    let hasIssueReturnTag = 0;

    for (const t of tasks) {
      byColumn[t.columnId] = (byColumn[t.columnId] ?? 0) + 1;
      byPriority[t.priority] = (byPriority[t.priority] ?? 0) + 1;
      if (t.hasIssueReturnTag) hasIssueReturnTag++;
    }

    res.json({
      total: tasks.length,
      byColumn,
      byPriority,
      hasIssueReturnTag,
      inProgress: byColumn['in-progress'],
    });
  } catch {
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

export { router as tasksRouter };
