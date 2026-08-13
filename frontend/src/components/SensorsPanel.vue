<template>
  <section class="panel">
    <div class="tabs-small">
      <button :class="{ active: sensorTab === 'Sensors' }" @click="sensorTab = 'Sensors'">Sensors</button>
      <button :class="{ active: sensorTab === 'General' }" @click="sensorTab = 'General'">General</button>
    </div>

    <div class="subsection first-sub" style="position:relative; margin-top:8px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Video Source</button>
      <div class="pt-2">
        <div class="inline-radios">
          <label class="radio-line">
            <input type="radio" name="vsource" value="day" v-model="video.source" @change="setMainCamera" class="radio" />
            <span>Day</span>
          </label>
          <label class="radio-line">
            <input type="radio" name="vsource" value="ir" v-model="video.source" @change="setMainCamera" class="radio" />
            <span>IR</span>
          </label>
        </div>
        <div class="check-line mt-1">
          <label class="check-line"><input type="checkbox" v-model="video.polarity" class="checkbox" /><span>Polarity</span></label>
          <label class="check-line"><input type="checkbox" v-model="video.icr" class="checkbox" /><span>ICR</span></label>
        </div>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Zoom Control</button>
      <div class="pt-2">
        <div style="display:flex; gap:8px;">
          <div style="display:flex; flex-direction:column; gap:4px;">
            <button class="action-btn" @mousedown="zoomHold(1)" @mouseup="zoomStop" @mouseleave="zoomStop" style="width:65px">Zoom In</button>
            <button class="action-btn" @mousedown="zoomHold(-1)" @mouseup="zoomStop" @mouseleave="zoomStop" style="width:65px">Zoom Out</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <div class="val-row">
              <span style="width:25px">Day</span>
              <input v-model="video.dayZoom" class="mid-input" />
              <span>[ ° ]</span>
            </div>
            <div class="val-row">
              <span style="width:25px">TI</span>
              <input v-model="video.elZoom" class="mid-input" />
              <span>[ ° ]</span>
            </div>
          </div>
        </div>

        <div style="display:flex; gap:8px; margin-top:4px; margin-left: 73px;">
          <div class="val-row" style="align-items:flex-start;">
            <input value="20" class="small-input" style="width:30px" />
            <button class="action-btn" style="width:20px; padding:0">></button>
          </div>
          <div style="display:flex; flex-direction:column; gap:0px; margin-top:-4px;">
            <label class="check-line"><input type="checkbox" v-model="video.eZoom" class="checkbox" /><span>E.Zoom En</span></label>
            <label class="check-line"><input type="checkbox" v-model="video.discrete" class="checkbox" /><span>Discrete</span></label>
          </div>
        </div>

        <div class="val-row mt-1" style="margin-left:2px">
          <span>Sync</span>
          <select v-model="video.sync" class="select" style="width:110px">
            <option>No Adjustment</option><option>Day</option><option>IR</option>
          </select>
          <button class="action-btn" style="min-width:35px">Off</button>
        </div>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Focus Control</button>
      <div class="pt-2">
        <div class="button-grid-3 mb-1">
          <button class="action-btn" @click="focus = 'far'">Far</button>
          <button class="action-btn" @click="focus = 'auto'">Auto</button>
          <label class="check-line" style="margin-top:-6px"><input type="checkbox" v-model="video.afAfterZoom" class="checkbox" /><span>AF After Zoom</span></label>
        </div>
        <div class="button-grid-3 mb-1 mt-1">
          <button class="action-btn" @click="focus = 'near'">Near</button>
          <input value="0" class="mid-input" style="width:100%" />
          <button class="action-btn">></button>
        </div>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Options</button>
      <div class="pt-2 checks-vertical">
        <label class="check-line"><input type="checkbox" v-model="options.dtv" class="checkbox" /><span>DTV Off</span></label>
        <label class="check-line"><input type="checkbox" v-model="options.irOff" class="checkbox" /><span>IR off</span></label>
        <label class="check-line"><input type="checkbox" v-model="options.cooler" class="checkbox" @change="setCoolerState" /><span>Cooler Off</span></label>
        <label class="check-line"><input type="checkbox" v-model="options.pip" class="checkbox" /><span>PIP</span></label>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Graphics</button>
      <div class="pt-2 checks-vertical">
        <label class="check-line"><input type="checkbox" v-model="graphics.graphics" class="checkbox" /><span>Graphics</span></label>
        <label class="check-line"><input type="checkbox" v-model="graphics.text" class="checkbox" /><span>Text</span></label>
        <label class="check-line"><input type="checkbox" v-model="graphics.cross" class="checkbox" /><span>Cross</span></label>
        <label class="check-line"><input type="checkbox" v-model="graphics.bars" class="checkbox" /><span>Bars</span></label>
        <label class="check-line"><input type="checkbox" v-model="graphics.hsp" class="checkbox" /><span>HSP Cross</span></label>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { setZoom, setCooler, setCamera, type Status } from '../api';

