import fs from 'fs';
import net from 'net';
import { spawn, spawnSync } from 'child_process';
import path from 'path';

export const TARGET_IP = process.env.TARGET_IP || '192.168.168.75';
export const TARGET_PORT = Number(process.env.TARGET_PORT) || 4001;
export const UDP_PORT = Number(process.env.UDP_PORT) || 5004;
export const FRAME_SIZE = 64;
const HEARTBEAT_MS = Number(process.env.HEARTBEAT_MS) || 10;
export const HTTP_PORT = Number(process.env.PORT) || 3000;
const FFMPEG_PATH_ENV = process.env.FFMPEG_PATH || '';

export interface CameraState {
  main: boolean;
  secondary: boolean;
  pip: boolean;
}

export interface TelemetryState {
  worktimeMin: number | null;
  tempPayloadC: number | null;
  tempFixC: number | null;
  humidity: number | null;
  pressure: number | null;
  sn: number | null;
}

export interface ControlState {
  panRate: number;
  tiltRate: number;
  zoom: number;
  zoomType: 'day' | 'ir';
}

export interface AppStatus {
  tcpConnected: boolean;
  receivedFrames: number;
  tcpError: string | null;
  coolerOff: boolean;
  lastTxHex: string | null;
  lastRxHex: string | null;
  camera: CameraState;
  telemetry: TelemetryState;
  [key: string]: unknown;
}

const AZ_RATE_LSB_DEG = 120 / (2 ** 31);
const COUNTS_PER_DEG_SEC = (2 ** 31) / 120;
const PAN_MAX_RATE_DEG = 48;
const TILT_MAX_RATE_DEG = 48;

export const status: AppStatus = {
  tcpConnected: false,
  receivedFrames: 0,
  tcpError: null,
  coolerOff: false,
  lastTxHex: null,
  lastRxHex: null,
  camera: {
    main: false,
    secondary: false,
    pip: true,
  },
  telemetry: {
    worktimeMin: null,
    tempPayloadC: null,
    tempFixC: null,
    humidity: null,
    pressure: null,
    sn: null,
  },
};

// Last commanded control state (self-centering joystick; 0 = stopped).
// zoomPositive = +1 zoom in, -1 zoom out, 0 = no change (sustained by heartbeat)
export const control: ControlState = { panRate: 0, tiltRate: 0, zoom: 0, zoomType: 'day' };

// Global camera socket so other handlers can send control packets
let cameraSocket: net.Socket | null = null;

