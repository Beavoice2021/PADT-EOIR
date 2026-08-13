export interface CameraState {
  main: boolean;
  secondary: boolean;
  pip: boolean;
}

export interface Telemetry {
  worktimeMin: number | null;
  tempPayloadC: number | null;
  tempFixC: number | null;
  humidity: number | null;
  pressure: number | null;
  sn: number | null;
}

export interface Status {
  tcpConnected: boolean;
  receivedFrames: number;
  tcpError: string | null;
  udpPort: number;
  targetIp: string;
  targetPort: number;
  coolerOff: boolean;
  lastTxHex: string | null;
  lastRxHex: string | null;
  camera: CameraState;
  telemetry: Telemetry;
}

interface ApiResult {
  [key: string]: unknown;
}

async function request(path: string, options?: RequestInit): Promise<ApiResult> {
  const res = await fetch(path, options);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((json as { error?: string }).error || `Request failed: ${res.status}`);
  }
  return json;
}

function post(path: string, body: unknown): Promise<ApiResult> {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function getStatus(): Promise<Status> {
  return request('/status') as unknown as Promise<Status>;
}

export function startStream(): Promise<ApiResult> {
  return post('/control/stream', { action: 'start' });
}

export function stopStream(): Promise<ApiResult> {
  return post('/control/stream', { action: 'stop' });
}

export function setZoom(value: number, type: 'day' | 'ir' = 'day', mode: string = 'relative'): Promise<ApiResult> {
  return post('/control/zoom', { value, type, mode });
}

export function setPan(value: number): Promise<ApiResult> {
  return post('/control/pan', { value });
}

export function setTilt(value: number): Promise<ApiResult> {
  return post('/control/tilt', { value });
}

export function setCooler(value: boolean): Promise<ApiResult> {
  return post('/control/cooler', { value });
}

export function setCamera(camera: Partial<CameraState>): Promise<ApiResult> {
  return post('/control/camera', camera);
}