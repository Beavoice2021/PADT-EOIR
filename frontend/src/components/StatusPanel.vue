<template>
  <section class="panel right-panel">
    <div class="tabs-small">
      <button :class="{ active: rightTab === 'Status' }" @click="rightTab = 'Status'">Status</button>
      <button :class="{ active: rightTab === 'More' }" @click="rightTab = 'More'">More</button>
      <button :class="{ active: rightTab === 'BIT' }" @click="rightTab = 'BIT'">BIT</button>
    </div>

    <div class="status-checks">
      <label class="check-line" v-for="item in statusItems" :key="item">
        <input type="checkbox" class="checkbox" />
        <span>{{ item }}</span>
      </label>
    </div>

    <div class="telemetry mt-2">
      <div class="telemetry-grid">
        <span class="t-lbl">Temp:</span><b class="t-val">{{ fmt(props.status.telemetry.tempPayloadC) }} °C</b>
        <span class="t-lbl">Temp:</span><b class="t-val">{{ fmt(props.status.telemetry.tempFixC) }} °C</b>
        <span class="t-lbl">Humidity:</span><b class="t-val">{{ fmt(props.status.telemetry.humidity, 1) }} %</b>
        <span class="t-lbl">Pressure:</span><b class="t-val">{{ fmt(props.status.telemetry.pressure, 1) }} hPa</b>
        <span class="t-lbl">Work Time:</span><b class="t-val">{{ worktime }} min</b>
        <span class="t-lbl">System SN:</span><b class="t-val">{{ props.status.telemetry.sn ?? '—' }}</b>
      </div>

      <div class="mt-2 pt-1 cross-readout-small">
        <div class="val-row" style="justify-content:space-around; font-weight:bold; margin-bottom:2px">
          <span>Cross</span> <span>Track</span> <span></span>
        </div>
        <div class="val-row mb-1">
          <span>X:</span><input v-model="cross.x" />
          <input v-model="cross.track" />
          <button class="action-btn" style="width:20px; padding:0">R</button>
        </div>
        <div class="val-row">
          <span>Y:</span><input v-model="cross.y" />
          <input v-model="cross.trackY" />
          <button class="action-btn" style="width:20px; padding:0">M</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Status } from '../api';

const props = defineProps<{ status: Status }>();
defineOptions({ name: 'StatusPanel' });

const rightTab = ref('Status');
const statusItems = ['Power', 'Servo', 'IR', 'Day', 'LRF', 'Lens', 'Comm', 'Volt L', 'Volt H', 'Sys Hot', 'Az Servo', 'El Servo', 'Track', 'Eeprom'];
const cross = ref({ x: '-9', y: '-2', track: '0', trackY: '0' });

function fmt(v: number | null | undefined, frac = 0): string {
  if (v == null || isNaN(v)) return '—';
  return Number(v).toFixed(frac);
}

const worktime = computed(() => {
  const wt = props.status.telemetry && props.status.telemetry.worktimeMin;
  return wt == null ? '—' : wt;
});
</script>

<style scoped>
.panel {
  min-width: 0;
  border-right: 1px solid #999;
  border-bottom: 1px solid #999;
  border-top: 1px solid #999;
  background: #f5f5f0;
  padding: 6px 4px;
  position: relative;
}
.tabs-small { display: flex; margin: -4px -4px 6px; border-bottom: 1px solid #aaa; }
.tabs-small button { border: 0; border-right: 1px solid #aaa; background: #ddd; padding: 2px 6px; cursor: pointer; font-weight: 700; font-size: 10px; }
.tabs-small button.active { background: #f5f5f0; }
.status-checks { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
.check-line { display: flex; align-items: center; gap: 3px; font-size: 10px; }
.checkbox { width: 13px; height: 13px; accent-color: #1686d9; margin: 0; }
.telemetry-grid { display: grid; grid-template-columns: 55px 1fr; gap: 2px 4px; font-size: 10px; }
.t-lbl { color: #444; }
.t-val { font-weight: 700; }
.cross-readout-small input { width: 30px; height: 20px; border: 1px solid #999; background: #fff; font-size: 11px; }
.val-row { display: flex; align-items: center; gap: 4px; }
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.mt-2 { margin-top: 8px; }
.mb-1 { margin-bottom: 4px; }
.pt-1 { padding-top: 4px; }
</style>