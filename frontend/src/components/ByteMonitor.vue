<template>
  <section class="bottom-panel">
    <div class="byte-strip">
      <span class="txrx-lbl">Tx</span>
      <span v-for="(b, i) in txBytes" :key="'tx' + i" class="byte">{{ b }}</span>
    </div>
    <div class="byte-strip mt-1">
      <span class="txrx-lbl">Rx</span>
      <span v-for="(b, i) in rxBytes" :key="'rx' + i" class="byte bg-gray">{{ b }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Status } from '../api';

const props = defineProps<{ status: Status }>();
defineOptions({ name: 'ByteMonitor' });

function toBytes(hex: string | null | undefined): string[] {
  if (!hex) return Array<string>(64).fill('--');
  const parts = String(hex).split(' ').filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < 64; i += 1) {
    out.push(parts[i] || '00');
  }
  return out;
}

const txBytes = computed(() => toBytes(props.status.lastTxHex));
const rxBytes = computed(() => toBytes(props.status.lastRxHex));
</script>

<style scoped>
.bottom-panel {
  border: 1px solid #999;
  border-top: 0;
  background: #f5f5f0;
  padding: 4px;
}
.byte-strip { overflow: hidden; display: flex; align-items: center; gap: 2px; }
.txrx-lbl { width: 18px; font-weight: bold; font-size: 10px; }
.byte { min-width: 17px; height: 18px; border: 1px solid #aaa; display: flex; align-items: center; justify-content: center; background: #fff; font: 9px monospace; }
.bg-gray { background: #eee; }
.mt-1 { margin-top: 4px; }
</style>