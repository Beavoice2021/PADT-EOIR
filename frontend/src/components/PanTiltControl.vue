<template>
  <div class="pt-control">
    <div class="pt-stage">
      <div class="pt-tilt">
        <span class="lbl tilt-label">Tilt</span>
        <input
          type="range"
          class="slider vertical"
          min="-100"
          max="100"
          step="1"
          v-model.number="tilt"
          @input="sendTilt"
        />
      </div>
      <div class="pt-corner">
        <button class="center-btn" @click="center" :disabled="pan === 0 && tilt === 0">CENTER</button>
        <span class="rate mono" :class="active ? 'moving' : 'idle'">{{ rateDisplay }}</span>
      </div>
    </div>
    <div class="pt-pan">
      <span class="lbl">Pan</span>
      <input
        type="range"
        class="slider horizontal"
        min="-100"
        max="100"
        step="1"
        v-model.number="pan"
        @input="sendPan"
      />
      <span class="val mono" :class="pan !== 0 ? 'moving' : 'idle'">{{ panSign }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue';
import { setPan, setTilt } from '../api';

defineOptions({ name: 'PanTiltControl' });

const pan = ref(0);
const tilt = ref(0);

let debounce: number | null = null;

function schedule(fn: () => void) {
  if (debounce) window.clearTimeout(debounce);
  debounce = window.setTimeout(() => fn(), 60);
}

function sendPan() {
  schedule(() => setPan(pan.value));
}

function sendTilt() {
  schedule(() => setTilt(tilt.value));
}

function center() {
  pan.value = 0;
  tilt.value = 0;
  setPan(0).catch(() => {});
  setTilt(0).catch(() => {});
}

onBeforeUnmount(() => {
  if (debounce) window.clearTimeout(debounce);
});

const active = computed(() => pan.value !== 0 || tilt.value !== 0);

const panSign = computed(() => `${pan.value >= 0 ? '+' : ''}${pan.value}`);
const tiltSign = computed(() => `${tilt.value >= 0 ? '+' : ''}${tilt.value}`);
const rateDisplay = computed(() => `${panSign.value} / ${tiltSign.value} %`);
</script>

<style scoped>
.pt-control {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.pt-stage {
  display: flex;
  align-items: stretch;
  height: 150px;
  border: 1px solid #a6ada4;
  background: #f8faf4;
  padding: 8px;
  box-sizing: border-box;
  gap: 8px;
}

.pt-tilt {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-left: auto;
}

.tilt-label {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
}

.slider {
  accent-color: #1679d4;
  cursor: pointer;
}

.slider.vertical {
  writing-mode: vertical-lr;
  direction: rtl;
  height: 118px;
  width: 20px;
}

.slider.horizontal {
  height: 20px;
  flex: 1 1 auto;
  width: auto;
}

.lbl {
  font-size: 10px;
  color: #555;
  font-weight: bold;
}

.pt-corner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  margin-left: auto;
}

.center-btn {
  font-size: 10px;
  font-weight: bold;
  padding: 2px 10px;
  border: 1px solid #6a7274;
  background: #d6ddd4;
  border-radius: 2px;
  cursor: pointer;
}

.center-btn:active { background: #8fc99b; }
.center-btn:disabled { opacity: 0.5; cursor: default; }

.pt-pan {
  display: flex;
  align-items: center;
  gap: 8px;
}

.val {
  flex: 0 0 44px;
  text-align: right;
  font-size: 11px;
  font-weight: bold;
}

.mono { font-family: 'Consolas', monospace; }

.moving { color: #1a5c2b; }
.idle { color: #777; }

.rate {
  font-size: 11px;
  font-weight: bold;
}
</style>
