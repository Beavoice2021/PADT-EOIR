<template>
  <div class="app-shell">
    <div class="commander-window">
      <CommanderHeader />

      <div class="mode-tabs">
        <button
          v-for="tab in ['Video', 'Protocols', 'Tests', 'Edit']"
          :key="tab"
          class="mode-tab"
          :class="{ active: activeTab === tab }"
          @click="activeTab = tab"
        >{{ tab }}</button>
      </div>

      <section class="toolbar-row">
        <div class="tabs-small" style="margin: 0; padding-top: 3px;">
          <button class="active">Sight</button>
        </div>
        <div class="toolbar-spacer"></div>
        <button class="action-btn" @click="refresh">Refresh</button>
        <button class="action-btn" @click="resetAll">Reset</button>
      </section>

      <div class="main-grid">
        <LosPanel />
        <SensorsPanel :status="status" />
        <EffectPanel :status="status" />
        <AgcPanel />
        <StatusPanel :status="status" />
        <ConnectionPanel :status="status" @refresh="refresh" />
      </div>

      <ByteMonitor :status="status" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import CommanderHeader from './components/CommanderHeader.vue';
import LosPanel from './components/LosPanel.vue';
import SensorsPanel from './components/SensorsPanel.vue';
import EffectPanel from './components/EffectPanel.vue';
import AgcPanel from './components/AgcPanel.vue';
import StatusPanel from './components/StatusPanel.vue';
import ConnectionPanel from './components/ConnectionPanel.vue';
import ByteMonitor from './components/ByteMonitor.vue';
import { getStatus, type Status } from './api';
import { onStatus, offStatus, disconnectSocket } from './socket';

const activeTab = ref('Video');

const status = ref<Status>({
  tcpConnected: false,
  receivedFrames: 0,
  tcpError: null,
  udpPort: 5004,
  targetIp: '',
  targetPort: 0,
  coolerOff: false,
  lastTxHex: '',
  lastRxHex: '',
  camera: { main: false, secondary: false, pip: true },
  telemetry: {
    worktimeMin: null,
    tempPayloadC: null,
    tempFixC: null,
    humidity: null,
    pressure: null,
    sn: null,
  },
});

let pollTimer: number | null = null;
let statusListener: ((s: Status) => void) | null = null;

async function refresh() {
  try {
    status.value = await getStatus();
  } catch (err) {
    // keep last known state on transient failures
  }
}

function resetAll() {
  console.log('Reset requested');
}

onMounted(() => {
  refresh();
  pollTimer = window.setInterval(refresh, 3000);

  // Realtime status via Socket.io (falls back to the poll above)
  statusListener = (next) => {
    status.value = next;
  };
  onStatus(statusListener);
});

onBeforeUnmount(() => {
  if (pollTimer) window.clearInterval(pollTimer);
  if (statusListener) offStatus(statusListener);
  disconnectSocket();
});
</script>

<style scoped>
* { box-sizing: border-box; }
.app-shell { min-height: 100vh; background: #d7d8d2; color: #111; font: 11px Arial, Helvetica, sans-serif; }
.commander-window { width: 100%; min-width: 1400px; padding: 2px 4px; }
.mode-tabs { display: flex; height: 24px; align-items: end; background: #f3f3ef; }
.mode-tab { border: 1px solid #aaa; border-bottom: 0; background: #ddd; padding: 4px 12px; font-weight: 700; cursor: pointer; font-size: 11px; }
.mode-tab.active { background: #f8f8f4; }
.toolbar-row { display: flex; align-items: center; gap: 7px; border: 1px solid #aaa; padding: 2px 8px; background: #f8f8f4; border-bottom: 0; }
.toolbar-spacer { flex: 1; }
.tabs-small { display: flex; border-bottom: 1px solid #aaa; }
.tabs-small button { border: 0; border-right: 1px solid #aaa; background: #ddd; padding: 2px 6px; cursor: pointer; font-weight: 700; font-size: 10px; }
.tabs-small button.active { background: #f5f5f0; }
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.main-grid { display: grid; grid-template-columns: 310px 185px 175px 150px 155px 235px; border-left: 1px solid #999; }
@media (max-width: 1400px) {
  .main-grid { grid-template-columns: 310px 175px 165px 145px 150px 220px; }
}
</style>