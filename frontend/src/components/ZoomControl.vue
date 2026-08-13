<template>
  <div class="zoom-control">
    <button class="zoom-btn" @mousedown="start(-1)" @mouseup="stop" @mouseleave="stop"
            @touchstart.prevent="start(-1)" @touchend="stop">-</button>
    <div class="zoom-label">ZOOM</div>
    <button class="zoom-btn" @mousedown="start(1)" @mouseup="stop" @mouseleave="stop"
            @touchstart.prevent="start(1)" @touchend="stop">+</button>
  </div>
</template>

<script setup lang="ts">
import { setZoom } from '../api';

defineOptions({ name: 'ZoomControl' });

const ZOOM_INTERVAL_MS = 10;
let interval: number | null = null;

function start(dir: number) {
  if (interval) return;
  setZoom(dir, 'day', 'relative').catch(() => {});
  interval = window.setInterval(() => {
    setZoom(dir, 'day', 'relative').catch(() => {});
  }, ZOOM_INTERVAL_MS);
}

function stop() {
  if (!interval) return;
  window.clearInterval(interval);
  interval = null;
  setZoom(0, 'day', 'relative').catch(() => {});
}
</script>

<style scoped>
.zoom-control {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.zoom-btn {
  width: 40px;
  height: 24px;
  border: 1px solid #6a7274;
  background: #d6ddd4;
  font-size: 13px;
  font-weight: bold;
  cursor: pointer;
  border-radius: 2px;
  color: #1c1f1c;
}

.zoom-btn:active {
  background: #8fc99b;
}

.zoom-label {
  font-size: 10px;
  font-weight: bold;
  color: #333;
  letter-spacing: 1px;
  min-width: 34px;
  text-align: center;
}
</style>
