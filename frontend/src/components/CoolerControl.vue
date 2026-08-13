<template>
  <div class="cooler">
    <div class="row">
      <span class="lbl">Cooler</span>
      <span class="val" :class="coolerOff ? 'err' : 'ok'">{{ coolerOff ? 'OFF' : 'ON' }}</span>
    </div>
    <div class="row">
      <span class="lbl">Temp Payload</span>
      <span class="val mono">{{ fmt(status.telemetry.tempPayloadC, ' °C') }}</span>
    </div>
    <div class="row">
      <span class="lbl">Temp FIX</span>
      <span class="val mono">{{ fmt(status.telemetry.tempFixC, ' °C') }}</span>
    </div>
    <div class="row">
      <span class="lbl">Humidity</span>
      <span class="val mono">{{ fmt(status.telemetry.humidity, ' %RH') }}</span>
    </div>
    <div class="row">
      <span class="lbl">Pressure</span>
      <span class="val mono">{{ fmt(status.telemetry.pressure) }}</span>
    </div>
    <div class="row">
      <span class="lbl">Worktime</span>
      <span class="val mono">{{ worktime }}</span>
    </div>
    <button class="toggle-btn" :class="coolerOff ? 'btn-off' : 'btn-on'" @click="toggle">
      {{ coolerOff ? 'Cooler OFF → On' : 'Cooler ON → Off' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { setCooler, type Status } from '../api';

const props = defineProps<{ status: Status }>();
defineOptions({ name: 'CoolerControl' });

const coolerOff = ref(false);
const busy = ref(false);

watch(
  () => props.status.coolerOff,
  (v) => {
    if (typeof v === 'boolean') coolerOff.value = v;
  }
);

async function toggle() {
  if (busy.value) return;
  busy.value = true;
  const target = !coolerOff.value;
  try {
    await setCooler(target);
    coolerOff.value = target;
  } catch (err) {
    console.error('[cooler]', (err as Error).message);
  } finally {
    busy.value = false;
  }
}

function fmt(v: number | null | undefined, suffix?: string): string {
  return v == null ? '--' : String(v) + (suffix || '');
}

const worktime = computed(() => {
  const wt = props.status.telemetry?.worktimeMin;
  if (wt == null) return '--';
  const days = Math.floor(wt / 1440);
  const h = Math.floor((wt % 1440) / 60);
  const m = wt % 60;
  return `${days}d ${h}h ${m}m`;
});
</script>

<style scoped>
.cooler { font-size: 11px; }

.row {
  display: flex;
  justify-content: space-between;
  padding: 2px 0;
}

.lbl { color: #555; }
.val { font-weight: bold; color: #111; }
.mono { font-family: 'Consolas', monospace; }
.ok { color: #2a7d3a; }
.err { color: #c03a2b; }

.toggle-btn {
  margin-top: 6px;
  width: 100%;
  padding: 4px 0;
  font-size: 11px;
  font-weight: bold;
  border: 1px solid #6a7274;
  border-radius: 2px;
  cursor: pointer;
}

.btn-on { background: #3c9d54; color: #fff; }
.btn-off { background: #c03a2b; color: #fff; }
</style>
