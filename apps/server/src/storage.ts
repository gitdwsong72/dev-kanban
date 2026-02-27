import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import type { KanbanStore } from './types.js';

const DATA_DIR = join(homedir(), '.dev-kanban');
const DATA_FILE = join(DATA_DIR, 'tasks.json');
const TMP_FILE = join(DATA_DIR, 'tasks.json.tmp');

const DEFAULT_STORE: KanbanStore = { tasks: [], version: 0 };

export async function ensureDataDir(): Promise<void> {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
  if (!existsSync(DATA_FILE)) {
    await writeFile(DATA_FILE, JSON.stringify(DEFAULT_STORE, null, 2), 'utf-8');
  }
}

export async function readStore(): Promise<KanbanStore> {
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as KanbanStore;
  } catch {
    return { ...DEFAULT_STORE };
  }
}

export async function writeStore(store: KanbanStore): Promise<void> {
  const updated: KanbanStore = { ...store, version: store.version + 1 };
  await writeFile(TMP_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  await rename(TMP_FILE, DATA_FILE);
}
