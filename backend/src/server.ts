import express from 'express';
import http from 'http';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { Server } from 'socket.io';
import { HTTP_PORT, startCameraConnection } from './camera';
import { createRoutes } from './routes';
import { setupRealtime } from './realtime';

function createHttpServer(): http.Server {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: '*' },
  });

  app.use(cors());
  app.use(express.json());

  // Serve the built frontend when running in production. When the frontend is
  // built (vite build -> frontend/dist), this exposes it from the same origin.
  const frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
  }

  app.use(createRoutes());

  server.listen(HTTP_PORT, () => {
    console.log(`[+] HTTP server listening on http://localhost:${HTTP_PORT}`);
  });

  setupRealtime(io);
  return server;
}

function main(): void {
  createHttpServer();
  // startFfmpeg();  // REMOVED - VLC handles video directly
  startCameraConnection();
}

main();