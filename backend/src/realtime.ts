import type { Server as SocketServer } from 'socket.io';
import { status } from './camera';

const STATUS_INTERVAL_MS = 1000;

export function setupRealtime(io: SocketServer): void {
  io.on('connection', (socket) => {
    console.log('[ws] client connected:', socket.id);

    // Send the current status immediately on connection
    socket.emit('status', status);
    socket.on('disconnect', () => {
      console.log('[ws] client disconnected:', socket.id);
    });
  });

  // Broadcast current status to all connected clients on an interval so the
  // frontend can update telemetry / connection state in realtime.
  setInterval(() => {
    io.emit('status', status);
  }, STATUS_INTERVAL_MS);
}