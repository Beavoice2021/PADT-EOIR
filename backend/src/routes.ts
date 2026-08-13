import { Router } from 'express';
import {
  status,
  control,
  FRAME_SIZE,
  TARGET_IP,
  TARGET_PORT,
  UDP_PORT,
  PAN_MAX_RATE_DEG,
  TILT_MAX_RATE_DEG,
  sendCommandPacket,
  buildRatePacket,
  buildStreamStartPacket,
  buildZoomPacket,
  buildCoolerPacket,
  buildCameraPacket,
  createCommandPacket,
  degPerSecToCounts,
} from './camera';

function clampRate(value: number, max: number): number {
  return Math.max(-max, Math.min(max, value));
}

export function createRoutes(): Router {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json({
      tcpConnected: status.tcpConnected,
      receivedFrames: status.receivedFrames,
      tcpError: status.tcpError,
      udpPort: UDP_PORT,
      targetIp: TARGET_IP,
      targetPort: TARGET_PORT,
      coolerOff: status.coolerOff,
      lastTxHex: status.lastTxHex,
      lastRxHex: status.lastRxHex,
      camera: status.camera,
      telemetry: status.telemetry,
    });
  });

  // Raw packet sender: send raw hex string (128 hex chars for 64 bytes)
  router.post('/control/raw', (req, res) => {
    try {
      const { hex } = req.body as { hex?: unknown };
      if (!hex || typeof hex !== 'string') return res.status(400).json({ error: 'missing hex in body' });
      const buf = Buffer.from(hex.replace(/\s+/g, ''), 'hex');
      if (buf.length !== FRAME_SIZE) return res.status(400).json({ error: `expected ${FRAME_SIZE} bytes` });
      sendCommandPacket(buf);
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/control/zoom', (req, res) => {
    try {
      const { value, type = 'day', mode = 'relative' } = req.body as {
        value?: unknown;
        type?: 'day' | 'ir';
        mode?: 'relative' | 'direct';
      };
      if (typeof value !== 'number') return res.status(400).json({ error: 'value must be number' });
      console.log(`[ZOOM] type=${type} mode=${mode} value=${value}`);
      if (mode === 'direct') {
        const pkt = buildZoomPacket({ zoom: value, type, mode });
        sendCommandPacket(pkt);
        return res.json({ ok: true });
      }
      // Remember zoom direction so the heartbeat sustains it continuously.
      // The Mode 1 rate packet carries the zoom bits + camera select + rates,
      // exactly matching what the heartbeat sends - no mode switching.
      control.zoom = value;
      control.zoomType = type === 'ir' ? 'ir' : 'day';
      const pkt = buildRatePacket(control.panRate, control.tiltRate);
      sendCommandPacket(pkt);
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/control/pan', (req, res) => {
    try {
      const { value } = req.body as { value?: unknown };
      if (typeof value !== 'number') return res.status(400).json({ error: 'value must be number' });
      // value is a self-centering pull: -100..100 = -48..48 deg/sec
      const rateDeg = clampRate((value / 100) * PAN_MAX_RATE_DEG, PAN_MAX_RATE_DEG);
      control.panRate = degPerSecToCounts(rateDeg);
      console.log(`[PAN] rate=${rateDeg} deg/s (${control.panRate} counts)`);
      const pkt = buildRatePacket(control.panRate, control.tiltRate);
      sendCommandPacket(pkt);
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/control/tilt', (req, res) => {
    try {
      const { value } = req.body as { value?: unknown };
      if (typeof value !== 'number') return res.status(400).json({ error: 'value must be number' });
      const rateDeg = clampRate((value / 100) * TILT_MAX_RATE_DEG, TILT_MAX_RATE_DEG);
      control.tiltRate = degPerSecToCounts(rateDeg);
      console.log(`[TILT] rate=${rateDeg} deg/s (${control.tiltRate} counts)`);
      const pkt = buildRatePacket(control.panRate, control.tiltRate);
      sendCommandPacket(pkt);
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/control/camera', (req, res) => {
    try {
      const { main, secondary, pip } = req.body as { main?: unknown; secondary?: unknown; pip?: unknown };
      if (main !== undefined && typeof main !== 'boolean') {
        return res.status(400).json({ error: 'main must be boolean' });
      }
      if (secondary !== undefined && typeof secondary !== 'boolean') {
        return res.status(400).json({ error: 'secondary must be boolean' });
      }
      if (pip !== undefined && typeof pip !== 'boolean') {
        return res.status(400).json({ error: 'pip must be boolean' });
      }
      status.camera = {
        main: main !== undefined ? main : status.camera.main,
        secondary: secondary !== undefined ? secondary : status.camera.secondary,
        pip: pip !== undefined ? pip : status.camera.pip,
      };
      console.log(
        `[CAMERA] main=${status.camera.main ? 'IR' : 'Day'} secondary=${status.camera.secondary ? 'IR' : 'Day'} pip=${status.camera.pip ? 'On' : 'Off'}`
      );
      const pkt = buildCameraPacket({
        main: status.camera.main ? 1 : 0,
        secondary: status.camera.secondary ? 1 : 0,
        pip: status.camera.pip ? 1 : 0,
      });
      sendCommandPacket(pkt);
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  router.post('/control/cooler', (req, res) => {
    try {
      const { value } = req.body as { value?: unknown };
      if (typeof value !== 'boolean') return res.status(400).json({ error: 'value must be boolean' });
      status.coolerOff = value;
      console.log(`[COOLER] ${value ? 'Cooler Off' : 'Cooler On'}`);
      const pkt = buildCoolerPacket(value);
      sendCommandPacket(pkt);
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  // Stream control: start/stop video
  router.post('/control/stream', (req, res) => {
    try {
      const { action } = req.body as { action?: unknown };
      if (action === 'start') {
        const pkt = buildStreamStartPacket();
        sendCommandPacket(pkt);
        return res.json({ ok: true, message: 'Stream start command sent' });
      } else if (action === 'stop') {
        // Mode 0 = Standby
        const pkt = createCommandPacket(0);
        sendCommandPacket(pkt);
        return res.json({ ok: true, message: 'Stream stop (standby) command sent' });
      }
      return res.status(400).json({ error: 'action must be "start" or "stop"' });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message });
    }
  });

  return router;
}