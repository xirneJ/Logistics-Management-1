<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBizStore } from '@/stores/biz'
import { useAppStore } from '@/stores/app'
import { useECharts } from '@/composables/useECharts'
import StatCard from '@/components/common/StatCard.vue'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneShort, tempZoneLabel, type TempZone } from '@/types/coldchain'
import { warehouseEnergySeries, solarSeries, carbonSeries } from '@/data/coldchain'
import type { StatItem } from '@/types'

const router = useRouter()
const biz = useBizStore()
const appStore = useAppStore()

const chartVersion = ref(0)

/* ---------------- 核心指标（环比有历史支撑） ---------------- */
const kpi = biz.kpis
const statList = computed<StatItem[]>(() => [
  { key: 'orders', label: '今日订单总量', value: kpi.orders.value, unit: '单', compare: kpi.orders.compare, icon: 'Tickets', gradient: 'var(--brand-gradient)', trend: kpi.orders.trend, tip: '含门店直送 / 干线 / 共配订单' },
  { key: 'done', label: '今日完成订单', value: kpi.done.value, unit: '单', compare: kpi.done.compare, icon: 'CircleCheck', gradient: 'linear-gradient(135deg,#8fc8d0,#2fb37a)', trend: kpi.done.trend, tip: '已签收且温控达标' },
  { key: 'stock', label: '当前库存总量', value: kpi.stock.value, unit: '件', compare: kpi.stock.compare, icon: 'Box', gradient: 'var(--brand-gradient)', trend: kpi.stock.trend, tip: '五仓合计可用库存' },
  { key: 'util', label: '仓储库容利用率', value: kpi.util.value, unit: '%', compare: kpi.util.compare, icon: 'Histogram', gradient: 'linear-gradient(135deg,#8fc8d0,#287f91)', trend: kpi.util.trend, tip: '托盘口径 · 近 7 日走势' },
  { key: 'onroad', label: '在途车辆', value: kpi.onroad.value, unit: '辆', compare: kpi.onroad.compare, icon: 'Van', gradient: 'linear-gradient(135deg,#c4e3e6,#55a5b3)', trend: kpi.onroad.trend, tip: '冷链车在途实时数' },
  { key: 'onTime', label: '配送准时率', value: kpi.onTime.value, unit: '%', compare: kpi.onTime.compare, icon: 'Timer', gradient: 'linear-gradient(135deg,#8fc8d0,#2fb37a)', trend: kpi.onTime.trend, tip: '签到时间 ≤ 预约 15 分钟' },
  { key: 'exception', label: '待处理异常', value: kpi.exceptions.value, unit: '件', compare: kpi.exceptions.compare, icon: 'WarningFilled', gradient: 'linear-gradient(135deg,#c4e3e6,#f4553d)', trend: kpi.exceptions.trend, tip: '异常中心未关闭事件' },
  { key: 'energy', label: '单位订单能耗', value: kpi.energyPerOrder.value, unit: 'kWh/单', compare: kpi.energyPerOrder.compare, icon: 'Lightning', gradient: 'linear-gradient(135deg,#8fc8d0,#55a5b3)', trend: kpi.energyPerOrder.trend, tip: '总能耗 ÷ 完成订单（估算）' }
])

/* ---------------- 仓储运营态势 ---------------- */
const goWarehouse = (id: string) => router.push({ path: '/warehouse-analysis', query: { wh: id } })

/* ---------------- 运输运营态势 ---------------- */
const onRoadVehicles = computed(() => biz.vehicles.filter((v) => v.status === 'delivering'))
const pendingTasks = computed(() => biz.tasks.filter((t) => t.status === '待分配' || t.status === '待执行'))
const deliveringOrders = computed(() => biz.orders.filter((o) => o.status === '运输中'))
const delayRisk = computed(() => biz.tasks.filter((t) => t.status !== '已签收' && t.status !== '已取消').slice(0, 3))
const vehicleUtil = computed(() => {
  const total = biz.vehicles.length
  const busy = biz.vehicles.filter((v) => v.status === 'delivering').length
  return Number(((busy / total) * 100).toFixed(1))
})

