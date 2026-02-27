import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

import * as createTask from './tools/createTask.js';
import * as moveTask from './tools/moveTask.js';
import * as assignAgent from './tools/assignAgent.js';
import * as unassignAgent from './tools/unassignAgent.js';
import * as flagIssue from './tools/flagIssue.js';
import * as returnFromIssue from './tools/returnFromIssue.js';
import * as updateTask from './tools/updateTask.js';
import * as deleteTask from './tools/deleteTask.js';
import * as listTasks from './tools/listTasks.js';
import * as getStats from './tools/getStats.js';

const tools = [
  createTask,
  moveTask,
  assignAgent,
  unassignAgent,
  flagIssue,
  returnFromIssue,
  updateTask,
  deleteTask,
  listTasks,
  getStats,
];

const server = new Server(
  { name: 'kanban-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: tools.map((t) => t.definition),
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const tool = tools.find((t) => t.definition.name === request.params.name);
  if (!tool) {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }
  const result = await tool.execute((request.params.arguments as Record<string, unknown>) ?? {});
  return { content: [{ type: 'text' as const, text: result }] };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('kanban-mcp server started');
}

main().catch((err: unknown) => {
  console.error('Fatal:', err);
  process.exit(1);
});
