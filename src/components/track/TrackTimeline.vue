<script setup lang="ts">
import type { TrackNode } from '@/types'

defineProps<{ nodes: TrackNode[] }>()

const iconMap: Record<TrackNode['icon'], string> = {
  scan: 'Aim',
  truck: 'Van',
  station: 'OfficeBuilding',
  deliver: 'Position',
  sign: 'CircleCheckFilled'
}
</script>

<template>
  <div class="timeline">
    <div class="timeline__line"></div>

    <div
      v-for="(node, index) in nodes"
      :key="`${node.time}-${node.title}`"
      class="tl-item"
      :class="{ 'is-done': node.done, 'is-active': index === 0 && node.done }"
      :style="{ animationDelay: `${index * 0.08}s` }"
    >
      <span class="tl-item__time num-font">{{ node.time }}</span>

      <div class="tl-item__node">
        <span class="tl-item__dot">
          <el-icon><component :is="iconMap[node.icon]" /></el-icon>
        </span>
      </div>

      <div class="tl-item__content">
        <h4>{{ node.title }}</h4>
        <p>{{ node.desc }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.timeline {
  position: relative;
  display: flex;
  gap: 0;
  padding: 8px 4px 0;
  overflow-x: auto;
}

.timeline__line {
  position: absolute;
  left: 40px;
  right: 40px;
  top: 46px;
  height: 3px;
  border-radius: 99px;
  background: linear-gradient(90deg, #55a5b3 0%, #8fc8d0 45%, var(--border-color) 100%);
}

.tl-item {
  position: relative;
  flex: 1 0 168px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: 6px;
  animation: fadeInUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.tl-item__time {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--text-muted);
  margin-bottom: 10px;
  letter-spacing: 0.5px;
}

.tl-item.is-done .tl-item__time {
  color: var(--brand-primary);
}

.tl-item__node {
  position: relative;
  margin-bottom: 14px;
}

.tl-item__dot {
  position: relative;
  z-index: 2;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 16px;
  color: var(--text-muted);
  background: var(--bg-card-solid);
  border: 2px solid var(--border-color);
  transition: all 0.34s ease;
}

.tl-item.is-done .tl-item__dot {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
  box-shadow: 0 8px 18px rgba(85, 165, 179, 0.32);
}

.tl-item.is-active .tl-item__dot::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid rgba(85, 165, 179, 0.55);
  animation: ringPulse 2.2s ease-out infinite;
}

@keyframes ringPulse {
  0% {
    transform: scale(0.7);
    opacity: 1;
  }
  100% {
    transform: scale(1.7);
    opacity: 0;
  }
}

.tl-item__content {
  padding: 0 10px;
  transition: transform 0.3s ease;
}

.tl-item:hover .tl-item__content {
  transform: translateY(-3px);
}

.tl-item__content h4 {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-title);
}

.tl-item.is-done .tl-item__content h4 {
  color: var(--brand-primary-dark);
}

.tl-item__content p {
  margin-top: 5px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}
</style>
