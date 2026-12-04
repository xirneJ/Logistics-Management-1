<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { EChartsOption } from 'echarts'
import { useClock } from '@/composables/useClock'
import { useCountUp } from '@/composables/useCountUp'
import { useECharts } from '@/composables/useECharts'
import { useScreenScale } from '@/composables/useScreenScale'
import { useAppStore } from '@/stores/app'
import { cityOrders, deliveryTrend, exceptions as exceptionData, liveFeeds, mapNodes, statusPie } from '@/mock'
import { EXCEPTION_LEVEL_MAP, NODE_TYPE_MAP } from '@/mock'
import type { ThemeMode } from '@/stores/app'
import ScreenPanel from '@/components/bigscreen/ScreenPanel.vue'
import ChinaLogisticsMap from '@/components/map/ChinaLogisticsMap.vue'

const router = useRouter()
const appStore = useAppStore()
const { scale } = useScreenScale()
const { timeText, dateText } = useClock()

/* ---------------- 主题：进入大屏强制暗色科技模式 ---------------- */
let previousTheme: ThemeMode = 'light'

onMounted(() => {
  previousTheme = appStore.theme
  if (appStore.theme !== 'dark') appStore.toggleTheme()
})

onUnmounted(() => {
  if (previousTheme !== appStore.theme) appStore.toggleTheme()
})

const back = () => {
  appStore.setBigScreen(false)
  router.push('/dashboard')
}

/* ---------------- 顶部 KPI ---------------- */
const kpi = ref([
  { label: '全国物流节点', value: 12, unit: '个', icon: 'OfficeBuilding' },
  { label: '在途干线车辆', value: 286, unit: '辆', icon: 'Van' },
  { label: '实时处理订单', value: 12480, unit: '件', icon: 'Box' },
  { label: '准时送达率', value: 98.2, unit: '%', icon: 'CircleCheckFilled', decimals: 1 },
  { label: '异常预警', value: 8, unit: '单', icon: 'WarningFilled' }
])

const kpiDisplay = kpi.value.map((item) => useCountUp(() => item.value, { duration: 1600, decimals: item.decimals ?? 0 }))

/* ---------------- 左侧：运力构成 ---------------- */
const pieEl = ref<HTMLDivElement>()

const buildPie = (): EChartsOption => ({
  backgroundColor: 'transparent',
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(30,20,14,.92)',
    borderColor: 'rgba(143,200,208,.4)',
    textStyle: { color: '#ffe9d2', fontSize: 12 },
    formatter: (params: any) => `${params.marker}${params.name}<br/>${params.value} 件 · ${params.percent}%`
  },
  legend: {
    orient: 'vertical',
    right: 4,
    top: 'center',
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 10,
    textStyle: { color: 'rgba(255,220,190,.75)', fontSize: 11 },
    formatter: (name: string) => name
  },
  series: [
    {
      type: 'pie',
      radius: ['46%', '72%'],
      center: ['34%', '50%'],
      padAngle: 2,
      itemStyle: { borderRadius: 8, borderColor: 'rgba(14,10,7,.9)', borderWidth: 2 },
      label: { show: false },
      labelLine: { show: false },
      emphasis: { scale: true, label: { show: false } },
      data: statusPie.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color, shadowBlur: 12, shadowColor: item.color }
      }))
    }
  ]
})

useECharts(pieEl, buildPie)

/* ---------------- 右侧：配送趋势 ---------------- */
const trendEl = ref<HTMLDivElement>()

const buildTrend = (): EChartsOption => {
  const makeLine = (name: string, data: number[], color: string) => ({
    name,
    type: 'line' as const,
    smooth: true,
    showSymbol: false,
    lineStyle: { width: 2.4, color, shadowBlur: 12, shadowColor: color },
    areaStyle: {
      color: {
        type: 'linear' as const,
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: `${color}66` },
          { offset: 1, color: `${color}00` }
        ]
      }
    },
    data
  })

  return {
    backgroundColor: 'transparent',
    grid: { left: 8, right: 12, top: 34, bottom: 4, containLabel: true },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30,20,14,.92)',
      borderColor: 'rgba(143,200,208,.4)',
      textStyle: { color: '#ffe9d2', fontSize: 12 }
    },
    legend: {
      top: 0,
      right: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 6,
      itemGap: 12,
      textStyle: { color: 'rgba(255,220,190,.75)', fontSize: 11 }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: deliveryTrend.axis,
      axisLine: { lineStyle: { color: 'rgba(143,200,208,.25)' } },
      axisTick: { show: false },
      axisLabel: { color: 'rgba(255,220,190,.6)', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(143,200,208,.12)', type: 'dashed' } },
      axisLabel: { color: 'rgba(255,220,190,.6)', fontSize: 10 }
    },
    series: [
      makeLine('揽收', deliveryTrend.pickup, '#55a5b3'),
      makeLine('派送', deliveryTrend.delivering, '#c4e3e6'),
      makeLine('签收', deliveryTrend.signed, '#2fb37a')
    ]
  }
}