const sensorTab = ref('Sensors');
const focus = ref('auto');
const video = ref({
  source: 'day', polarity: false, icr: false, dayZoom: '57.519',
  elZoom: '26.122', eZoom: false, discrete: false, sync: 'No Adjustment',
  afAfterZoom: true,
});
const options = ref({ dtv: false, irOff: false, cooler: false, pip: false });
const graphics = ref({ graphics: true, text: true, cross: true, bars: true, hsp: false });

let zoomTimer: number | null = null;

function zoomType(): 'day' | 'ir' {
  return video.value.source === 'ir' ? 'ir' : 'day';
}

function zoomHold(dir: number) {
  const type = zoomType();
  setZoom(dir, type, 'relative').catch(() => {});
  zoomTimer = window.setInterval(() => {
    setZoom(dir, type, 'relative').catch(() => {});
  }, 50);
}

function zoomStop() {
  if (!zoomTimer) return;
  window.clearInterval(zoomTimer);
  zoomTimer = null;
  setZoom(0, zoomType(), 'relative').catch(() => {});
}

function setCoolerState() {
  setCooler(options.value.cooler).catch(() => {});
}

function setMainCamera() {
  setCamera({ main: video.value.source === 'ir' }).catch(() => {});
}

const props = defineProps<{ status: Status }>();
defineOptions({ name: 'SensorsPanel' });

watch(
  () => props.status.coolerOff,
  (v) => {
    if (typeof v === 'boolean') options.value.cooler = v;
  }
);

watch(
  () => props.status.camera,
  (cam) => {
    if (cam && typeof cam.main === 'boolean') {
      video.value.source = cam.main ? 'ir' : 'day';
    }
  }
);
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
.tabs-small { display: flex; margin: -4px -4px 6px; border-bottom: 1px solid #aaa; }
.tabs-small button { border: 0; border-right: 1px solid #aaa; background: #ddd; padding: 2px 6px; cursor: pointer; font-weight: 700; font-size: 10px; }
.tabs-small button.active { background: #f5f5f0; }
.subsection { border-top: 1px solid #c1c1bb; margin-top: 6px; padding-top: 4px; }
.first-sub { margin-top: 0; border-top: 0; padding-top: 0; }
.inline-radios { display: flex; gap: 12px; }
.radio-line, .check-line { display: flex; align-items: center; gap: 3px; font-size: 10px; }
.check-line { display: flex; align-items: center; gap: 3px; }
.checks-vertical { display: flex; flex-direction: column; gap: 1px; }
.checkbox, .radio { width: 13px; height: 13px; accent-color: #1686d9; margin: 0; }
.mid-input { width: 45px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.small-input { width: 30px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.select { height: 20px; border: 1px solid #999; background: #fff; font-size: 11px; }
.val-row { display: flex; align-items: center; gap: 4px; }
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.action-btn:active { box-shadow: inset 1px 1px 2px rgba(0,0,0,0.2); }
.button-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px; }
.mt-1 { margin-top: 4px; }
.mb-1 { margin-bottom: 4px; }
.pt-2 { padding-top: 8px; }
</style>