/* ---------------- 冷链与绿色运营 ---------------- */
const tempZoneData = computed(() => {
  const zones: TempZone[] = ['cold', 'frozen', 'deep', 'constant', 'normal']
  return zones.map((z) => ({
    zone: z,
    label: tempZoneShort[z],
    qty: biz.stocks.filter((s) => s.tempZone === z).reduce((a, s) => a + s.available, 0)
  }))
})
const tempAbnormalCount = computed(() => biz.exceptions.filter((e) => e.type === '温控超限' && e.status !== '已关闭').length)

const tempChartEl = ref<HTMLDivElement>()
useECharts(tempChartEl, () => ({
  grid: { left: 42, right: 16, top: 36, bottom: 28 },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: tempZoneData.value.map((t) => t.label), axisLabel: { fontSize: 11 } },
  yAxis: { type: 'value', name: '库存(件)' },
  series: [{
    type: 'bar', data: tempZoneData.value.map((t) => t.qty), barWidth: 22,
    itemStyle: { borderRadius: [6, 6, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#55a5b3' }, { offset: 1, color: '#c4e3e6' }] } }
  }]
}))

const energyChartEl = ref<HTMLDivElement>()
useECharts(energyChartEl, () => {
  const days = ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天']
  const total = warehouseEnergySeries.reduce<number[]>((acc, s) => s.daily.map((v, i) => (acc[i] ?? 0) + v), [])
  return {
    grid: { left: 46, right: 46, top: 36, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['冷链总能耗(kWh)', '光伏发电(kWh)'], top: 2, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: days, axisLabel: { fontSize: 10 } },
    yAxis: [
      { type: 'value', name: 'kWh' },
      { type: 'value', name: 'tCO₂e', position: 'right' }
    ],
    series: [
      { name: '冷链总能耗(kWh)', type: 'line', smooth: true, data: total, lineStyle: { color: '#287f91' }, itemStyle: { color: '#287f91' }, areaStyle: { color: 'rgba(85,165,179,0.14)' } },
      { name: '光伏发电(kWh)', type: 'line', smooth: true, data: solarSeries, lineStyle: { color: '#2fb37a', type: 'dashed' }, itemStyle: { color: '#2fb37a' } },
      { name: '碳排估算(tCO₂e)', type: 'line', smooth: true, yAxisIndex: 1, data: carbonSeries, lineStyle: { color: '#ffb020', type: 'dotted' }, itemStyle: { color: '#ffb020' } }
    ]
  }
})

/* ---------------- 运营待办 ---------------- */
const todos = computed(() => [
  { label: '待审核订单', value: biz.orders.filter((o) => o.status === '待审核').length, path: '/order-center', icon: 'Tickets' },
  { label: '待分配车辆任务', value: biz.tasks.filter((t) => t.status === '待分配').length, path: '/delivery-task', icon: 'Van' },
  { label: '待处理温控异常', value: tempAbnormalCount.value, path: '/exception-temp', icon: 'Warning' },
  { label: '待完成签收', value: biz.receipts.filter((r) => r.status === '待签收').length, path: '/e-receipt', icon: 'DocumentChecked' },
  { label: '待确认预约', value: biz.pickups.filter((p) => p.status === '待确认').length, path: '/pickup-appointment', icon: 'Calendar' }
])

const refresh = () => {
  chartVersion.value++
  appStore.syncNow()
}
</script>

<template>
  <div class="dash">
    <PageHero title="运营总览" desc="银犁冷链一体化运营核心指标 · 数据每 5 秒模拟同步（演示数据）">
      <template #actions>
        <el-button :icon="'Refresh'" @click="refresh">刷新数据</el-button>
        <el-button type="primary" :icon="'Monitor'" @click="router.push('/big-screen')">数字大屏</el-button>
      </template>
    </PageHero>

    <!-- 第一部分：核心指标 -->
    <section class="panel kpi-grid">
      <StatCard v-for="stat in statList" :key="stat.key" :stat="stat" />
    </section>

    <!-- 第二部分：仓储运营态势 -->
    <section class="panel block">
      <header class="block__head">
        <h3>仓储运营态势</h3>
        <span class="block__sub">五仓联动 · 点击仓库查看详情</span>
      </header>
      <div class="wh-grid">
        <button v-for="wh in biz.warehouses" :key="wh.id" class="wh-card" @click="goWarehouse(wh.id)">
          <div class="wh-card__top">
            <strong>{{ wh.name }}</strong>
            <el-tag size="small" :type="wh.util > 82 ? 'danger' : wh.util > 70 ? 'warning' : 'success'">{{ wh.util }}%</el-tag>
          </div>
          <el-progress :percentage="wh.util" :show-text="false" :stroke-width="8" :color="'#55a5b3'" />
          <div class="wh-card__row">
            <span>托盘 {{ wh.usedPallets.toLocaleString() }} / {{ wh.capacityPallets.toLocaleString() }}</span>
            <span>温区 {{ wh.tempZones.length }} 类</span>
          </div>
          <div class="wh-card__stats">
            <div><i>待入库</i><b>{{ wh.inboundPending }}</b></div>
            <div><i>待出库</i><b>{{ wh.outboundPending }}</b></div>
            <div><i>拣货进度</i><b>{{ wh.pickingProgress }}%</b></div>
            <div :class="{ 'is-warn': wh.alerts > 0 }"><i>预警</i><b>{{ wh.alerts }}</b></div>
            <div :class="{ 'is-warn': wh.nearExpiryBatches > 2 }"><i>临期批次</i><b>{{ wh.nearExpiryBatches }}</b></div>
          </div>
        </button>
      </div>
    </section>

    <!-- 第三部分：运输运营态势 -->
    <section class="dash-2col">
      <div class="panel block">
        <header class="block__head">
          <h3>运输运营态势</h3>
          <span class="block__sub">在途 {{ onRoadVehicles.length }} 辆 · 利用率 {{ vehicleUtil }}%</span>
        </header>
        <div class="trans-row">
          <div class="trans-metric"><i>在途车辆</i><b>{{ onRoadVehicles.length }}</b></div>
          <div class="trans-metric"><i>待调度任务</i><b>{{ pendingTasks.length }}</b></div>
          <div class="trans-metric"><i>配送中订单</i><b>{{ deliveringOrders.length }}</b></div>
          <div class="trans-metric is-warn"><i>预计延误</i><b>{{ delayRisk.length }}</b></div>
        </div>
        <el-table :data="onRoadVehicles" size="small" class="trans-table">
          <el-table-column prop="plate" label="车牌" width="110" />
          <el-table-column prop="model" label="车型" />
          <el-table-column prop="tempRange" label="温区范围" width="100" />
          <el-table-column label="当前任务" width="110">
            <template #default="{ row }">{{ row.currentTask }}</template>
          </el-table-column>
          <el-table-column label="状态">
            <template #default>
              <el-tag size="small" type="primary">配送中</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="panel block">
        <header class="block__head">
          <h3>配送路线与站点状态</h3>
          <span class="block__sub">西南干线 · 模拟路况</span>
        </header>
        <div class="route-list">
          <div v-for="r in biz.routes" :key="r.id" class="route-item">
            <div class="route-item__path">
              <strong>{{ r.from }}</strong>
              <span class="route-item__arrow">→</span>
              <strong>{{ r.to }}</strong>
            </div>
            <span class="route-item__meta">{{ r.distanceKm }}km · {{ r.hours }}h</span>
            <el-tag size="small" :type="r.status === '畅通' ? 'success' : r.status === '缓行' ? 'warning' : 'danger'">
              {{ r.status }}
            </el-tag>
          </div>
        </div>
      </div>
    </section>

    <!-- 第四部分：冷链与绿色运营 -->
    <section class="dash-2col">
      <div class="panel block">
        <header class="block__head">
          <h3>各温区货物数量</h3>
          <span class="block__sub">冷藏 / 冷冻 / 深冷 / 恒温 / 常温</span>
        </header>
        <div ref="tempChartEl" class="chart chart--sm" />
        <div class="zone-tags">
          <el-tag v-for="z in tempZoneData" :key="z.zone" size="small" effect="plain">
            {{ tempZoneLabel[z.zone] }}
          </el-tag>
        </div>
      </div>

      <div class="panel block">
        <header class="block__head">
          <h3>冷库能耗与绿色运营</h3>
          <span class="block__sub">能耗 / 光伏 / 碳排估算（模拟数据）</span>
        </header>
        <div ref="energyChartEl" class="chart chart--sm" />
        <div class="green-row">
          <div class="green-metric is-warn"><i>温控异常事件</i><b>{{ tempAbnormalCount }}</b></div>
          <div class="green-metric"><i>今日光伏发电</i><b>{{ solarSeries[6].toLocaleString() }} kWh</b></div>
          <div class="green-metric"><i>今日碳排估算</i><b>{{ carbonSeries[6] }} tCO₂e</b></div>
        </div>
      </div>
    </section>

    <!-- 第五部分：运营待办 -->
    <section class="panel block">
      <header class="block__head">
        <h3>运营待办</h3>
        <span class="block__sub">点击进入对应业务页面处理</span>
      </header>
      <div class="todo-grid">
        <button v-for="t in todos" :key="t.path" class="todo-item" @click="router.push(t.path)">
          <span class="todo-item__icon"><el-icon><component :is="t.icon" /></el-icon></span>
          <div class="todo-item__body">
            <b :class="{ 'is-zero': t.value === 0 }">{{ t.value }}</b>
            <i>{{ t.label }}</i>
          </div>
          <el-icon class="todo-item__arrow"><ArrowRight /></el-icon>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.dash {
  height: 100%;
  overflow-y: auto;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  padding: 16px;
}

.block {
  padding: 18px 20px;
}

.block__head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 14px;
}

