<template>
  <ControlSection :title="title">
    <div class="ph-body">
      <slot></slot>
    </div>
  </ControlSection>
</template>

<script setup lang="ts">
import ControlSection from './ControlSection.vue';

defineProps<{ title: string }>();
defineOptions({ name: 'PlaceholderPanel' });
</script>

<style scoped>
.ph-body {
  min-height: 24px;
  color: #8a918a;
  font-size: 11px;
}
</style>
