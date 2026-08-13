<template>
  <section class="panel">
    <button class="panel-title">LOS</button>

    <div class="los-layout">
      <div class="los-graphics">
        <div style="display:flex;">
          <div class="touchpad" @mousedown="startPadDrag" @touchstart.prevent="startPadDrag" ref="padRef">
            <span class="touch-point" :style="{ left: `${touch.x}%`, top: `${touch.y}%` }"></span>
          </div>
          <div class="vertical-slider" @mousedown="startTiltDrag" @touchstart.prevent="startTiltDrag" ref="vbar">
            <span class="v-thumb" :style="{ top: `${tiltPct}%` }"></span>
          </div>
        </div>
        <div class="horizontal-slider" @mousedown="startPanDrag" @touchstart.prevent="startPanDrag" ref="hbar">
          <span class="h-thumb" :style="{ left: `${panPct}%` }"></span>
        </div>
        <div class="val-row mt-1" style="justify-content:space-between">
          <div class="val-row">
            <input :value="rateStep" class="small-input" />
            <div class="spinner" @click="rateStep = rateStep === '0.5' ? '0.5' : '0.5'">↕</div>
          </div>
        </div>
        <div class="mt-1" style="display:flex; flex-direction:column; gap:2px">
          <label class="check-line">
            <input type="checkbox" v-model="controls.systemOn" class="checkbox" />
            <span>System On</span>
          </label>
          <div class="val-row" style="padding-left:4px">
            <span class="busy-text">Busy</span>
            <input v-model="controls.modeValue" style="width:40px; margin-left:15px" />
          </div>
        </div>
      </div>

      <div class="los-values">
        <div class="val-row mb-1">
          <span style="width:15px">Az</span>
          <input v-model="controls.a2" class="mid-input" />
          <input value="0.016100" class="long-input" />
          <span>[ ° ]</span>
        </div>
        <div class="val-row mb-1">
          <span style="width:15px">El</span>
          <input v-model="controls.b" class="mid-input" />
          <input value="-0.016787" class="long-input" />
          <span>[ ° ]</span>
        </div>
        <div class="button-row" style="margin-bottom:4px; padding-left:18px;">
          <button class="action-btn" @click="setLos">Set</button>
          <button class="action-btn" @click="resetLos">Reset</button>
        </div>
        <div class="check-line mt-2">
          <label class="check-line">
            <input type="checkbox" v-model="controls.unlock" class="checkbox" />
            <span>Unlock Slider</span>
          </label>
        </div>
        <div class="check-line" style="justify-content:flex-end">
          <label class="check-line">
            <input type="checkbox" v-model="controls.stop" class="checkbox" />
            <span>Stop</span>
          </label>
        </div>
        <div class="val-row mb-1 mt-1 justify-between">
          <span>Az Rate</span> <input v-model="controls.azRate" class="long-input" />
        </div>
        <div class="val-row mb-1 justify-between">
          <span>El Rate</span> <input v-model="controls.elRate" class="long-input" />
        </div>
        <div class="val-row mb-1 justify-between">
          <span>Az Err</span> <input v-model="controls.azEr" class="mid-input" />
        </div>
        <div class="val-row mb-1 justify-between">
          <span>El Err</span> <input v-model="controls.elEr" class="mid-input" />
        </div>
        <div style="margin-top:-60px; margin-left:-70px; position:absolute">
          <label class="check-line">
            <input type="checkbox" class="checkbox" />
            <span>Safety</span>
          </label>
        </div>
      </div>
    </div>

    <div class="subsection flex-row" style="position:relative">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Mode</button>

      <div class="half-col border-right pt-2">
        <div class="tabs-small" style="margin-top:2px">
          <button class="active">Modes</button>
          <button>Track</button>
          <button>Rate</button>
        </div>
        <div class="radios-tall">
          <label class="radio-line" v-for="m in modes" :key="m">
            <input type="radio" name="mode" :value="m" v-model="controls.mode" class="radio" />
            <span>{{ m }}</span>
          </label>
        </div>
      </div>

      <div class="half-col padding-left pt-2">
        <div class="radios-tall mt-top-align">
          <label class="radio-line" v-for="m in modes2" :key="m">
            <input type="radio" name="mode2" :value="m" v-model="controls.mode2" class="radio" />
            <span>{{ m }}</span>
          </label>
        </div>

        <div class="subsection mt-2 border-top pt-2" style="position:relative">
          <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">LRF Control</button>
          <div class="check-line mt-1">
            <label class="check-line">
              <input type="checkbox" v-model="lrf.arm" class="checkbox" />
              <span>ARM</span>
            </label>
            <div class="min-max">
              <label>Min:<input v-model="lrf.min" class="mid-input" /></label>
              <label>Max:<input v-model="lrf.max" class="mid-input" /></label>
            </div>
          </div>
          <button class="action-btn mt-1" style="color:red; font-weight:bold; width:60px">Fire</button>

          <div class="mt-2">
            <label class="check-line">
              <input type="checkbox" v-model="lrf.continuous" class="checkbox" />
              <span>Continues Fire</span>
            </label>
            <div class="val-row mt-1 mb-1">
              <span>LRF Rate:</span>
              <select class="select" style="width:50px"><option>1</option><option>2</option></select>
            </div>
            <label class="check-line">
              <input type="checkbox" v-model="lrf.secondTarget" class="checkbox" />
              <span>Second Target</span>
            </label>
          </div>

          <div class="target-readout mt-2">
            <div class="val-row"><input value="0" class="mid-input" /> <span>[m]</span></div>
            <div class="val-row mt-1"><input value="N/A" class="mid-input" /> <span>[sec]</span></div>
          </div>

          <div class="radios-vert mt-1">
            <label class="check-line">
              <input type="checkbox" class="checkbox" disabled />
              <span style="opacity:0.6">Fired</span>
            </label>
            <label class="check-line">
              <input type="checkbox" class="checkbox" disabled />
              <span style="opacity:0.6">No Echo</span>
            </label>
            <label class="check-line">
              <input type="checkbox" class="checkbox" disabled />
              <span style="opacity:0.6">Multi targ.</span>
            </label>
          </div>

          <div class="pointer-section mt-2">
            <button class="sub-title">Pointer</button>
            <div style="display:flex; gap:8px; margin-top:2px">
              <label class="radio-line">
                <input type="radio" name="pointer" value="off" v-model="pointer" class="radio" />
                <span>Off</span>
              </label>
              <label class="radio-line">
                <input type="radio" name="pointer" value="arm" v-model="pointer" class="radio" />
                <span>Arm</span>
              </label>
              <button class="action-btn" style="color:#aaa">Fire</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';