useECharts(trendEl, buildTrend)

/* ---------------- 左侧：城市排行 ---------------- */
const rankEl = ref<HTMLDivElement>()

const buildRank = (): EChartsOption => {
  const sorted = [...cityOrders].sort((a, b) => a.value - b.value)
  return {
    backgroundColor: 'transparent',
    grid: { left: 4, right: 42, top: 8, bottom: 4, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(30,20,14,.92)',
      borderColor: 'rgba(143,200,208,.4)',
      textStyle: { color: '#ffe9d2', fontSize: 12 }
    },
    xAxis: {
      type: 'value',
      show: false
    },
    yAxis: {
      type: 'category',
      data: sorted.map((item) => item.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: 'rgba(255,220,190,.7)', fontSize: 11 }
    },
    series: [
      {
        type: 'bar',
        barWidth: 10,
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(40,127,145,.35)' },
              { offset: 1, color: '#8fc8d0' }
            ]
          }
        },
        label: {
          show: true,
          position: 'right',
          color: '#ffd9a8',
          fontSize: 10.5,
          fontWeight: 700
        },
        data: sorted.map((item) => item.value)
      }
    ]
  }
}

useECharts(rankEl, buildRank)

/* ---------------- 中心地图 ---------------- */
const mapRef = ref<InstanceType<typeof ChinaLogisticsMap>>()
const activeNodeName = ref(mapNodes[0].name)
const activeNode = computed(() => mapNodes.find((item) => item.name === activeNodeName.value) ?? mapNodes[0])

/* ---------------- 异常预警 ---------------- */
const warnings = computed(() => exceptionData.filter((item) => item.status !== 'resolved').slice(0, 5))

/* ---------------- 实时动态轮播 ---------------- */
const feeds = ref(liveFeeds.map((item) => ({ ...item })))
const paused = ref(false)
const setPaused = (value: boolean) => {
  paused.value = value
}
const feedTimer = window.setInterval(() => {
  if (paused.value) return
  const first = feeds.value.shift()
  if (first) feeds.value.push(first)
}, 2400)

/* 顶部时间轴流光进度 */
const scanProgress = ref(0)
const scanTimer = window.setInterval(() => {
  scanProgress.value = (scanProgress.value + 0.8) % 100
}, 60)

const liveStatsTimer = window.setInterval(() => {
  kpi.value[1].value = Math.max(240, kpi.value[1].value + Math.round((Math.random() - 0.5) * 6))
  kpi.value[2].value = Math.max(10000, kpi.value[2].value + Math.round((Math.random() - 0.45) * 80))
}, 3600)

onUnmounted(() => {
  window.clearInterval(feedTimer)
  window.clearInterval(scanTimer)
  window.clearInterval(liveStatsTimer)
})
</script>

