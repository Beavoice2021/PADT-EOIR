# EOIR WSP Commander

Full-stack application for controlling an EOIR camera system. The backend connects to the EOIR hardware control port over TCP, ingests the UDP video stream, and serves an HLS/video stream to a browser. The frontend is a Vuetify-based Vue 3 commander UI.

## Project structure

```text
project-root/
├── frontend/                # Vue 3 + TypeScript commander UI (Vite)
│   ├── src/
│   │   ├── App.vue
│   │   ├── api.ts           # REST API service for control commands
│   │   ├── socket.ts        # Socket.io realtime status service
│   │   └── components/      # UI panels (LOS, Sensors, Status, etc.)
│   ├── package.json
│   └── vite.config.ts
├── backend/                 # Express 4 + Socket.io + TypeScript server
│   ├── src/
│   │   ├── server.ts        # HTTP + Socket.io bootstrap
│   │   ├── camera.ts        # EOIR TCP protocol, packets, telemetry, FFmpeg
│   │   ├── routes.ts        # REST control endpoints
│   │   └── realtime.ts      # Socket.io status broadcasting
│   └── package.json
└── README.md
```

## Setup

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Install frontend dependencies:

```bash
cd frontend
npm install
```

3. Build the frontend (outputs to `frontend/dist`, served by the backend):

```bash
cd frontend
npm run build
```

4. Run the backend server:

```bash
cd backend
npm start
```

5. Open the browser at:

```
http://localhost:3000
```

For development, run the Vite dev server (with proxy to the backend on port 3000):

```bash
cd frontend
npm run dev
```

## Environment variables

- `TARGET_IP` - EOIR hardware IP (default `192.168.168.75`)
- `TARGET_PORT` - EOIR hardware control TCP port (default `4001`)
- `UDP_PORT` - local UDP port for the video stream (default `5004`)
- `PORT` - HTTP/Socket.io server port (default `3000`)
- `HEARTBEAT_MS` - camera control heartbeat interval in ms (default `10`)
- `FFMPEG_PATH` - optional path to the ffmpeg executable

## Realtime communication

The backend exposes a Socket.io server on the same port as the HTTP server. The frontend subscribes to the `status` event to receive live camera status and telemetry. Control commands are sent via the REST API under `/control` and `/status`.

## Tech stack

- Frontend: Vue 3.3, TypeScript, Vite, Socket.io client
- Backend: Express 4, Socket.io, TypeScript, Node.js