.block__head h3 {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--text-title);
}

.block__sub {
  font-size: 11.5px;
  color: var(--text-muted);
}

/* 仓库卡片 */
.wh-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.wh-card {
  text-align: left;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  padding: 14px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.26s ease;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wh-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
  border-color: rgba(85, 165, 179, 0.5);
}

.wh-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.wh-card__top strong {
  font-size: 13px;
  color: var(--text-title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wh-card__row {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-secondary);
}

.wh-card__stats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  text-align: center;
}

.wh-card__stats i {
  display: block;
  font-style: normal;
  font-size: 10px;
  color: var(--text-muted);
}

.wh-card__stats b {
  font-size: 13px;
  color: var(--text-primary);
}

.wh-card__stats .is-warn b {
  color: var(--accent-amber);
}

/* 双栏 */
.dash-2col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.trans-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 14px;
}

.trans-metric {
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
  padding: 10px;
  text-align: center;
}

.trans-metric i {
  display: block;
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
}

.trans-metric b {
  font-size: 20px;
  color: var(--brand-primary-dark);
}

.trans-metric.is-warn b {
  color: var(--accent-amber);
}

.trans-table {
  margin-top: 2px;
}

.route-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.route-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
}

.route-item__path {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-title);
  min-width: 0;
  overflow: hidden;
}