<template>
  <div class="bigscreen">
    <div
      class="bigscreen__stage"
      :style="{ transform: `translate(-50%, -50%) scale(${scale})` }"
    >
      <!-- 顶部标题栏 -->
      <header class="screen-head">
        <div class="screen-head__side">
          <span class="screen-head__date">{{ dateText }}</span>
          <span class="screen-head__weather">
            <el-icon><Sunny /></el-icon>
            成都 26℃ 空气优
          </span>
        </div>

        <div class="screen-head__main">
          <h1>智联物流管理平台 · 全国物流实时监控大屏</h1>
          <p>ZHI LIAN LOGISTICS · REAL-TIME MONITORING CENTER</p>
          <div class="screen-head__scan">
            <i :style="{ left: `${scanProgress}%` }"></i>
          </div>
        </div>

        <div class="screen-head__side screen-head__side--right">
          <span class="screen-head__time num-font">{{ timeText }}</span>
          <button class="screen-back" @click="back">
            <el-icon><Back /></el-icon>
            返回后台
          </button>
        </div>
      </header>

      <!-- KPI 指标条 -->
      <div class="kpi-bar">
        <div v-for="(item, index) in kpi" :key="item.label" class="kpi-item">
          <span class="kpi-item__icon"><el-icon><component :is="item.icon" /></el-icon></span>
          <div>
            <p>{{ item.label }}</p>
            <strong class="num-font">
              {{ Number(kpiDisplay[index].display.value).toLocaleString() }}
              <small>{{ item.unit }}</small>
            </strong>
          </div>
        </div>
      </div>

      <!-- 主体三栏 -->
      <main class="screen-grid">
        <!-- 左栏 -->
        <div class="screen-col">
          <ScreenPanel title="城市订单排行" sub="TOP 10" height="300px">
            <div ref="rankEl" class="chart-fill"></div>
          </ScreenPanel>

          <ScreenPanel title="快件状态构成" sub="STATUS" height="290px">
            <div ref="pieEl" class="chart-fill"></div>
          </ScreenPanel>

          <ScreenPanel title="节点运力分布" sub="NODES" height="290px">
            <div class="node-list">
              <div v-for="node in mapNodes.slice(0, 5)" :key="node.id" class="node-row">
                <span class="node-row__dot" :style="{ background: NODE_TYPE_MAP[node.type].color }"></span>
                <span class="node-row__name">{{ node.name }}</span>
                <span class="node-row__val num-font">{{ node.vehicles }} 辆</span>
                <div class="node-row__bar">
                  <i :style="{ width: `${node.load}%` }"></i>
                </div>
                <em class="num-font">{{ node.load }}%</em>
              </div>
            </div>
          </ScreenPanel>
        </div>

        <!-- 中栏 -->
        <div class="screen-col screen-col--center">
          <ScreenPanel title="全国物流网络实时态势" sub="CHINA LOGISTICS NETWORK" height="640px">
            <template #extra>
              <span class="map-live"><i></i>实时刷新</span>
            </template>
            <div class="map-area">
              <ChinaLogisticsMap ref="mapRef" @select="(node) => (activeNodeName = node.name)" />

              <div class="map-detail">
                <h4>{{ activeNode.name }}</h4>
                <p>{{ activeNode.area }}</p>
                <div class="map-detail__grid">
                  <div>
                    <span>当前车辆</span>
                    <strong class="num-font">{{ activeNode.vehicles }}</strong>
                  </div>
                  <div>
                    <span>处理订单</span>
                    <strong class="num-font">{{ activeNode.orders }}</strong>
                  </div>
                  <div>
                    <span>节点负荷</span>
                    <strong class="num-font">{{ activeNode.load }}%</strong>
                  </div>
                </div>
              </div>
            </div>
          </ScreenPanel>

          <ScreenPanel title="实时物流动态" sub="LIVE FEED" height="240px">
            <div class="screen-feeds" @mouseenter="setPaused(true)" @mouseleave="setPaused(false)">
              <transition-group name="feed" tag="div">
                <div v-for="item in feeds" :key="`${item.time}-${item.text}`" class="screen-feed">
                  <span class="screen-feed__time num-font">{{ item.time }}</span>
                  <span class="screen-feed__city">{{ item.city }}</span>
                  <span class="screen-feed__text">{{ item.text }}</span>
                </div>
              </transition-group>
            </div>
          </ScreenPanel>
        </div>

        <!-- 右栏 -->
        <div class="screen-col">
          <ScreenPanel title="配送趋势曲线" sub="24H TREND" height="300px">
            <div ref="trendEl" class="chart-fill"></div>
          </ScreenPanel>

          <ScreenPanel title="异常预警中心" sub="ALERT" height="290px">
            <template #extra>
              <span class="alert-count num-font">{{ warnings.length }}</span>
            </template>
            <div class="warn-list">
              <div
                v-for="item in warnings"
                :key="item.id"
                class="warn-row"
                :style="{ '--warn-color': EXCEPTION_LEVEL_MAP[item.level].color }"
              >
                <span class="warn-row__level">{{ EXCEPTION_LEVEL_MAP[item.level].label }}</span>
                <div class="warn-row__body">
                  <strong>{{ item.type }}</strong>
                  <p>{{ item.location }}</p>
                </div>
                <span class="warn-row__time num-font">{{ item.time.slice(11) }}</span>
              </div>
            </div>
          </ScreenPanel>

          <ScreenPanel title="AI 智能调度建议" sub="AI ADVICE" height="290px">
            <div class="advice-list">
              <div class="advice-row">
                <span class="advice-row__tag">高</span>
                <p>晚高峰 17:30-19:30 高新区运力缺口 80 件，建议增派 12 名机动快递员。</p>
              </div>
              <div class="advice-row">
                <span class="advice-row__tag advice-row__tag--mid">中</span>
                <p>广州华南分拨中心负荷 88%，建议分流 180 件至佛山二级分拨中心。</p>
              </div>
              <div class="advice-row">
                <span class="advice-row__tag advice-row__tag--mid">中</span>
                <p>西安节点负荷 93%，明日早班建议增派 2 条干线班次。</p>
              </div>
              <div class="advice-row">
                <span class="advice-row__tag advice-row__tag--low">低</span>
                <p>机场高速交通管制，建议启用自动重算最短路径，无需人工干预。</p>
              </div>
              <div class="advice-row">
                <span class="advice-row__tag advice-row__tag--low">低</span>
                <p>成都西部短时强降雨，建议提前推送延误说明并启用驿站暂存。</p>
              </div>
            </div>
          </ScreenPanel>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.bigscreen {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: radial-gradient(1200px 700px at 50% -10%, rgba(40, 127, 145, 0.16) 0%, rgba(0, 0, 0, 0) 62%),
    radial-gradient(900px 600px at 6% 100%, rgba(196, 227, 230, 0.1) 0%, rgba(0, 0, 0, 0) 60%),
    linear-gradient(180deg, #16100a 0%, #0a0705 100%);
}

.bigscreen::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(143, 200, 208, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(143, 200, 208, 0.05) 1px, transparent 1px);
  background-size: 60px 60px;
  pointer-events: none;
}

