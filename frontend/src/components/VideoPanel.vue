<template>
  <div class="video-panel">
    <div class="video-screen">
      <div v-if="!active" class="video-idle">VIDEO INACTIVE</div>
      <div v-else class="video-live">
        <video
          ref="videoEl"
          autoplay
          muted
          playsinline
          controls
          style="width: 100%; height: 100%; background: #000"
        ></video>
      </div>
    </div>
    <div class="video-hint">
      If no picture, play the stream externally: <code>vlc udp://@:5004 --network-caching=100</code>
      or <code>vlc rtsp://localhost:8554/cam</code>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{ active?: boolean }>();
defineOptions({ name: 'VideoPanel' });

const videoEl = ref<HTMLVideoElement | null>(null);

// The UDP stream is currently consumed by VLC/MediaMTX, not by the browser,
// so the <video> stays as the visual placeholder tied to stream state.
watch(
  () => props.active,
  (val) => {
    if (!val && videoEl.value) {
      videoEl.value.pause();
      videoEl.value.src = '';
    }
  }
);
</script>

<style scoped>
.video-panel {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  background: #0b0d10;
  border: 1px solid #5a6068;
}

.video-screen {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-idle {
  color: #7a828c;
  font-family: 'Consolas', monospace;
  font-size: 18px;
  letter-spacing: 2px;
}

.video-live {
  width: 100%;
  height: 100%;
}

.video-hint {
  background: #e8eaee;
  color: #333;
  font-size: 10px;
  padding: 4px 6px;
  border-top: 1px solid #9aa0a8;
  font-family: 'Consolas', monospace;
}

.video-hint code {
  background: #d5d8dd;
  padding: 0 3px;
}
</style>
