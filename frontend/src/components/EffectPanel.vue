<template>
  <section class="panel">
    <div class="subsection first-sub" style="position:relative; margin-top:8px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Effect</button>
      <div class="pt-2">
        <div class="val-row mb-1">
          <span style="width:60px">Sharpness:</span>
          <select class="select" style="width:50px"><option>1</option><option selected>2</option><option>3</option></select>
        </div>
        <div class="val-row mb-1">
          <span style="width:60px">Roi:</span>
          <input class="small-input" />
          <input value="3" class="small-input" />
        </div>
        <div class="check-line mt-2">
          <label class="check-line"><input type="checkbox" class="checkbox" /><span>Defog</span></label>
          <span>Avg:</span>
          <input value="0" class="small-input" />
        </div>
        <button class="sub-title mt-2">Enhancement</button>
        <label class="check-line"><input type="checkbox" class="checkbox" /><span>Day</span></label>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Nuc</button>
      <div class="pt-2">
        <label class="check-line"><input type="checkbox" class="checkbox" /><span>Auto</span></label>
        <div class="val-row mt-1 mb-1">
          <span>Table:</span>
          <input value="0" class="small-input" />
          <div class="spinner">↕</div>
          <span class="ml-1">1</span>
        </div>
        <div class="val-row mt-2">
          <span>Calib:</span>
          <label class="check-line"><input type="checkbox" class="checkbox" /><span>On</span></label>
        </div>
        <div class="val-row mt-2"><span>Mode:</span> <span class="ml-1">Off</span></div>
        <div class="val-row mt-1"><span>Status:</span> <span class="ml-1">No Mode</span></div>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Video Switch</button>
      <div class="pt-2">
        <div>Secondary Camera:</div>
        <div class="inline-radios">
          <label class="radio-line"><input type="radio" name="swcam" value="day" v-model="videoSwitch.camera" @change="setSecondaryCamera" class="radio" /><span>Day</span></label>
          <label class="radio-line"><input type="radio" name="swcam" value="ir" v-model="videoSwitch.camera" @change="setSecondaryCamera" class="radio" /><span>IR</span></label>
        </div>
        <button class="action-btn mt-1 mb-2 ml-1">Day</button>
        <div class="val-row mt-2">
          <span>PIP:</span>
          <select v-model="videoSwitch.pip" class="select" style="width:90px" @change="setPip">
            <option>Opposite</option><option>Day</option><option>IR</option>
          </select>
        </div>
      </div>
    </div>

    <div class="subsection" style="position:relative; margin-top:12px">
      <button class="sub-title" style="position:absolute; top:-10px; background:#f5f5f0; padding:0 4px">Cross Type</button>
      <div class="pt-2 inline-radios">
        <label class="radio-line"><input type="radio" name="crosstype" value="r" v-model="cross.type" class="radio" /><span>R</span></label>
        <label class="radio-line"><input type="radio" name="crosstype" value="v" v-model="cross.type" class="radio" /><span>V</span></label>
        <label class="radio-line"><input type="radio" name="crosstype" value="h" v-model="cross.type" class="radio" /><span>H</span></label>
        <label class="radio-line"><input type="radio" name="crosstype" value="b" v-model="cross.type" class="radio" /><span>B</span></label>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { setCamera, type Status } from '../api';

const props = defineProps<{ status: Status }>();
defineOptions({ name: 'EffectPanel' });

const videoSwitch = ref({ camera: 'day', pip: 'Opposite' });
const cross = ref({ type: 'r' });

function setSecondaryCamera() {
  setCamera({ secondary: videoSwitch.value.camera === 'ir' }).catch(() => {});
}

function setPip() {
  const on = videoSwitch.value.pip === 'Opposite' || videoSwitch.value.pip === 'IR' || videoSwitch.value.pip === 'Day';
  setCamera({ pip: on }).catch(() => {});
}

watch(
  () => props.status.camera,
  (cam) => {
    if (cam && typeof cam.secondary === 'boolean') {
      videoSwitch.value.camera = cam.secondary ? 'ir' : 'day';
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
.subsection { border-top: 1px solid #c1c1bb; margin-top: 6px; padding-top: 4px; }
.first-sub { margin-top: 0; border-top: 0; padding-top: 0; }
.inline-radios { display: flex; gap: 10px; }
.radio-line, .check-line { display: flex; align-items: center; gap: 3px; font-size: 10px; }
.checkbox, .radio { width: 13px; height: 13px; accent-color: #1686d9; margin: 0; }
.small-input { width: 30px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.select { height: 20px; border: 1px solid #999; background: #fff; font-size: 11px; }
.val-row { display: flex; align-items: center; gap: 4px; }
.spinner { border: 1px solid #999; background: #eee; font-size: 9px; display: inline-flex; align-items: center; justify-content: center; padding: 0 2px; cursor: pointer; height: 20px; }
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.action-btn:active { box-shadow: inset 1px 1px 2px rgba(0,0,0,0.2); }
.mt-1 { margin-top: 4px; }
.mt-2 { margin-top: 8px; }
.mb-1 { margin-bottom: 4px; }
.mb-2 { margin-bottom: 8px; }
.ml-1 { margin-left: 4px; }
.pt-2 { padding-top: 8px; }
</style>