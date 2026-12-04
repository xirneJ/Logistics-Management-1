<script setup lang="ts">
import { computed } from 'vue'
import type { Vehicle } from '@/types'

const props = defineProps<{
  score: number
  level: 'low' | 'medium' | 'high'
  reasons: string[]
  advice: string
  vehicle: Vehicle
}>()

const radius = 70
const circumference = 2 * Math.PI * radius

const colorMap: Record<string, string> = {
  low: '#2fb37a',
  medium: '#ff9a2b',
  high: '#f4553d'
}

const color = computed(() => colorMap[props.level])

const offset = computed(() => {
  const ratio = Math.max(props.score / 100, 0.045)
  return circumference * (1 - Math.min(ratio, 1))
})

const levelText = computed(() => {
  if (props.level === 'low') return '低风险'
  if (props.level === 'medium') return '中风险'
  return '高风险'
})
</script>

<template>
  <div class="risk-gauge">
    <div class="risk-gauge__head">
      <span class="risk-gauge__title">
        <el-icon><WarningFilled /></el-icon>
        AI 破损风险预测
      </span>
      <span class="risk-gauge__level" :style="{ color, background: `${color}1a`, borderColor: `${color}66` }">
        {{ levelText }}
      </span>
    </div>

    <div class="risk-gauge__vehicle">
      <span class="risk-gauge__vehicle-icon">{{ vehicle.emoji }}</span>
      <div>
        <i>当前评估车型</i>
        <strong>{{ vehicle.name }}</strong>
      </div>
    </div>

    <div class="risk-gauge__ring">
      <svg viewBox="0 0 180 180" width="180" height="180">
        <defs>
          <linearGradient :id="'gauge-' + vehicle.key" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" :stop-color="color" />
            <stop offset="100%" stop-color="#55a5b3" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" :r="radius" stroke="rgba(40, 127, 145, 0.15)" stroke-width="12" fill="none" />
        <circle
          cx="90"
          cy="90"
          :r="radius"
          :stroke="`url(#gauge-${vehicle.key})`"
          stroke-width="12"
          fill="none"
          stroke-linecap="round"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="offset"
          transform="rotate(-90 90 90)"
          class="risk-gauge__bar"
        />
      </svg>
      <div class="risk-gauge__center">
        <strong class="num-font" :style="{ color }">{{ score }}<small>%</small></strong>
        <span>破损风险</span>
      </div>
    </div>

    <p class="risk-gauge__advice">{{ advice }}</p>

    <ul class="risk-gauge__reasons">
      <li v-for="(r, i) in reasons.slice(0, 4)" :key="i">
        <el-icon><CaretRight /></el-icon>
        {{ r }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.risk-gauge {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border-radius: 16px;
  background: linear-gradient(140deg, rgba(40, 127, 145, 0.08), rgba(255, 217, 121, 0.05));
  border: 1px solid rgba(40, 127, 145, 0.22);
}

.risk-gauge__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.risk-gauge__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-title);
}

.risk-gauge__level {
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
  border: 1px solid;
}

.risk-gauge__vehicle {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--bg-soft);
  border: 1px solid var(--border-color);
}

.risk-gauge__vehicle-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  font-size: 20px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(85, 165, 179, 0.16), rgba(255, 77, 109, 0.12));
}

.risk-gauge__vehicle i {
  display: block;
  font-style: normal;
  font-size: 10.5px;
  color: var(--text-muted);
  letter-spacing: 0.5px;
}

.risk-gauge__vehicle strong {
  display: block;
  margin-top: 1px;
  font-size: 13.5px;
  color: var(--text-title);
}

.risk-gauge__ring {
  position: relative;
  display: grid;
  place-items: center;
  margin: 4px auto;
}

.risk-gauge__bar {
  transition: stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1);
  filter: drop-shadow(0 0 6px currentColor);
}

.risk-gauge__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.risk-gauge__center strong {
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -1px;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.risk-gauge__center strong small {
  font-size: 14px;
  margin-left: 2px;
}

.risk-gauge__center span {
  display: block;
  margin-top: 2px;
  font-size: 11.5px;
  color: var(--text-muted);
  letter-spacing: 1px;
}

.risk-gauge__advice {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-secondary);
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-soft);
}

.risk-gauge__reasons {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.risk-gauge__reasons li {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 11.5px;
  color: var(--text-secondary);
  line-height: 1.55;
}

.risk-gauge__reasons li .el-icon {
  color: var(--brand-primary);
  margin-top: 2px;
  flex-shrink: 0;
}
</style>