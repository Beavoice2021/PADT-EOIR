import { io, type Socket } from 'socket.io-client';
import type { Status } from './api';

type StatusListener = (status: Status) => void;

let socket: Socket | null = null;
const listeners: Set<StatusListener> = new Set();

function ensureSocket(): Socket {
  if (!socket) {
    socket = io(undefined, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
    });

    socket.on('status', (status: Status) => {
      listeners.forEach((listener) => listener(status));
    });
  }
  return socket;
}

export function onStatus(listener: StatusListener): void {
  listeners.add(listener);
  ensureSocket();
}

export function offStatus(listener: StatusListener): void {
  listeners.delete(listener);
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  listeners.clear();
}