.bigscreen__stage {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 1920px;
  height: 1080px;
  transform-origin: center center;
  display: flex;
  flex-direction: column;
  padding: 16px 22px 20px;
  gap: 14px;
  color: #ffe9d2;
}

/* 顶部 */
.screen-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88px;
  padding: 0 6px;
  flex-shrink: 0;
}

.screen-head::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(143, 200, 208, 0.65), transparent);
}

.screen-head__side {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: rgba(255, 220, 190, 0.72);
  min-width: 240px;
}

.screen-head__side--right {
  align-items: flex-end;
}

.screen-head__weather {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(196, 227, 230, 0.9);
}

.screen-head__main {
  position: relative;
  flex: 1;
  text-align: center;
}

.screen-head__main h1 {
  font-size: 34px;
  font-weight: 800;
  letter-spacing: 5px;
  background: linear-gradient(180deg, #fff6e6 0%, #ffc078 55%, #55a5b3 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 0 34px rgba(40, 127, 145, 0.4);
}

.screen-head__main p {
  margin-top: 5px;
  font-size: 11px;
  letter-spacing: 3.6px;
  color: rgba(255, 190, 140, 0.5);
}

.screen-head__scan {
  position: relative;
  height: 2px;
  margin-top: 10px;
  background: rgba(143, 200, 208, 0.16);
  overflow: hidden;
}

.screen-head__scan i {
  position: absolute;
  top: 0;
  width: 160px;
  height: 100%;
  background: linear-gradient(90deg, transparent, #ffc078, transparent);
  transition: left 0.06s linear;
}

.screen-head__time {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #ffc078;
  text-shadow: 0 0 20px rgba(40, 127, 145, 0.6);
}

.screen-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border-radius: 99px;
  border: 1px solid rgba(143, 200, 208, 0.45);
  background: rgba(40, 127, 145, 0.12);
  color: #ffc078;
  font-size: 12.5px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.26s ease;
}

.screen-back:hover {
  background: linear-gradient(135deg, #8fc8d0, #55a5b3);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 10px 24px rgba(85, 165, 179, 0.4);
}

/* KPI */
.kpi-bar {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
  flex-shrink: 0;
}

.kpi-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: linear-gradient(140deg, rgba(40, 127, 145, 0.14), rgba(20, 14, 10, 0.7));
  border: 1px solid rgba(143, 200, 208, 0.22);
}

.kpi-item__icon {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 19px;
  color: #2b1a0c;
  background: linear-gradient(135deg, #c4e3e6, #ff9a2b);
  box-shadow: 0 8px 18px rgba(143, 200, 208, 0.34);
}

.kpi-item p {
  font-size: 12px;
  color: rgba(255, 220, 190, 0.75);
}

.kpi-item strong {
  display: block;
  margin-top: 2px;
  font-size: 24px;
  font-weight: 800;
  color: #ffd9a8;
  letter-spacing: 0.5px;
}

.kpi-item small {
  margin-left: 3px;
  font-size: 11px;
  color: rgba(196, 227, 230, 0.7);
  font-weight: 500;
}

/* 栅格 */
.screen-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 440px 1fr 440px;
  gap: 14px;
}

.screen-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
}

