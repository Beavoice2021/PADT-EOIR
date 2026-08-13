<template>
  <section class="panel connection-panel" style="display:flex; flex-direction:column; justify-content:space-between;">
    <div class="check-line" style="justify-content:flex-end; padding-top:4px;">
      <a href="#" @click.prevent="refresh" style="font-size:11px; color:#1686d9; text-decoration:none">Refresh</a>
    </div>

    <div style="flex:1; display:flex; justify-content:center; align-items:center; gap:8px;">
      <div class="status-light" :class="active ? 'light-green' : 'light-red'"></div>
      <button class="action-btn" style="width:100px; height:24px; font-size:11px;" @click="toggle" :disabled="busy">
        {{ active ? 'Close Port' : 'Open Port' }}
      </button>
    </div>

    <div class="subsection mt-4" style="position:relative; margin-top:20px; padding:6px; border:1px solid #aaa">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Log file</button>
      <div class="button-grid-3 mt-1 mb-2">
        <button class="action-btn">Start</button>
        <button class="action-btn">Folder</button>
        <button class="action-btn">File</button>
      </div>
      <div class="val-row justify-between mt-2">
        <label class="check-line" style="color:#aaa">
          <input type="checkbox" class="checkbox" disabled />
          <span style="opacity:0.6">Start RxTx Log</span>
        </label>
        <div class="val-row" style="font-size:10px">△ MRCV Split</div>
      </div>
      <div class="check-line mt-1">
        <label class="check-line"><input type="checkbox" class="checkbox" /><span>Fix Roll</span></label>
        <input value="0" class="small-input" style="width:30px" />
      </div>
      <div class="mt-1">
        <label class="check-line"><input type="checkbox" class="checkbox" /><span>Transmit Halt</span></label>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { startStream, stopStream, getStatus, type Status } from '../api';

const props = defineProps<{ status: Status }>();
const emit = defineEmits<{ (e: 'refresh'): void }>();
defineOptions({ name: 'ConnectionPanel' });

const busy = ref(false);
const active = ref(false);

watch(
  () => props.status.tcpConnected,
  (v) => {
    if (typeof v === 'boolean') active.value = v;
  }
);

async function toggle() {
  if (busy.value) return;
  busy.value = true;
  try {
    if (active.value) {
      await stopStream();
      active.value = false;
    } else {
      await startStream();
      active.value = true;
    }
  } catch (err) {
    console.error('[port]', (err as Error).message);
  } finally {
    busy.value = false;
  }
}

function refresh() {
  getStatus().then(() => emit('refresh')).catch(() => {});
}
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
.check-line, .val-row { display: flex; align-items: center; gap: 4px; }
.justify-between { justify-content: space-between; }
.sub-title { font-weight: 700; }
button.sub-title {
  border: 1px solid #888;
  background: #e7e7e2;
  font-size: 10px;
  padding: 2px 6px;
  cursor: pointer;
  box-shadow: 1px 1px 2px rgba(0,0,0,0.2);
  border-radius: 2px;
}
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.action-btn:active { box-shadow: inset 1px 1px 2px rgba(0,0,0,0.2); }
.action-btn:disabled { opacity: 0.6; cursor: default; }
.status-light { width: 24px; height: 14px; border-radius: 2px; border: 1px solid #888; box-shadow: inset 1px 1px 3px rgba(0,0,0,0.4); }
.light-red { background-color: #f44336; }
.light-green { background-color: #4caf50; }
.button-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px; }
.subsection { border-top: 1px solid #c1c1bb; margin-top: 6px; padding-top: 4px; }
.small-input { width: 30px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.checkbox { width: 13px; height: 13px; accent-color: #1686d9; margin: 0; }
.mt-1 { margin-top: 4px; }
.mt-2 { margin-top: 8px; }
.mt-4 { margin-top: 16px; }
.mb-2 { margin-bottom: 8px; }
</style>