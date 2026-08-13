<template>
  <div class="center">
    <div class="dayir">
      <span class="lbl" :class="{ on: mode === 'Day' }" @click="mode = 'Day'">
        <span class="radio" :class="{ sel: mode === 'Day' }"></span> Day
      </span>
      <span class="lbl" :class="{ on: mode === 'IR' }" @click="mode = 'IR'">
        <span class="radio" :class="{ sel: mode === 'IR' }"></span> IR
      </span>
    </div>

    <div class="readouts">
      <div class="ro">
        <span class="ro-label">AZ</span>
        <span class="ro-val mono">{{ az }}</span>
        <span class="ro-unit">°</span>
      </div>
      <div class="ro">
        <span class="ro-label">EL</span>
        <span class="ro-val mono">{{ el }}</span>
        <span class="ro-unit">°</span>
      </div>
      <div class="ro">
        <span class="ro-label">D Avg</span>
        <span class="ro-val mono">--</span>
      </div>
    </div>

    <div class="chk-grid">
      <label class="chk" @click="cab = !cab">
        <span class="box" :class="{ on: cab }">✕</span> CAB.
      </label>
      <label class="chk" @click="irah = !irah">
        <span class="box" :class="{ on: irah }">✕</span> IRaH
      </label>
      <label class="chk" @click="pip = !pip">
        <span class="box" :class="{ on: pip }">✕</span> PIP
      </label>
      <label class="chk" @click="cross = !cross">
        <span class="box" :class="{ on: cross }">✕</span> cross
      </label>
      <label class="chk" @click="hsp = !hsp">
        <span class="box" :class="{ on: hsp }">✕</span> Hspcross
      </label>
    </div>

    <div class="lrf">
      <span class="lrf-label">LRF Core</span>
      <span class="lrf-val mono">--</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Status } from '../api';

defineProps<{ status: Status }>();
defineOptions({ name: 'CenterPanel' });

const mode = ref('Day');
const cab = ref(false);
const irah = ref(true);
const pip = ref(false);
const cross = ref(true);
const hsp = ref(false);
const az = ref('57.519');
const el = ref('26.122');
</script>

<style scoped>
.center {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dayir {
  display: flex;
  gap: 18px;
  padding-bottom: 8px;
  border-bottom: 1px solid #a6ada4;
}

.lbl {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #333;
  cursor: pointer;
  user-select: none;
}

.lbl.on {
  font-weight: bold;
  color: #0d0d0d;
}

.radio {
  width: 12px;
  height: 12px;
  border: 1px solid #4a554e;
  border-radius: 50%;
  background: #fff;
}

.radio.sel {
  border: 3px solid #1679d4;
  background: #cfe0f5;
}

.readouts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.ro {
  text-align: center;
  background: #fbfdf7;
  border: 1px solid #a6ada4;
  border-radius: 2px;
  padding: 8px 4px;
}

.ro-label {
  display: block;
  font-size: 10px;
  color: #555;
  margin-bottom: 3px;
}

.ro-val {
  font-size: 22px;
  color: #111;
}

.ro-unit {
  font-size: 13px;
  color: #555;
}

.chk-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px 12px;
}

.chk {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #222;
  cursor: pointer;
  user-select: none;
}

.box {
  width: 11px;
  height: 11px;
  border: 1px solid #4a554e;
  background: #fff;
  font-size: 9px;
  line-height: 11px;
  text-align: center;
  color: transparent;
}

.box.on {
  color: #1679d4;
  font-weight: bold;
}

.lrf {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #a6ada4;
  padding-top: 8px;
}

.lrf-label {
  font-size: 11px;
  color: #333;
  font-weight: bold;
}

.lrf-val {
  font-size: 14px;
  color: #1679d4;
}

.mono {
  font-family: 'Consolas', monospace;
}
</style>
