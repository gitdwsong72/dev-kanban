type Handler = (data: unknown) => void;

interface WsEvent {
  type: string;
  [key: string]: unknown;
}

class WsClient {
  private ws: WebSocket | null = null;
  private handlers: Map<string, Set<Handler>> = new Map();
  private retryDelay = 1000;
  private maxDelay = 30000;
  private shouldConnect = false;

  connect(): void {
    this.shouldConnect = true;
    this.openConnection();
  }

  disconnect(): void {
    this.shouldConnect = false;
    this.ws?.close();
    this.ws = null;
  }

  on(event: string, handler: Handler): void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);
  }

  off(event: string, handler: Handler): void {
    this.handlers.get(event)?.delete(handler);
  }

  private openConnection(): void {
    if (!this.shouldConnect) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const url = `${protocol}//${host}/ws`;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('[WS] Connected');
        this.retryDelay = 1000;
      };

      this.ws.onmessage = (ev: MessageEvent) => {
        try {
          const data = JSON.parse(ev.data as string) as WsEvent;
          const handlers = this.handlers.get(data.type);
          handlers?.forEach((h) => h(data));
        } catch {
          // ignore parse errors
        }
      };

      this.ws.onclose = () => {
        if (!this.shouldConnect) return;
        console.log(`[WS] Disconnected, retrying in ${this.retryDelay}ms`);
        setTimeout(() => {
          this.retryDelay = Math.min(this.retryDelay * 2, this.maxDelay);
          this.openConnection();
        }, this.retryDelay);
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch {
      setTimeout(() => {
        this.retryDelay = Math.min(this.retryDelay * 2, this.maxDelay);
        this.openConnection();
      }, this.retryDelay);
    }
  }
}

export const wsClient = new WsClient();
wsClient.connect();
