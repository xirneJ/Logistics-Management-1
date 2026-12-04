<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import type { Courier } from '@/types'

const props = defineProps<{
  modelValue: boolean
  courier: Courier | null
}>()

const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const pathRef = ref<SVGPathElement>()
const runnerRef = ref<SVGGElement>()
let raf = 0
let startTime = 0

const ROUTE_PATH =
  'M70 300 C 140 258, 170 236, 230 236 C 300 236, 340 268, 400 262 C 470 254, 500 182, 560 176 C 630 168, 660 128, 720 118'

const stopPoints = [
  { x: 70, y: 300 },
  { x: 230, y: 236 },
  { x: 400, y: 262 },
  { x: 560, y: 176 },
  { x: 720, y: 118 }
]

const stops = computed(() => {
  if (!props.courier) return []
  const parts = props.courier.routeTo
    .split('·')
    .map((item) => item.trim())
    .filter(Boolean)
  const names = [props.courier.routeFrom, ...parts]
  while (names.length < 5) names.push(`待分配站点 ${names.length}`)
  return names.slice(0, 5).map((name, index) => ({
    name,
    x: stopPoints[index].x,
    y: stopPoints[index].y,
    time: ['17:20', '17:55', '18:25', '18:50', '19:15'][index],
    status: (index < 2 ? 'done' : index === 2 ? 'current' : 'pending') as 'done' | 'current' | 'pending',
    count: [0, 12, 18, 24, 16][index]
  }))
})

const statusMeta = {
  done: { label: '已送达', color: '#2fb37a', icon: 'CircleCheckFilled' },
  current: { label: '派送中', color: '#55a5b3', icon: 'Position' },
  pending: { label: '待派送', color: '#a9907a', icon: 'Clock' }
} as const

function loop(time: number) {
  if (!startTime) startTime = time
  const path = pathRef.value
  const runner = runnerRef.value
  if (path && runner) {
    const total = path.getTotalLength()
    const progress = ((time - startTime) / 11000) % 1
    const point = path.getPointAtLength(total * progress)
    runner.setAttribute('transform', `translate(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`)
  }
  raf = requestAnimationFrame(loop)
}

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      startTime = 0
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(loop)
    } else {
      cancelAnimationFrame(raf)
    }
  }
)

onUnmounted(() => cancelAnimationFrame(raf))
</script>

