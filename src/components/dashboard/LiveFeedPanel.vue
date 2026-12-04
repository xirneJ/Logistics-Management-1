<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { liveFeeds } from '@/mock'

const list = ref(liveFeeds.map((item) => ({ ...item })))
const paused = ref(false)
const setPaused = (value: boolean) => {
  paused.value = value
}

const typeIcon: Record<string, string> = {
  station: 'OfficeBuilding',
  truck: 'Van',
  deliver: 'Position',
  scan: 'Aim',
  warn: 'WarningFilled'
}

const typeColor: Record<string, string> = {
  station: '#4a8cf7',
  truck: '#55a5b3',
  deliver: '#2fb37a',
  scan: '#ffb020',
  warn: '#f4553d'
}

const timer = window.setInterval(() => {
  if (paused.value) return
  const first = list.value.shift()
  if (first) list.value.push(first)
}, 2600)

onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <div class="feed" @mouseenter="setPaused(true)" @mouseleave="setPaused(false)">
    <transition-group name="feed" tag="div" class="feed-list">
      <div v-for="item in list" :key="`${item.time}-${item.text}`" class="feed-item">
        <span class="feed-item__time num-font">{{ item.time }}</span>
        <span class="feed-item__icon" :style="{ color: typeColor[item.type], background: `${typeColor[item.type]}1f` }">
          <el-icon><component :is="typeIcon[item.type]" /></el-icon>
        </span>
        <span class="feed-item__city">{{ item.city }}</span>
        <span class="feed-item__text">{{ item.text }}</span>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.feed {
  height: 100%;
  overflow: hidden;
  position: relative;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.feed-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  font-size: 12.5px;
  transition: all 0.3s ease;
}

.feed-item:hover {
  border-color: rgba(40, 127, 145, 0.45);
  box-shadow: var(--shadow-sm);
  transform: translateX(4px);
}

.feed-item__time {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-muted);
}

.feed-item__icon {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-size: 13px;
}

.feed-item__city {
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
  flex-shrink: 0;
}

.feed-item__text {
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 列表轮播动画 */
.feed-move {
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.feed-enter-active,
.feed-leave-active {
  transition: all 0.5s ease;
}

.feed-enter-from {
  opacity: 0;
  transform: translateY(-14px);
}

.feed-leave-to {
  opacity: 0;
  transform: translateY(14px);
}
</style>
