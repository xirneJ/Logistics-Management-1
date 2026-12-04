<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    progress: number
    origin: string
    dest: string
    current: string
    speed?: number
  }>(),
  { speed: 42 }
)

const pathRef = ref<SVGPathElement>()
const truckRef = ref<SVGGElement>()
const displayProgress = ref(0)

let raf = 0

function drawTruck(percent: number) {
  const path = pathRef.value
  const truck = truckRef.value
  if (!path || !truck) return
  const total = path.getTotalLength()
  const distance = (total * percent) / 100
  const point = path.getPointAtLength(distance)
  const ahead = path.getPointAtLength(Math.min(total, distance + 8))
  const angle = (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI
  truck.setAttribute('transform', `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)}) rotate(${angle.toFixed(2)})`)
}

function animateTo(target: number) {
  cancelAnimationFrame(raf)
  const start = displayProgress.value
  const diff = target - start
  const duration = 1400
  const startTime = performance.now()

  const step = (time: number) => {
    const p = Math.min((time - startTime) / duration, 1)
    const eased = 1 - Math.pow(1 - p, 3)
    displayProgress.value = start + diff * eased
    drawTruck(displayProgress.value)
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

onMounted(() => {
  window.setTimeout(() => animateTo(props.progress), 260)
})

watch(
  () => props.progress,
  (value) => animateTo(value)
)

onUnmounted(() => cancelAnimationFrame(raf))
</script>

<template>
  <div class="track-map">
    <svg class="track-map__svg" viewBox="0 0 900 430" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="tmBg" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stop-color="#fff7ec" />
          <stop offset="100%" stop-color="#fbe8d4" />
        </linearGradient>
        <pattern id="tmGrid" width="45" height="45" patternUnits="userSpaceOnUse">
          <path d="M45 0 L0 0 0 45" fill="none" stroke="#8fc8d0" stroke-opacity="0.28" stroke-width="1" />
        </pattern>
        <linearGradient id="tmRoute" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#8fc8d0" />
          <stop offset="50%" stop-color="#55a5b3" />
          <stop offset="100%" stop-color="#287f91" />
        </linearGradient>
        <filter id="tmGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <path
          id="tmRoutePath"
          d="M110 348 C 220 320, 250 232, 360 214 C 470 196, 520 262, 620 224 C 700 194, 730 138, 800 108"
        />
      </defs>

      <!-- 底图 -->
      <rect width="900" height="430" fill="url(#tmBg)" />
      <rect width="900" height="430" fill="url(#tmGrid)" />

      <!-- 城市区块 -->
      <g class="blocks">
        <rect x="60" y="60" width="150" height="96" rx="10" />
        <rect x="240" y="42" width="112" height="120" rx="10" />
        <rect x="392" y="72" width="140" height="88" rx="10" />
        <rect x="566" y="46" width="126" height="102" rx="10" />
        <rect x="730" y="70" width="118" height="86" rx="10" />
        <rect x="90" y="196" width="128" height="92" rx="10" />
        <rect x="256" y="196" width="96" height="72" rx="10" />
        <rect x="420" y="188" width="132" height="88" rx="10" />
        <rect x="600" y="196" width="118" height="94" rx="10" />
        <rect x="120" y="330" width="120" height="66" rx="10" />
        <rect x="300" y="346" width="146" height="58" rx="10" />
        <rect x="500" y="332" width="130" height="68" rx="10" />
        <rect x="680" y="330" width="140" height="62" rx="10" />
      </g>

      <!-- 河流 -->
      <path
        class="river"
        d="M-10 296 C 160 268, 300 300, 430 286 C 570 270, 700 300, 910 268"
      />

      <!-- 主干道 -->
      <g class="roads">
        <path d="M0 168 H900" />
        <path d="M0 320 H900" />
        <path d="M212 0 V430" />
        <path d="M556 0 V430" />
        <path d="M760 0 V430" />
      </g>

      <!-- 物流路径（流光） -->
      <use href="#tmRoutePath" class="route-halo" />
      <use href="#tmRoutePath" class="route-base" />
      <use href="#tmRoutePath" class="route-flow" />

      <!-- 起点 -->
      <g class="marker marker--origin">
        <circle class="marker__ring" cx="110" cy="348" r="12" />
        <circle class="marker__dot" cx="110" cy="348" r="7" />
        <text x="110" y="382" text-anchor="middle">分拨中心</text>
      </g>

      <!-- 途经点 -->
      <g class="marker marker--mid">
        <circle class="marker__dot" cx="556" cy="196" r="5.5" />
        <text x="556" y="180" text-anchor="middle">中转站</text>
      </g>

      <!-- 终点（配送站） -->
      <g class="marker marker--dest">
        <circle class="marker__ring marker__ring--dest" cx="800" cy="108" r="14" />
        <circle class="marker__dot marker__dot--dest" cx="800" cy="108" r="8" />
        <text x="800" y="146" text-anchor="middle">{{ dest }}</text>
      </g>

      <!-- 移动小车 -->
      <g ref="truckRef" class="truck" transform="translate(110, 348)">
        <circle class="truck__glow" r="15" cx="0" cy="0" />
        <g transform="translate(-14, -14)">
          <rect x="1" y="6" width="14" height="10" rx="2" fill="#55a5b3" />
          <path d="M15.6 9.4h4.2l2.6 3.2v3.4h-6.8z" fill="#8fc8d0" />
          <circle cx="6.2" cy="18" r="2.4" fill="#4a382a" />
          <circle cx="18" cy="18" r="2.4" fill="#4a382a" />
          <circle cx="6.2" cy="18" r="1" fill="#fff3e3" />
          <circle cx="18" cy="18" r="1" fill="#fff3e3" />
        </g>
      </g>

      <!-- 路径占位（仅用于取长度计算） -->
      <path ref="pathRef" d="M110 348 C 220 320, 250 232, 360 214 C 470 196, 520 262, 620 224 C 700 194, 730 138, 800 108" fill="none" stroke="none" />
    </svg>

    <!-- HUD 信息 -->
    <div class="hud hud--left">
      <span class="hud__label">当前位置</span>
      <strong>{{ current }}</strong>
    </div>

    <div class="hud hud--right">
      <div class="hud__item">
        <span class="hud__label">实时车速</span>
        <strong class="num-font">{{ speed }} <small>km/h</small></strong>
      </div>
      <div class="hud__item">
        <span class="hud__label">运输进度</span>
        <strong class="num-font">{{ Math.round(displayProgress) }} %</strong>
      </div>
    </div>

    <div class="map-legend">
      <span><i style="background: #55a5b3"></i>运输路线</span>
      <span><i style="background: #2fb37a"></i>配送站</span>
      <span><i style="background: #ffb020"></i>中转节点</span>
      <em>模拟地图 · 数据为虚拟演示</em>
    </div>
  </div>
</template>

<style scoped>
.track-map {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 380px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--map-bg);
  border: 1px solid var(--border-color);
}

.track-map__svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* 区块 */
.blocks rect {
  fill: rgba(255, 255, 255, 0.5);
  stroke: #eec9a3;
  stroke-width: 1;
}

html.dark .blocks rect {
  fill: rgba(255, 168, 92, 0.05);
  stroke: rgba(255, 168, 92, 0.16);
}

.roads path {
  stroke: #fff3e0;
  stroke-width: 9;
  fill: none;
  opacity: 0.9;
}

html.dark .roads path {
  stroke: #2b1f16;
  opacity: 0.9;
}

.river {
  stroke: #bcd9f0;
  stroke-width: 16;
  fill: none;
  opacity: 0.55;
}

html.dark .river {
  stroke: #1c3a52;
  opacity: 0.4;
}

/* 路径 */
.route-halo {
  fill: none;
  stroke: #ff9a52;
  stroke-width: 12;
  stroke-linecap: round;
  opacity: 0.22;
  filter: url(#tmGlow);
}

.route-base {
  fill: none;
  stroke: url(#tmRoute);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-dasharray: 16 12;
}

.route-flow {
  fill: none;
  stroke: #fff6e5;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 30 190;
  animation: dashFlow 3.6s linear infinite;
  filter: url(#tmGlow);
}

/* 标记 */
.marker text {
  font-size: 12px;
  font-weight: 600;
  fill: #8a7159;
}

html.dark .marker text {
  fill: #c0a893;
}

.marker__dot {
  fill: #ffb020;
  stroke: #fff;
  stroke-width: 2;
}

.marker__dot--dest {
  fill: #2fb37a;
}

.marker__ring {
  fill: none;
  stroke: #ffb020;
  stroke-width: 2;
  transform-box: fill-box;
  transform-origin: center;
  animation: ringPulse 2.4s ease-out infinite;
}

.marker__ring--dest {
  stroke: #2fb37a;
}

@keyframes ringPulse {
  0% {
    transform: scale(0.45);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.9);
    opacity: 0;
  }
}

/* 车辆 */
.truck__glow {
  fill: #55a5b3;
  opacity: 0.28;
  filter: url(#tmGlow);
}

/* HUD */
.hud {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(8px);
}

html.dark .hud {
  background: rgba(38, 27, 20, 0.86);
}

.hud--left {
  left: 14px;
  top: 14px;
  max-width: 60%;
}

.hud--right {
  right: 14px;
  top: 14px;
  flex-direction: row;
  gap: 18px;
}

.hud__label {
  font-size: 10.5px;
  color: var(--text-muted);
}

.hud strong {
  font-size: 13px;
  color: var(--text-title);
}

.hud strong small {
  font-size: 10px;
  color: var(--text-muted);
  font-weight: 500;
}

.hud__item {
  display: flex;
  flex-direction: column;
}

.map-legend {
  position: absolute;
  left: 14px;
  bottom: 12px;
  right: 14px;
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 11px;
  color: var(--text-secondary);
}

.map-legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.map-legend i {
  width: 16px;
  height: 4px;
  border-radius: 99px;
}

.map-legend em {
  margin-left: auto;
  font-style: normal;
  color: var(--text-muted);
}
</style>