import { setPan, setTilt } from '../api';

interface Controls {
  a2: string;
  b: string;
  azRate: string;
  elRate: string;
  azEr: string;
  elEr: string;
  unlock: boolean;
  systemOn: boolean;
  stop: boolean;
  modeValue: string;
  mode: string;
  mode2: string;
}

interface LrfState {
  arm: boolean;
  min: string;
  max: string;
  continuous: boolean;
  secondTarget: boolean;
}

const controls = ref<Controls>({
  a2: '0', b: '0', azRate: '-0.002119', elRate: '-0.011287',
  azEr: '0', elEr: '0', unlock: false, systemOn: true, stop: false,
  modeValue: '18', mode: 'Rate', mode2: 'Zero',
});
const modes = ['StandBy', 'Rate', 'Position', 'BIT', 'Rate Position', 'Stow', 'Short Drift Calb.', 'Long Drift Calb.', 'Man. Drift Cal.', 'Az-Pos, El-Rate', 'Az-Rate, El-Pos'];
const modes2 = ['Zero', 'FWD', 'Track', 'GRR', 'Scan', 'Cage 0', 'Cage 1', 'Cage 2', 'Bors. Calib'];
const lrf = ref<LrfState>({ arm: false, min: '75', max: '20000', continuous: false, secondTarget: false });
const pointer = ref('off');
const rateStep = ref('0.5');

