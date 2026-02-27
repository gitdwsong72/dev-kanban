import { createServer } from 'node:http';
import { app } from './app.js';
import { createWsServer } from './ws.js';
import { ensureDataDir } from './storage.js';

const PORT = process.env['PORT'] ? parseInt(process.env['PORT'], 10) : 3001;

async function main() {
  await ensureDataDir();

  const server = createServer(app);
  createWsServer(server);

  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket available at ws://localhost:${PORT}/ws`);
  });
}

main().catch((err: unknown) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
