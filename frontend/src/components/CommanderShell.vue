<template>
  <div class="frame">
    <div class="commander">
      <header class="cmdr-header">
        <div class="hdr-left">
          <span class="hdr-brand">WSP</span>
          <span class="hdr-title">Commander</span>
          <nav class="hdr-tabs">
            <span class="tab active">Video</span>
            <span class="tab">Control</span>
            <span class="tab">System</span>
          </nav>
        </div>
        <div class="hdr-right">
          <div class="hdr-controp">
            <span class="controp-name">CONTROP</span>
            <span class="controp-tag">Turning Vision Reality</span>
          </div>
          <div class="hdr-conn" :class="status.tcpConnected ? 'ok' : 'err'">
            {{ status.tcpConnected ? '● CONNECTED' : '● DISCONNECTED' }}
          </div>
        </div>
      </header>

      <div class="cmdr-body">
        <aside class="cmdr-left">
          <slot name="left"></slot>
        </aside>

        <main class="cmdr-main">
          <slot name="main"></slot>
        </main>

        <aside class="cmdr-right">
          <slot name="right"></slot>
        </aside>
      </div>

      <slot name="bottom"></slot>

      <footer class="cmdr-footer">
        <span>EOIR SIGHT25HD</span>
        <span v-if="status.tcpConnected" class="conn">● TCP {{ status.targetIp }}:{{ status.targetPort }}</span>
        <span v-else class="disc">● DISCONNECTED</span>
        <span v-if="status.tcpError" class="err-text">{{ status.tcpError }}</span>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Status } from '../api';

defineProps<{ status: Status }>();
defineOptions({ name: 'CommanderShell' });
</script>

<style scoped>
.frame {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #7f827f;
  padding: 0;
}

.commander {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #e9eee5;
  color: #202020;
  font-family: 'Segoe UI', Tahoma, sans-serif;
  font-size: 12px;
  overflow: hidden;
  border-left: 6px solid #808080;
  border-right: 6px solid #808080;
  box-sizing: border-box;
}

.cmdr-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;
  padding: 0 10px;
  flex: 0 0 auto;
  border-bottom: 1px solid #a6ada4;
}

.hdr-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hdr-brand {
  font-weight: bold;
  font-size: 14px;
  color: #1679d4;
  letter-spacing: 1px;
}

.hdr-title {
  font-size: 12px;
  color: #333;
}

.hdr-tabs {
  display: flex;
  gap: 2px;
  margin-left: 16px;
  border-left: 1px solid #b8c1b9;
  padding-left: 8px;
}

.tab {
  padding: 2px 10px;
  font-size: 11px;
  color: #444;
  border: 1px solid #a6ada4;
  border-bottom: none;
  background: #dfe5dc;
  cursor: default;
}

.tab.active {
  background: #f6f9f1;
  color: #0d0d0d;
  font-weight: bold;
  border-bottom: 2px solid #f6f9f1;
  margin-bottom: -1px;
}

.hdr-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.hdr-controp {
  text-align: right;
  line-height: 1.1;
}

.controp-name {
  font-weight: bold;
  font-size: 12px;
  color: #243;
  color: #2b3a33;
  letter-spacing: 1px;
}

.controp-tag {
  display: block;
  font-size: 9px;
  color: #6b7679;
}

.hdr-conn {
  font-size: 11px;
  font-weight: bold;
  padding: 2px 8px;
  border: 1px solid #a6ada4;
  background: #f6f9f1;
}

.ok { color: #2a7d3a; }
.err { color: #c03a2b; }

.cmdr-body {
  display: grid;
  grid-template-columns: 324px 1fr 360px;
  flex: 1 1 auto;
  min-height: 0;
}

.cmdr-left,
.cmdr-right {
  overflow-y: auto;
  overflow-x: hidden;
  padding: 6px;
  background: #e9eee5;
}

.cmdr-left { border-right: 1px solid #a6ada4; }
.cmdr-right { border-left: 1px solid #a6ada4; }

.cmdr-main {
  background: #e2e8e0;
  padding: 6px;
  overflow: auto;
}

.cmdr-footer {
  flex: 0 0 auto;
  height: 24px;
  background: #283d42;
  color: #cfe0da;
  padding: 0 8px;
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 10px;
}

.cmdr-footer .conn { color: #7fd08a; }
.cmdr-footer .disc { color: #e08a7d; }
.cmdr-footer .err-text { color: #e0a58a; }
</style>