const touch = ref({ x: 50, y: 50 });
const panPct = ref(50);
const tiltPct = ref(50);
const hbar = ref<HTMLElement | null>(null);
const vbar = ref<HTMLElement | null>(null);
const padRef = ref<HTMLElement | null>(null);

const drag = ref(''); // '' | 'pan' | 'tilt' | 'pad'

let dragListeners: { move: (e: MouseEvent | TouchEvent) => void; up: () => void } | null = null;

function clampPct(v: number): number {
  return Math.max(0, Math.min(100, v));
}

function setRates(panPctVal: number, tiltPctVal: number) {
  const pan = Math.round((panPctVal - 50) * 2);   // -100..100
  const tilt = Math.round((50 - tiltPctVal) * 2); // up (+) when biased toward 0
  setPan(pan).catch(() => {});
  setTilt(tilt).catch(() => {});
}

function centerAll() {
  panPct.value = 50;
  tiltPct.value = 50;
  touch.value = { x: 50, y: 50 };
  setRates(50, 50);
}

function clientPos(event: MouseEvent | TouchEvent) {
  return 'touches' in event && event.touches.length ? event.touches[0] : (event as MouseEvent);
}

function padPos(event: MouseEvent | TouchEvent) {
  const el = padRef.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const client = clientPos(event);
  const x = clampPct(((client.clientX - r.left) / r.width) * 100);
  const y = clampPct(((client.clientY - r.top) / r.height) * 100);
  touch.value = { x, y };
  panPct.value = x;
  tiltPct.value = y;
  setRates(x, y);
}

function sliderPos(type: 'pan' | 'tilt', event: MouseEvent | TouchEvent) {
  const el = type === 'pan' ? hbar.value : vbar.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const client = clientPos(event);
  if (type === 'pan') {
    const x = clampPct(((client.clientX - r.left) / r.width) * 100);
    panPct.value = x;
    touch.value = { x, y: touch.value.y };
    setRates(x, touch.value.y);
  } else {
    const y = clampPct(((client.clientY - r.top) / r.height) * 100);
    tiltPct.value = y;
    touch.value = { x: touch.value.x, y };
    setRates(touch.value.x, y);
  }
}

function startPanDrag(event: MouseEvent | TouchEvent) {
  drag.value = 'pan';
  sliderPos('pan', event);
  attachDrag();
}

function startTiltDrag(event: MouseEvent | TouchEvent) {
  drag.value = 'tilt';
  sliderPos('tilt', event);
  attachDrag();
}

function startPadDrag(event: MouseEvent | TouchEvent) {
  drag.value = 'pad';
  padPos(event);
  attachDrag();
}

function attachDrag() {
  if (dragListeners) return;
  const move = (e: MouseEvent | TouchEvent) => {
    if (drag.value === 'pan') sliderPos('pan', e);
    else if (drag.value === 'tilt') sliderPos('tilt', e);
    else if (drag.value === 'pad') padPos(e);
  };
  const up = () => {
    detachDrag();
    centerAll();
  };
  dragListeners = { move, up };
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', up);
  window.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', up);
}

function detachDrag() {
  if (!dragListeners) return;
  window.removeEventListener('mousemove', dragListeners.move);
  window.removeEventListener('mouseup', dragListeners.up);
  window.removeEventListener('touchmove', dragListeners.move);
  window.removeEventListener('touchend', dragListeners.up);
  dragListeners = null;
  drag.value = '';
}

function setLos() {
  console.log('LOS set', { ...controls.value });
}

function resetLos() {
  controls.value.a2 = '0';
  controls.value.b = '0';
  controls.value.azRate = '-0.002119';
  controls.value.elRate = '-0.011287';
  controls.value.azEr = '0';
  controls.value.elEr = '0';
  centerAll();
}