.screen-col--center {
  min-width: 0;
}

.chart-fill {
  width: 100%;
  height: 100%;
}

/* 节点列表 */
.node-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  justify-content: center;
}

.node-row {
  display: grid;
  grid-template-columns: 9px 1fr 52px 1fr 34px;
  align-items: center;
  gap: 9px;
  font-size: 11.5px;
  color: rgba(255, 220, 190, 0.85);
}

.node-row__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-shadow: 0 0 8px currentColor;
}

.node-row__name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-row__val {
  color: #ffd9a8;
  font-weight: 700;
}

.node-row__bar {
  height: 5px;
  border-radius: 99px;
  background: rgba(143, 200, 208, 0.16);
  overflow: hidden;
}

.node-row__bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #c4e3e6, #55a5b3);
}

.node-row em {
  font-style: normal;
  font-weight: 700;
  color: #8fc8d0;
  text-align: right;
}

/* 地图 */
.map-area {
  position: relative;
  height: 100%;
}

.map-detail {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 210px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(24, 16, 11, 0.82);
  border: 1px solid rgba(143, 200, 208, 0.32);
  backdrop-filter: blur(8px);
}

.map-detail h4 {
  font-size: 13.5px;
  color: #ffd9a8;
}

.map-detail p {
  margin-top: 4px;
  font-size: 11px;
  color: rgba(255, 220, 190, 0.6);
}

.map-detail__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.map-detail__grid span {
  display: block;
  font-size: 10px;
  color: rgba(255, 220, 190, 0.55);
}

.map-detail__grid strong {
  display: block;
  margin-top: 2px;
  font-size: 16px;
  color: #8fc8d0;
}

.map-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #7fe0b0;
}

.map-live i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #7fe0b0;
  box-shadow: 0 0 8px #7fe0b0;
  animation: dotBlink 1.4s infinite;
}

@keyframes dotBlink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.2;
  }
}

/* 实时动态 */
.screen-feeds {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.screen-feed {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 11px;
  border-radius: 8px;
  background: rgba(143, 200, 208, 0.07);
  border-left: 2px solid rgba(143, 200, 208, 0.5);
  font-size: 12px;
  color: rgba(255, 226, 200, 0.86);
}

.screen-feed__time {
  color: #8fc8d0;
  font-weight: 700;
}

.screen-feed__city {
  padding: 1px 8px;
  border-radius: 99px;
  font-size: 10.5px;
  color: #2b1a0c;
  background: linear-gradient(135deg, #c4e3e6, #ff9a2b);
}

.screen-feed__text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feed-move {
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.feed-enter-active,
.feed-leave-active {
  transition: all 0.45s ease;
}

.feed-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}

.feed-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

/* 预警 */
.alert-count {
  min-width: 24px;
  height: 22px;
  padding: 0 8px;
  border-radius: 99px;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 800;
  color: #2b1a0c;
  background: linear-gradient(135deg, #c4e3e6, #ff9a2b);
}

.warn-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  height: 100%;
  overflow: hidden;
}

.warn-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.03);
  border-left: 3px solid var(--warn-color);
}

.warn-row__level {
  flex-shrink: 0;
  padding: 2px 9px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 700;
  color: #2b1a0c;
  background: var(--warn-color);
}

.warn-row__body {
  flex: 1;
  min-width: 0;
}

.warn-row__body strong {
  display: block;
  font-size: 12.5px;
  color: #ffe9d2;
}

.warn-row__body p {
  margin-top: 3px;
  font-size: 10.5px;
  color: rgba(255, 220, 190, 0.55);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.warn-row__time {
  font-size: 11px;
  color: rgba(196, 227, 230, 0.8);
}

/* AI 建议 */
.advice-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  height: 100%;
  overflow: hidden;
}

.advice-row {
  display: flex;
  gap: 9px;
  padding: 9px 11px;
  border-radius: 9px;
  background: rgba(143, 200, 208, 0.06);
  font-size: 11.5px;
  line-height: 1.62;
  color: rgba(255, 226, 200, 0.82);
}

.advice-row__tag {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 800;
  color: #2b1a0c;
  background: #f4553d;
}

.advice-row__tag--mid {
  background: #ffb020;
}

.advice-row__tag--low {
  background: #4a8cf7;
}
</style>
