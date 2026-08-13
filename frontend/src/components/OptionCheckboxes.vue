<template>
  <div class="opts">
    <label
      v-for="opt in options"
      :key="opt.name"
      class="opt"
      @click="opt.on = !opt.on"
    >
      <input type="checkbox" class="hidden" :checked="opt.on" />
      <span class="box" :class="{ on: opt.on }">✕</span>
      {{ opt.name }}
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
defineOptions({ name: 'OptionCheckboxes' });

interface Option {
  name: string;
  on: boolean;
}

const options = ref<Option[]>([
  { name: 'BIT', on: true },
  { name: 'Pde', on: false },
  { name: 'Cab.', on: false },
  { name: 'CO.', on: false },
  { name: 'Mat. cal.', on: false },
  { name: 'Az.Rde.', on: false },
  { name: 'B.Pos', on: true },
]);
</script>

<style scoped>
.opts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 14px;
}

.opt {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #222;
  cursor: pointer;
  user-select: none;
}

.hidden {
  display: none;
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
</style>
