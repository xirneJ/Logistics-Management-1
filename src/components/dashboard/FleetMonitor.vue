<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { fleetLines } from '@/mock'

interface FleetItem {
  code: string
  from: string
  to: string
  load: number
  speed: number
  progress: number
}

const fleet = ref<FleetItem[]>(fleetLines.map((item) => ({ ...item })))

const timer = window.setInterval(() => {
  fleet.value = fleet.value.map((item) => {
    const next = item.progress + item.speed / 320
    if (next >= 100) {
      return {
        ...item,
        progress: 0,
        speed: 62 + Math.round(Math.random() * 22),
        load: Math.max(30, Math.min(98, item.load + Math.round((Math.random() - 0.5) * 10)))
      }
    }
    return { ...item, progress: next, speed: item.speed + (Math.random() - 0.5) * 2 }
  })
}, 160)

onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <div class="fleet">
    <div v-for="item in fleet" :key="item.code" class="fleet-item">
      <div class="fleet-item__head">
        <span class="fleet-item__code">
          <el-icon><Van /></el-icon>
          {{ item.code }}
        </span>
        <span class="fleet-item__route">
          {{ item.from }}
          <el-icon class="arrow"><Right /></el-icon>
          {{ item.to }}
        </span>
        <span class="fleet-item__speed num-font">{{ Math.round(item.speed) }} km/h</span>
      </div>

      <div class="fleet-item__track">
        <span class="track-start">{{ item.from }}</span>
        <div class="track-bar">
          <i class="track-bar__fill" :style="{ width: `${item.progress}%` }"></i>
          <span class="track-bar__truck" :style="{ left: `${item.progress}%` }">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <rect x="1" y="6" width="13" height="9" rx="1.6" fill="currentColor" />
              <path d="M14.6 9h4.1l2.6 3.1V15h-6.7z" fill="currentColor" opacity="0.82" />
              <circle cx="6" cy="17" r="2.1" fill="currentColor" />
              <circle cx="17.4" cy="17" r="2.1" fill="currentColor" />
              <circle cx="6" cy="17" r="0.9" fill="#fff" />
              <circle cx="17.4" cy="17" r="0.9" fill="#fff" />
            </svg>
          </span>
        </div>
        <span class="track-end">{{ item.to }}</span>
      </div>

      <div class="fleet-item__foot">
        <span>装载率</span>
        <div class="load-bar">
          <i :style="{ width: `${item.load}%`, background: item.load > 85 ? 'linear-gradient(90deg,#ffa58f,#f4553d)' : 'linear-gradient(90deg,#c4e3e6,#55a5b3)' }"></i>
        </div>
        <em class="num-font">{{ item.load }}%</em>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fleet {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  overflow-y: auto;
  padding-right: 4px;
}

.fleet-item {
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  transition: all 0.3s ease;
}

.fleet-item:hover {
  border-color: rgba(40, 127, 145, 0.45);
  box-shadow: var(--shadow-sm);
  transform: translateY(-3px);
}

.fleet-item__head {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
}

.fleet-item__code {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 700;
  color: var(--brand-primary-dark);
}

.fleet-item__route {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-secondary);
}

.arrow {
  font-size: 11px;
  color: var(--brand-primary);
}

.fleet-item__speed {
  margin-left: auto;
  font-weight: 700;
  color: #2fb37a;
}

.fleet-item__track {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 8px;
}

.track-start,
.track-end {
  font-size: 10.5px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.track-bar {
  position: relative;
  flex: 1;
  height: 5px;
  border-radius: 99px;
  background: var(--border-color-light);
  min-width: 60px;
}

.track-bar__fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 99px;
  background: linear-gradient(90deg, rgba(255, 217, 121, 0.5), rgba(85, 165, 179, 0.9));
}

.track-bar__truck {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -52%);
  color: var(--brand-primary);
  filter: drop-shadow(0 3px 6px rgba(85, 165, 179, 0.5));
  transition: left 0.16s linear;
  display: grid;
  place-items: center;
}

.fleet-item__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--text-secondary);
}

.load-bar {
  flex: 1;
  height: 5px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.load-bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  transition: width 0.3s ease;
}

.fleet-item__foot em {
  font-style: normal;
  font-weight: 700;
  color: var(--text-primary);
  width: 34px;
  text-align: right;
}
</style>
