<template>
  <section class="panel">
    <div class="agc-box">
      <button class="sub-title" style="position:absolute; top:-8px; background:#f5f5f0; padding:0 4px">AGC</button>

      <button class="sub-title mt-2">IR AGC</button>
      <div class="inline-radios mt-1">
        <label class="radio-line"><input type="radio" name="iragc" value="auto" v-model="agc.mode" class="radio" /><span>Auto</span></label>
        <label class="radio-line"><input type="radio" name="iragc" value="manual" v-model="agc.mode" class="radio" /><span>Manual</span></label>
      </div>

      <button class="sub-title mt-2">Day AGC</button>
      <div class="val-row mt-1 mb-2">
        <select class="select" style="width:50px"><option selected>FA</option></select>
        <select class="select" style="width:65px"><option selected>Auto</option></select>
      </div>

      <button class="sub-title">Gain</button>
      <div style="display:grid; grid-template-columns:24px 24px auto; gap:4px; margin-top:4px;">
        <button class="action-btn" style="width:20px; padding:0">+</button>
        <button class="action-btn" style="width:20px; padding:0">-</button>
        <input value="256" class="mid-input text-center" />
        <div style="grid-column:3; display:flex; gap:4px; align-items:center;">
          <input value="0" class="mid-input text-center" />
          <button class="action-btn" style="width:20px; padding:0">></button>
          <label class="check-line"><input type="checkbox" class="checkbox" /></label>
        </div>
      </div>

      <button class="sub-title mt-2">Level</button>
      <div style="display:grid; grid-template-columns:24px 24px auto; gap:4px; margin-top:4px;">
        <button class="action-btn" style="width:20px; padding:0">+</button>
        <button class="action-btn" style="width:20px; padding:0">-</button>
        <input v-model="agc.level" class="long-input text-center" />
        <div style="grid-column:3; display:flex; gap:4px; align-items:center;">
          <input value="0" class="mid-input text-center" />
          <button class="action-btn" style="width:20px; padding:0">></button>
          <label class="check-line"><input type="checkbox" class="checkbox" /></label>
        </div>
      </div>

      <button class="sub-title mt-2">Shutter</button>
      <div style="display:grid; grid-template-columns:24px 24px auto; gap:4px; margin-top:4px;">
        <button class="action-btn" style="width:20px; padding:0">+</button>
        <button class="action-btn" style="width:20px; padding:0">-</button>
        <div></div>
        <div style="grid-column:3; display:flex; gap:4px; align-items:center;">
          <input value="0" class="mid-input text-center" />
          <button class="action-btn" style="width:20px; padding:0">></button>
        </div>
      </div>

      <button class="sub-title mt-2">IRIS</button>
      <div style="display:grid; grid-template-columns:50px auto; gap:4px; margin-top:4px;">
        <button class="action-btn" style="width:45px">Open</button>
        <button class="action-btn" style="width:45px">Close</button>
        <div></div>
        <div style="display:flex; gap:4px; align-items:center;">
          <input v-model="irisValue" class="mid-input text-center" />
          <button class="action-btn" style="width:20px; padding:0">></button>
        </div>
      </div>

      <label class="check-line mt-2"><input type="checkbox" class="checkbox" checked /><span>Full Reports</span></label>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
defineOptions({ name: 'AgcPanel' });

const agc = ref({ mode: 'auto', level: '32768' });
const irisValue = ref('0');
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
.agc-box { border: 1px solid #bbb; padding: 4px; margin-top: 10px; position: relative; }
.inline-radios { display: flex; gap: 10px; }
.radio-line, .check-line { display: flex; align-items: center; gap: 3px; font-size: 10px; }
.checkbox, .radio { width: 13px; height: 13px; accent-color: #1686d9; margin: 0; }
.mid-input { width: 45px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.long-input { width: 65px; height: 20px; border: 1px solid #999; background: #fff; padding: 1px 3px; font-size: 11px; text-align: center; }
.select { height: 20px; border: 1px solid #999; background: #fff; font-size: 11px; }
.val-row { display: flex; align-items: center; gap: 4px; }
.action-btn { border: 1px solid #888; background: #e7e7e2; font-size: 10px; padding: 2px 6px; cursor: pointer; box-shadow: 1px 1px 2px rgba(0,0,0,0.2); border-radius: 2px; }
.action-btn:active { box-shadow: inset 1px 1px 2px rgba(0,0,0,0.2); }
.text-center { text-align: center; }
.mt-1 { margin-top: 4px; }
.mt-2 { margin-top: 8px; }
.mb-2 { margin-bottom: 8px; }
</style>