.route-item__path strong {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}

.route-item__arrow {
  color: var(--brand-primary);
}

.route-item__meta {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
}

.chart {
  width: 100%;
}

.chart--sm {
  height: 240px;
}

.zone-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.green-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 10px;
}

.green-metric {
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
  padding: 10px;
  text-align: center;
}

.green-metric i {
  display: block;
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
}

.green-metric b {
  font-size: 15px;
  color: var(--brand-primary-dark);
}

.green-metric.is-warn b {
  color: var(--accent-red);
}

/* 待办 */
.todo-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.26s ease;
  text-align: left;
}

.todo-item:hover {
  transform: translateY(-3px);
  border-color: rgba(85, 165, 179, 0.5);
  box-shadow: var(--shadow-md);
}

.todo-item__icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 18px;
  color: #fff;
  background: var(--brand-gradient);
  flex-shrink: 0;
}

.todo-item__body b {
  display: block;
  font-size: 20px;
  color: var(--text-title);
  line-height: 1.1;
}

.todo-item__body b.is-zero {
  color: var(--text-muted);
}

.todo-item__body i {
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-secondary);
}

.todo-item__arrow {
  margin-left: auto;
  color: var(--text-muted);
}

@media (max-width: 1500px) {
  .kpi-grid { grid-template-columns: repeat(4, 1fr); }
  .wh-grid { grid-template-columns: repeat(3, 1fr); }
  .todo-grid { grid-template-columns: repeat(3, 1fr); }
}
</style>