<template>
  <el-dialog v-model="visible" width="820px" align-center>
    <template #header>
      <div class="route-head">
        <span class="route-head__icon"><el-icon><Guide /></el-icon></span>
        <div>
          <h3>配送路线 · {{ courier?.name }}（编号 {{ courier?.id }}）</h3>
          <p>{{ courier?.area }} · {{ courier?.vehicle }}</p>
        </div>
      </div>
    </template>

    <div v-if="courier" class="route-body">
      <div class="route-map">
        <svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="rdBg" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stop-color="#fff8ee" />
              <stop offset="100%" stop-color="#fbe9d6" />
            </linearGradient>
            <filter id="rdGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="800" height="360" fill="url(#rdBg)" />
          <g class="rd-grid">
            <path v-for="i in 8" :key="`h${i}`" :d="`M0 ${i * 45} H800`" />
            <path v-for="i in 8" :key="`v${i}`" :d="`M${i * 100} 0 V360`" />
          </g>

          <g class="rd-roads">
            <path d="M0 130 H800" />
            <path d="M0 250 H800" />
            <path d="M300 0 V360" />
            <path d="M620 0 V360" />
          </g>

          <path :d="ROUTE_PATH" class="rd-halo" />
          <path :d="ROUTE_PATH" class="rd-base" />
          <path :d="ROUTE_PATH" class="rd-flow" />
          <path ref="pathRef" :d="ROUTE_PATH" fill="none" stroke="none" />

          <g v-for="(stop, index) in stops" :key="stop.name">
            <circle class="rd-stop-halo" :cx="stop.x" :cy="stop.y" r="14" :style="{ stroke: statusMeta[stop.status].color }" />
            <circle
              :cx="stop.x"
              :cy="stop.y"
              r="7"
              :fill="statusMeta[stop.status].color"
              stroke="#fff"
              stroke-width="2.5"
            />
            <text :x="stop.x" :y="stop.y - 22" text-anchor="middle" class="rd-label">{{ stop.name }}</text>
          </g>

          <g ref="runnerRef" transform="translate(70, 300)">
            <circle r="13" fill="#55a5b3" opacity="0.25" filter="url(#rdGlow)" />
            <circle r="8" fill="#55a5b3" stroke="#fff" stroke-width="2.5" />
            <text y="-16" text-anchor="middle" class="rd-runner-label">{{ courier.name }}</text>
          </g>
        </svg>
      </div>

      <div class="route-stops">
        <div
          v-for="(stop, index) in stops"
          :key="`${stop.name}-${index}`"
          class="route-stop"
          :style="{ borderLeftColor: statusMeta[stop.status].color }"
        >
          <span class="route-stop__index">{{ index + 1 }}</span>
          <div class="route-stop__body">
            <strong>{{ stop.name }}</strong>
            <p>
              计划 {{ stop.time }} · {{ stop.count }} 件
            </p>
          </div>
          <span class="route-stop__status" :style="{ color: statusMeta[stop.status].color }">
            <el-icon><component :is="statusMeta[stop.status].icon" /></el-icon>
            {{ statusMeta[stop.status].label }}
          </span>
        </div>
      </div>

      <div class="route-summary">
        <div class="summary-item">
          <span>预计总里程</span>
          <strong class="num-font">28.6 <small>km</small></strong>
        </div>
        <div class="summary-item">
          <span>预计耗时</span>
          <strong class="num-font">1 小时 55 分</strong>
        </div>
        <div class="summary-item">
          <span>待派送件数</span>
          <strong class="num-font">{{ courier.todayCount - courier.finished }} <small>件</small></strong>
        </div>
        <div class="summary-item">
          <span>AI 建议</span>
          <strong class="text-run">优先派送 3 号站点</strong>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
.route-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.route-head__icon {
  width: 40px;
  height: 40px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 19px;
  background: var(--brand-gradient);
  box-shadow: 0 10px 20px rgba(85, 165, 179, 0.3);
}

.route-head h3 {
  font-size: 16px;
  color: var(--text-title);
}

.route-head p {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.route-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.route-map {
  height: 320px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.route-map svg {
  width: 100%;
  height: 100%;
  display: block;
}

.rd-grid path {
  stroke: rgba(233, 185, 138, 0.28);
  stroke-width: 1;
}

html.dark .rd-grid path {
  stroke: rgba(255, 168, 92, 0.08);
}

.rd-roads path {
  stroke: #fff3e0;
  stroke-width: 10;
  opacity: 0.9;
}

html.dark .rd-roads path {
  stroke: #2b1f16;
}

.rd-halo {
  fill: none;
  stroke: #ff9a52;
  stroke-width: 14;
  stroke-linecap: round;
  opacity: 0.2;
  filter: url(#rdGlow);
}

.rd-base {
  fill: none;
  stroke: #55a5b3;
  stroke-width: 4.5;
  stroke-linecap: round;
  stroke-dasharray: 14 10;
}

.rd-flow {
  fill: none;
  stroke: #fff6e5;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 26 170;
  animation: dashFlow 3.2s linear infinite;
}

.rd-stop-halo {
  fill: none;
  stroke-width: 2;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0.5;
  animation: ringPulse 2.6s ease-out infinite;
}

@keyframes ringPulse {
  0% {
    transform: scale(0.5);
    opacity: 0.8;
  }
  100% {
    transform: scale(1.75);
    opacity: 0;
  }
}

.rd-label {
  font-size: 12px;
  font-weight: 600;
  fill: #8a7159;
}

html.dark .rd-label {
  fill: #c0a893;
}

.rd-runner-label {
  font-size: 12px;
  font-weight: 700;
  fill: #287f91;
}

.route-stops {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.route-stop {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  border-left: 3px solid var(--brand-primary);
  transition: transform 0.26s ease, box-shadow 0.26s ease;
}

.route-stop:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-sm);
}

.route-stop__index {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 11.5px;
  font-weight: 700;
  color: #fff;
  background: var(--brand-gradient);
}

.route-stop__body {
  flex: 1;
  min-width: 0;
}

.route-stop__body strong {
  display: block;
  font-size: 12.5px;
  color: var(--text-title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.route-stop__body p {
  margin-top: 3px;
  font-size: 11px;
  color: var(--text-muted);
}

.route-stop__status {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.route-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.summary-item {
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px solid var(--border-color-light);
}

.summary-item span {
  display: block;
  font-size: 11px;
  color: var(--text-secondary);
}

.summary-item strong {
  display: block;
  margin-top: 4px;
  font-size: 14px;
  color: var(--text-title);
}

.summary-item small {
  font-size: 10.5px;
  color: var(--text-muted);
  font-weight: 500;
}
</style>
