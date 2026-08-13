<template>
  <section class="monitor">
    <header class="monitor-head">
      <span>DATA MONITOR</span>
      <span class="rx">RX frames: {{ status.receivedFrames }}</span>
    </header>
    <div class="scale-row">
      <span
        v-for="n in 64"
        :key="n - 1"
        class="scale-cell"
        :class="{ tick: (n - 1) % 4 === 0 }"
      >{{ (n - 1) % 4 === 0 ? (n - 1).toString().padStart(2, '0') : '' }}</span>
    </div>
    <div class="hex-row">
      <span class="dir">TX</span>
      <span class="hex mono">{{ fmtHex(status.lastTxHex) }}</span>
    </div>
    <div class="hex-row">
      <span class="dir">RX</span>
      <span class="hex mono">{{ fmtHex(status.lastRxHex) }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Status } from '../api';

defineProps<{ status: Status }>();
defineOptions({ name: 'DataMonitor' });

function fmtHex(hex: string | null | undefined): string {
  if (!hex) return '— waiting for packet —';
  const bytes = hex.split(' ').filter(Boolean);
  return bytes.map((b, i) => (i % 4 === 3 ? b + '  ' : b)).join(' ').trimEnd();
}
</script>

<style scoped>
.monitor {
  flex: 0 0 auto;
  background: #f4f7ef;
  border-top: 1px solid #a6ada4;
  padding: 3px 6px;
}

.monitor-head {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  font-weight: bold;
  color: #333;
  padding-bottom: 2px;
}

.rx { font-weight: normal; color: #555; }

.scale-row {
  display: grid;
  grid-template-columns: repeat(64, 1fr);
  font-size: 8px;
  color: #777;
  font-family: 'Consolas', monospace;
  border-bottom: 1px solid #b8c1b9;
  padding: 1px 0 0 28px;
}

.scale-cell { text-align: center; }

.scale-cell.tick { color: #444; font-weight: bold; }

.hex-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  padding: 1px 0;
  border-bottom: 1px dotted #cdd5cc;
}

.dir {
  flex: 0 0 24px;
  font-weight: bold;
  color: #1679d4;
  font-size: 10px;
}

.hex {
  font-family: 'Consolas', monospace;
  color: #222;
  white-space: pre;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
