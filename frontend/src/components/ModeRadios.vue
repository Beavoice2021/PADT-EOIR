<template>
  <div class="modes">
    <div class="group" v-for="g in groups" :key="g[0].name">
      <label
        v-for="opt in g"
        :key="opt.name"
        class="opt"
        :class="{ on: opt.on }"
        @click="pick(g, opt)"
      >
        <input type="radio" class="hidden" />
        <span class="radio" :class="{ sel: opt.on }"></span>
        {{ opt.name }}
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
defineOptions({ name: 'ModeRadios' });

interface ModeOpt {
  name: string;
  on: boolean;
}

const groups = ref<ModeOpt[][]>([
  [
    { name: '0.5', on: true },
    { name: 'Sdety', on: false },
    { name: '18', on: false },
  ],
  [
    { name: 'Zero', on: false },
    { name: 'FWD', on: true },
    { name: 'Track', on: false },
  ],
  [
    { name: 'GRR', on: true },
    { name: 'SCM', on: false },
  ],
  [
    { name: 'Cap.2', on: false },
    { name: 'Bors.', on: false },
  ],
]);

function pick(g: ModeOpt[], opt: ModeOpt) {
  g.forEach((o) => (o.on = o.name === opt.name));
}
</script>

<style scoped>
.modes {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.group {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 14px;
}

.opt {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: #222;
  cursor: pointer;
  user-select: none;
}

.opt.on {
  font-weight: bold;
  color: #0d0d0d;
}

.hidden {
  display: none;
}

.radio {
  width: 11px;
  height: 11px;
  border: 1px solid #4a554e;
  border-radius: 50%;
  background: #fff;
}

.radio.sel {
  border: 3px solid #1679d4;
  background: #cfe0f5;
}
</style>
