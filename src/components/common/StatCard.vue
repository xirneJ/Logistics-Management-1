<script setup lang="ts">
import { computed } from 'vue'
import type { StatItem } from '@/types'
import { useCountUp } from '@/composables/useCountUp'
import { formatNumber } from '@/utils/format'
import MiniSparkline from './MiniSparkline.vue'

const props = defineProps<{ stat: StatItem }>()

const { display } = useCountUp(() => props.stat.value, { duration: 1500 })

const displayText = computed(() => formatNumber(Number(display.value)))
const isUp = computed(() => props.stat.compare >= 0)
const sparkColor = computed(() => {
  if (props.stat.key === 'exception') return '#f4553d'
  if (props.stat.key === 'done') return '#2fb37a'
  return '#55a5b3'
})
</script>

<template>
  <div class="stat-card panel panel--hover">
    <span class="stat-card__glow" :style="{ background: stat.gradient }"></span>

    <div class="stat-card__head">
      <div class="stat-card__icon" :style="{ background: stat.gradient }">
        <el-icon><component :is="stat.icon" /></el-icon>
      </div>
      <span class="stat-card__tag" :class="isUp ? 'is-up' : 'is-down'">
        <el-icon><CaretTop v-if="isUp" /><CaretBottom v-else /></el-icon>
        {{ Math.abs(stat.compare) }}%
      </span>
    </div>

    <div class="stat-card__body">
      <p class="stat-card__label">{{ stat.label }}</p>
      <div class="stat-card__value num-font">
        {{ displayText }}
        <small>{{ stat.unit }}</small>
      </div>
    </div>

    <div class="stat-card__chart">
      <MiniSparkline :data="stat.trend" :color="sparkColor" :width="150" :height="40" />
    </div>

    <div class="stat-card__tip">
      <el-icon><InfoFilled /></el-icon>
      <span>{{ stat.tip }}</span>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  position: relative;
  padding: 18px 20px 16px;
  overflow: hidden;
  cursor: pointer;
}

.stat-card__glow {
  position: absolute;
  width: 160px;
  height: 160px;
  right: -60px;
  top: -70px;
  border-radius: 50%;
  opacity: 0.16;
  filter: blur(6px);
  transition: opacity 0.4s ease, transform 0.5s ease;
}

.stat-card:hover .stat-card__glow {
  opacity: 0.3;
  transform: scale(1.25);
}

.stat-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 2;
}

.stat-card__icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 21px;
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.28);
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.stat-card:hover .stat-card__icon {
  transform: rotate(-8deg) scale(1.06);
}

.stat-card__tag {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
}

.stat-card__tag.is-up {
  color: #2fb37a;
  background: rgba(47, 179, 122, 0.12);
}

.stat-card__tag.is-down {
  color: #f4553d;
  background: rgba(244, 85, 61, 0.12);
}

.stat-card__body {
  margin-top: 14px;
  position: relative;
  z-index: 2;
}

.stat-card__label {
  font-size: 13px;
  color: var(--text-secondary);
  letter-spacing: 0.4px;
}

.stat-card__value {
  margin-top: 6px;
  font-size: 30px;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: 0.5px;
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.stat-card__value small {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
}

.stat-card__chart {
  margin-top: 6px;
  opacity: 0.9;
  position: relative;
  z-index: 2;
}

/* 悬停显示详细信息 */
.stat-card__tip {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  font-size: 11.5px;
  color: #fff;
  background: var(--brand-gradient);
  transform: translateY(102%);
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

.stat-card:hover .stat-card__tip {
  transform: translateY(0);
}
</style>
