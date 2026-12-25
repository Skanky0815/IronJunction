import type {
  LinkedClientMessage,
  LinkedServerMessage,
} from '../shared/linked-protocol';

type Handlers = {
  hello(): LinkedClientMessage;
  receive(message: LinkedServerMessage): void;
  lost(): void;
};

const RETRY = 1500;

export function linkedSocket(server: string, handlers: Handlers) {
  let socket: WebSocket | null = null;
  let closed = false;
  const send = (message: LinkedClientMessage) => {
    if (socket?.readyState === WebSocket.OPEN)
      socket.send(JSON.stringify(message));
  };
  const connect = () => {
    if (closed) return;
    socket = new WebSocket(server);
    socket.onopen = () => send(handlers.hello());
    socket.onmessage = (event) => {
      if (!closed) handlers.receive(JSON.parse(String(event.data)));
    };
    socket.onclose = () => {
      if (closed) return;
      handlers.lost();
      setTimeout(connect, RETRY);
    };
  };
  connect();
  return {
    send,
    close() {
      closed = true;
      socket?.close();
    },
  };
}
