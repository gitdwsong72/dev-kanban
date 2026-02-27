import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage, Server } from 'node:http';
import type { Task } from './types.js';

let wss: WebSocketServer | null = null;

export function createWsServer(server: Server): void {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, _req: IncomingMessage) => {
    console.log('[WS] Client connected');

    ws.on('close', () => {
      console.log('[WS] Client disconnected');
    });

    ws.on('error', (err: Error) => {
      console.error('[WS] Error:', err.message);
    });
  });
}

export function broadcast(tasks: Task[]): void {
  if (!wss) return;

  const payload = JSON.stringify({ type: 'sync', tasks });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}
