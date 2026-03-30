export class SocketClient {
  private socket: WebSocket | null = null;
  private listeners: Set<(data: any) => void> = new Set();

  constructor(url: string = `ws://${window.location.host}`) {
    this.connect(url);
  }

  private connect(url: string) {
    this.socket = new WebSocket(url);
    
    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.listeners.forEach((listener) => listener(data));
    };

    this.socket.onclose = () => {
      setTimeout(() => this.connect(url), 3000);
    };
  }

  send(data: any) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    }
  }

  subscribe(listener: (data: any) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const socket = new SocketClient();