function findFfmpegBin(): string {
  if (FFMPEG_PATH_ENV) {
    return FFMPEG_PATH_ENV;
  }

  const resolved = spawnSync('where', ['ffmpeg'], { encoding: 'utf8' });
  if (resolved.status === 0 && resolved.stdout) {
    const firstPath = resolved.stdout.split(/\r?\n/).find((line) => line.trim().length > 0);
    if (firstPath) {
      return firstPath.trim();
    }
  }

  const candidates = [
    'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
    'C:\\Program Files (x86)\\ffmpeg\\bin\\ffmpeg.exe',
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return 'ffmpeg';
}

export function calculateChecksum(buffer: Buffer): number {
  let sum = 0;
  for (let i = 0; i < 63; i += 1) {
    sum = (sum + buffer[i]) & 0xff;
  }
  return sum;
}

export function createCommandPacket(mode: number): Buffer {
  const packet = Buffer.alloc(FRAME_SIZE, 0);
  packet.write('WSP', 0, 'ascii');
  packet[3] = mode !== undefined ? mode : 0;
  packet[63] = calculateChecksum(packet);
  return packet;
}

export function setUint16BE(buf: Buffer, offset: number, value: number): void {
  buf[offset] = (value >>> 8) & 0xff;
  buf[offset + 1] = value & 0xff;
}

export function setInt32LE(buf: Buffer, offset: number, value: number): void {
  buf[offset] = value & 0xff;
  buf[offset + 1] = (value >>> 8) & 0xff;
  buf[offset + 2] = (value >>> 16) & 0xff;
  buf[offset + 3] = (value >>> 24) & 0xff;
}

export function fovToRaw(fovDeg: number): number {
  return Math.round(fovDeg / 0.001);
}

export function buildStreamStartPacket(): Buffer {
  const pkt = createCommandPacket(2); // Mode 2 = Position (operational)

  // Byte 20: Payload Off=0 (bit 0), High Rate=1 (bit 1), FOV Sync=0 (bits 2-3),
  // Main Camera=Day=0 (bit 4), Secondary Camera=Day=0 (bit 5), PIP=On=1 (bit 6), Reserved=1 (bit 7)
  // Default is 0xC3 = 11000011, but we ensure Payload Off=0 (bit 0 = 0)
  pkt[20] = 0xc2; // 11000010: Payload On, High Rate, PIP On, Reserved On

  // Byte 27 bit 6: IR Electronic Zoom Enable = 1 (IR zoom is digital-only and
  // requires this; protocol default is 1). Cooler Off stays on bit 7.
  pkt[27] = (pkt[27] & 0x7f) | 0x40;

  // Byte 34, bit 6: Full Report Correlator = 1 (send all correlators incl. Worktime/System SN)
  pkt[34] = (pkt[34] & 0xbf) | 0x40;

  pkt[63] = calculateChecksum(pkt);
  return pkt;
}

// Byte 20 from the current camera selection so any packet (incl. the 10ms
// heartbeat) keeps commanding the selected camera instead of resetting to Day.
export function cameraByte20(): number {
  const c = status.camera || { main: false, secondary: false, pip: true };
  let b20 = 0xc2; // 11000010: Payload On, High Rate, PIP On, Reserved On
  b20 = (b20 & ~0x10) | ((c.main ? 1 : 0) << 4); // bit 4: Main Camera
  b20 = (b20 & ~0x20) | ((c.secondary ? 1 : 0) << 5); // bit 5: Secondary Camera
  b20 = (b20 & ~0x40) | ((c.pip ? 1 : 0) << 6); // bit 6: PIP
  return b20;
}

// Apply the last commanded zoom direction to byte 21 (Day) or byte 26 (IR).
// 0 = No Change, 1 = Zoom In, 2 = Zoom Out (per SIGHT25HD protocol).
export function applyZoom(pkt: Buffer): void {
  if (!control.zoom) return;
  const code = control.zoom > 0 ? 1 : 2;
  if (control.zoomType === 'ir') {
    pkt[26] = (pkt[26] & 0xfc) | code;
  } else {
    pkt[21] = (pkt[21] & 0xfc) | code;
  }
}

// Compute rate counts for a desired rate in deg/sec
export function degPerSecToCounts(degPerSec: number): number {
  return Math.round(degPerSec * COUNTS_PER_DEG_SEC);
}

// Mode 1 (Rate) packet with Azimuth Rate (bytes 4-7) and Elevation Rate (bytes 8-11)
// 32-bit rate words are little-endian (see protocol; byte 3 stays Mode 1 = Rate)
export function buildRatePacket(azRateCounts: number, elRateCounts: number): Buffer {
  const pkt = createCommandPacket(1);
  if (typeof azRateCounts === 'number') setInt32LE(pkt, 4, azRateCounts);
  if (typeof elRateCounts === 'number') setInt32LE(pkt, 8, elRateCounts);
  pkt[20] = cameraByte20();
  pkt[27] = (pkt[27] & 0x7f) | 0x40; // IR Electronic Zoom Enable = 1
  applyZoom(pkt);
  pkt[63] = calculateChecksum(pkt);
  return pkt;
}

// Temperature / Cooler setting (CMD byte 27 bit 7: 1 = Cooler Off, 0 = Cooler On)
// Preserves bit 6 = IR Electronic Zoom Enable (must stay 1).
export function buildCoolerPacket(coolerOff: boolean): Buffer {
  const pkt = createCommandPacket(2); // Position mode
  pkt[27] = (pkt[27] & 0x3f) | 0x40 | (coolerOff ? 0x80 : 0x00);
  pkt[63] = calculateChecksum(pkt);
  return pkt;
}

// Camera / video source select (CMD byte 20 per ControP-EOIR-WSP4-0050 rev 3.2):
//   bit 4 = Main Camera Select (0 = Day, 1 = IR)
//   bit 5 = Secondary Camera Select (0 = Day, 1 = IR)
//   bit 6 = PIP (0 = Off, 1 = On)
export function buildCameraPacket({ main = 0, secondary = 0, pip = 1 }: { main: number; secondary: number; pip: number }): Buffer {
  const pkt = createCommandPacket(2); // Position mode
  pkt[20] = cameraByte20();
  pkt[27] = (pkt[27] & 0x7f) | 0x40; // IR Electronic Zoom Enable = 1
  pkt[63] = calculateChecksum(pkt);
  return pkt;
}

// Zoom per WSP4-0050-00-0050 Rev 3.2
export function buildZoomPacket({ zoom, type = 'day', mode = 'relative' }: { zoom: number; type?: 'day' | 'ir'; mode?: 'relative' | 'direct' }): Buffer {
  const pkt = createCommandPacket(2); // Position mode
  pkt[20] = cameraByte20();
  pkt[27] = (pkt[27] & 0x7f) | 0x40; // IR Electronic Zoom Enable = 1

  if (typeof zoom === 'number') {
    if (type === 'day') {
      if (mode === 'relative') {
        // Relative: 0=No Change, 1=Zoom In, 2=Zoom Out
        if (zoom === 0) {
          pkt[21] = (pkt[21] & 0xfc) | 0; // No Change
        } else if (zoom > 0) {
          pkt[21] = (pkt[21] & 0xfc) | 1; // Zoom In
        } else {
          pkt[21] = (pkt[21] & 0xfc) | 2; // Zoom Out
        }
      } else { // direct FOV mode
        pkt[21] = (pkt[21] & 0xfc) | 3; // Direct FOV
        // zoom value is already in 0.001° units (millidegrees) from slider
        setUint16BE(pkt, 22, Math.min(0xffff, Math.max(0, Math.round(Math.abs(zoom)))));
      }
    } else if (type === 'ir') {
      if (mode === 'relative') {
        if (zoom === 0) {
          pkt[26] = (pkt[26] & 0xfc) | 0; // No Change
        } else if (zoom > 0) {
          pkt[26] = (pkt[26] & 0xfc) | 1; // Zoom In
        } else {
          pkt[26] = (pkt[26] & 0xfc) | 2; // Zoom Out
        }
      } else { // direct FOV mode
        pkt[26] = (pkt[26] & 0xfc) | 3; // Direct Zoom
        const fovRaw = fovToRaw(Math.abs(zoom));
        setUint16BE(pkt, 28, fovRaw);
      }
    }
  }

  pkt[63] = calculateChecksum(pkt);
  return pkt;
}

export function sendCommandPacket(packetBuffer: Buffer): boolean {
  if (!cameraSocket || !status.tcpConnected || cameraSocket.destroyed) {
    console.error('[!] sendCommandPacket: Camera TCP not connected');
    return false;
  }

  try {
    // ensure checksum
    packetBuffer[63] = calculateChecksum(packetBuffer);
    const hex = Array.from(packetBuffer).map((b) => b.toString(16).padStart(2, '0')).join(' ');
    status.lastTxHex = hex;
    console.log('[TX] Sending:', packetBuffer.length, 'bytes:', hex);
    cameraSocket.write(packetBuffer);
    return true;
  } catch (err) {
    console.error('[!] sendCommandPacket send error:', (err as Error).message);
    return false;
  }
}

// Parse report correlator telemetry from a valid PSW frame.
// Byte 57 = Report Correlator Index, bytes 58-59 = Correlator Data (16-bit).
function parseTelemetry(frame: Buffer): void {
  const index = frame[57];
  const data = frame.readUInt16BE(58);
  switch (index) {
    case 0:  // System WorkTime, units of 30 min
      status.telemetry.worktimeMin = data * 30;
      break;
    case 5:  // Temperature Payload (byte 58) and Temperature FIX (byte 59)
      status.telemetry.tempPayloadC = frame[58];
      status.telemetry.tempFixC = frame[59];
      break;
    case 6:  // Humidity, %RH * 100
      status.telemetry.humidity = data / 100;
      break;
    case 7:  // Pressure (doc gives no unit)
      status.telemetry.pressure = data;
      break;
    case 8:  // System Number SN
      status.telemetry.sn = data;
      break;
    default:
      break;
  }
}

export function startCameraConnection(): void {
  const socket = new net.Socket();
  let keepAliveInterval: NodeJS.Timeout | null = null;
  let rxBuffer = Buffer.alloc(0);

  socket.setTimeout(2000);

  socket.on('connect', () => {
    status.tcpConnected = true;
    status.tcpError = null;
    console.log(`[+] Connected to EOIR at ${TARGET_IP}:${TARGET_PORT}`);
    cameraSocket = socket;

    // Send stream start command once on connect
    const startPkt = buildStreamStartPacket();
    socket.write(startPkt, (err) => {
      if (err) console.error('[!] Stream start send error:', err.message);
      else console.log('[+] Stream start command sent');
    });

    // Heartbeat: always re-send the Mode 1 (Rate) control packet at ~10ms.
    // It carries pan/tilt rates, byte 20 camera select, AND the held zoom
    // direction via applyZoom. Staying on Mode 1 (never switching to Position)
    // avoids confusing the camera and dropping the TCP connection.
    keepAliveInterval = setInterval(() => {
      if (!status.tcpConnected || !cameraSocket || cameraSocket.destroyed) return;
      const hbPacket = buildRatePacket(control.panRate, control.tiltRate);
      hbPacket[63] = calculateChecksum(hbPacket);
      try {
        socket.write(hbPacket, (err) => {
          if (err) console.error('[!] Send error:', err.message);
        });
      } catch (err) {
        console.error('[!] Heartbeat write error:', (err as Error).message);
      }
    }, HEARTBEAT_MS);
  });

  socket.on('data', (chunk) => {
    console.log('[RX] Received:', chunk.length, 'bytes:', Array.from(chunk).map((b) => b.toString(16).padStart(2, '0')).join(' '));
    rxBuffer = Buffer.concat([rxBuffer, chunk]);

    while (rxBuffer.length >= FRAME_SIZE) {
      const frame = rxBuffer.slice(0, FRAME_SIZE);
      rxBuffer = rxBuffer.slice(FRAME_SIZE);

      if (frame.slice(0, 3).toString('ascii') === 'PSW') {
        const expected = calculateChecksum(frame);
        if (expected === frame[63]) {
          status.receivedFrames += 1;
          status.lastRxHex = Array.from(frame).map((b) => b.toString(16).padStart(2, '0')).join(' ');
          console.log('[RX] Valid PSW frame, total frames:', status.receivedFrames);
          parseTelemetry(frame);
        } else {
          console.log('[RX] Invalid checksum on PSW frame');
        }
      } else {
        console.log('[RX] Unknown frame type:', frame.slice(0, 3).toString('ascii'));
      }
    }
  });

  socket.on('timeout', () => {
    status.tcpError = 'TCP receive timeout after 2s.';
  });

  socket.on('error', (err) => {
    status.tcpConnected = false;
    status.tcpError = err.message;
    console.error('[!] TCP error:', err.message);
  });

  socket.on('close', () => {
    status.tcpConnected = false;
    if (keepAliveInterval) {
      clearInterval(keepAliveInterval);
      keepAliveInterval = null;
    }
    if (cameraSocket === socket) cameraSocket = null;
    console.log('[*] Camera TCP connection closed.');
  });

  console.log(`[i] Connecting to camera at ${TARGET_IP}:${TARGET_PORT}...`);
  socket.connect(TARGET_PORT, TARGET_IP);
}

export function startFfmpeg(): void {
  const hlsPath = path.join(process.cwd(), 'public', 'stream.m3u8');
  const inputUri = `udp://0.0.0.0:${UDP_PORT}?fifo_size=2000000&overrun_nonfatal=1`;
  const args = [
    '-loglevel', 'info',
    '-i', inputUri,
    '-c:v', 'copy',
    '-c:a', 'copy',
    '-f', 'hls',
    '-hls_time', '2',
    '-hls_list_size', '5',
    '-hls_flags', 'delete_segments+append_list',
    '-hls_allow_cache', '0',
    hlsPath,
  ];

  console.log(`[i] Starting FFmpeg for UDP video ingestion using ${findFfmpegBin()}...`);
  const ffmpeg = spawn(findFfmpegBin(), args, { shell: false });
  status.ffmpegRunning = true;

  ffmpeg.stderr.on('data', (chunk) => {
    const line = chunk.toString('utf8').trim();
    if (line.length) {
      console.log(`[ffmpeg] ${line}`);
    }
  });

  ffmpeg.on('error', (err) => {
    status.ffmpegRunning = false;
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      status.ffmpegError = 'FFmpeg executable not found. Install FFmpeg or set FFMPEG_PATH to the executable path.';
    } else {
      status.ffmpegError = err.message;
    }
    console.error('[!] FFmpeg failed to start:', status.ffmpegError);
  });

  ffmpeg.on('exit', (code, signal) => {
    status.ffmpegRunning = false;
    status.ffmpegExitCode = code ?? signal;
    console.log(`[i] FFmpeg exited with ${code ?? signal}`);
  });
}

export { PAN_MAX_RATE_DEG, TILT_MAX_RATE_DEG };