onBeforeUnmount(() => {
  detachDrag();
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
.panel-title, .sub-title { font-weight: 700; }
button.sub-title, button.panel-title {
  border: 1px solid #888;
  background: #e7e7e2;
  font-size: 10px;
  padding: 2px 6px;
  cursor: pointer;
  box-shadow: 1px 1px 2px rgba(0,0,0,0.2);
  border-radius: 2px;
}
.los-layout { display: grid; grid-template-columns: 135px 1fr; gap: 4px; }
.touchpad { position: relative; width: 100px; height: 100px; border: 1px solid #999; background: #f0f0eb; cursor: crosshair; }
.touch-point { position: absolute; width: 8px; height: 8px; border: 1px solid #555; border-radius: 50%; transform: translate(-50%,-50%); background: #fff; }
.vertical-slider { height: 100px; width: 12px; margin-left: 6px; border-left: 2px solid #ccc; position: relative; cursor: pointer; }
.v-thumb { display: block; width: 12px; height: 6px; background: #1686d9; position: absolute; left: -5px; transform: translateY(-50%); }
.horizontal-slider { width: 100px; height: 12px; margin-top: 6px; border-top: 2px solid #ccc; position: relative; cursor: pointer; }
.h-thumb { display: block; height: 12px; width: 6px; background: #1686d9; position: absolute; top: -5px; transform: translateX(-50%); }
.spinner { border: 1px solid #999; background: #eee; font-size: 9px; display: inline-flex; align-items: center; justify-content: center; padding: 0 2px; cursor: pointer; height: 20px; }
.los-values { padding-left: 2px; position: relative; }
.small-input { width: 30px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.mid-input { width: 45px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.long-input { width: 65px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.select { height: 20px; border: 1px solid #999; background: #fff; font-size: 11px; }
.button-row, .status-row, .check-line, .val-row { display: flex; align-items: center; gap: 4px; }
.justify-between { justify-content: space-between; }
.subsection { border-top: 1px solid #c1c1bb; margin-top: 6px; padding-top: 4px; }
.flex-row { display: flex; margin-left: -4px; margin-right: -4px; padding-left: 4px; padding-right: 4px; }
.half-col { width: 50%; }
.border-right { border-right: 1px solid #c1c1bb; padding-right: 4px; }
.padding-left { padding-left: 4px; }
.border-top { border-top: 1px solid #c1c1bb; padding-top: 4px; }
.mt-top-align { margin-top: 22px; }
.radios-tall .radio-line { display: flex; align-items: center; gap: 2px; min-height: 15px; font-size: 10px; }
.min-max { display: flex; flex-direction: column; gap: 2px; }
.min-max label { display: flex; gap: 2px; align-items: center; }
.pointer-section { background: #eee; padding: 4px; border: 1px solid #ccc; }
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.action-btn:active { box-shadow: inset 1px 1px 2px rgba(0,0,0,0.2); }
.tabs-small { display: flex; margin: -4px -4px 6px; border-bottom: 1px solid #aaa; }
.tabs-small button { border: 0; border-right: 1px solid #aaa; background: #ddd; padding: 2px 6px; cursor: pointer; font-weight: 700; font-size: 10px; }
.tabs-small button.active { background: #f5f5f0; }
.radios-vert { display: flex; flex-direction: column; gap: 1px; }
.checkbox, .radio { width: 13px; height: 13px; accent-color: #1686d9; margin: 0; }
.busy-text { color: #999; font-style: italic; font-size: 10px; }
.mt-1 { margin-top: 4px; }
.mt-2 { margin-top: 8px; }
.mt-4 { margin-top: 16px; }
.mb-1 { margin-bottom: 4px; }
.mb-2 { margin-bottom: 8px; }
.pt-2 { padding-top: 8px; }
</style>