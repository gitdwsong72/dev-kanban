import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readStore, writeStore } from '../storage.js';
import { broadcast } from '../ws.js';
import type { ColumnId, Priority, AgentRole, Task } from '../types.js';

const router = Router();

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
    };

    store.tasks.push(task);
    await writeStore(store);
    broadcast(store.tasks);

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
