<template>
  <section class="ctrl-panel">
    <header class="ctrl-panel-head">
      <span class="ctrl-panel-title">{{ title }}</span>
    </header>
    <div class="ctrl-panel-body">
      <slot></slot>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
defineOptions({ name: 'ControlSection' });
</script>

<style scoped>
.ctrl-panel {
  background: #f4f7ef;
  border: 1px solid #a6ada4;
  margin-bottom: 6px;
}

.ctrl-panel-head {
  background: #dfe5dc;
  border-bottom: 1px solid #a6ada4;
  padding: 2px 6px;
  font-weight: bold;
  font-size: 11px;
  color: #1c1f1c;
}

.ctrl-panel-body {
  padding: 5px;
}
</style>
