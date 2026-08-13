<template>
  <button
    class="port-btn"
    :class="active ? 'btn-red' : 'btn-green'"
    :disabled="busy"
    @click="$emit('toggle')"
  >
    {{ active ? 'CLOSE PORT' : 'START' }}
  </button>
</template>

<script setup lang="ts">
defineProps<{ active?: boolean; busy?: boolean }>();
defineEmits<{ (e: 'toggle'): void }>();
defineOptions({ name: 'PortToggle' });
</script>

<style scoped>
.port-btn {
  padding: 4px 14px;
  font-size: 11px;
  font-weight: bold;
  border: 1px solid #565e57;
  border-radius: 2px;
  cursor: pointer;
  letter-spacing: 0.5px;
}

.btn-green { background: #3c9d54; color: #fff; }
.btn-red { background: #c03a2b; color: #fff; }

.port-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
