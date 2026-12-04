<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { warehouseEnergySeries, solarSeries, kpiHistory } from '@/data/coldchain'

const biz = useBizStore()

const todayTotal = computed(() => warehouseEnergySeries.reduce((a, s) => a + s.daily[6], 0))
const yesterdayTotal = computed(() => warehouseEnergySeries.reduce((a, s) => a + s.daily[5], 0))

const metrics = computed(() => [
  { label: '今日总用电量', value: `${todayTotal.value.toLocaleString()} kWh`, sub: `环比 ${yesterdayTotal.value ? (((todayTotal.value - yesterdayTotal.value) / yesterdayTotal.value) * 100).toFixed(1) : 0}%` },
  { label: '冷库制冷能耗', value: `${Math.round(todayTotal.value * 0.62).toLocaleString()} kWh`, sub: '约占总能耗 62%' },
  { label: '光伏发电量', value: `${solarSeries[6].toLocaleString()} kWh`, sub: '屋顶光伏模拟值' },
  { label: '储能放电量', value: '1,240 kWh', sub: '峰时放电 · 模拟' },
  { label: '充电设施使用量', value: '486 kWh', sub: '新能源冷链车充电' },
  { label: '单位订单能耗', value: `${kpiHistory.energyPerOrder7d[6]} kWh/单`, sub: '总能耗 ÷ 完成订单' }
])

/* 仓库能耗排名 */
const rankEl = ref<HTMLDivElement>()
useECharts(rankEl, () => ({
  grid: { left: 60, right: 24, top: 30, bottom: 40 },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'value', name: 'kWh' },
  yAxis: { type: 'category', data: [...warehouseEnergySeries].sort((a, b) => a.daily[6] - b.daily[6]).map((s) => s.name), axisLabel: { fontSize: 11 } },
  series: [{
    type: 'bar',
    data: [...warehouseEnergySeries].sort((a, b) => a.daily[6] - b.daily[6]).map((s) => s.daily[6]),
    barWidth: 18,
    itemStyle: { borderRadius: [0, 6, 6, 0], color: '#55a5b3' },
    label: { show: true, position: 'right', fontSize: 10 }
  }]
}))

/* 7 日能耗与光伏 */
const trendEl = ref<HTMLDivElement>()
useECharts(trendEl, () => {
  const total = warehouseEnergySeries.reduce<number[]>((acc, s) => acc.map((v, i) => v + s.daily[i]), [])
  return {
    grid: { left: 56, right: 20, top: 42, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['总用电', '光伏发电', '储能放电'], top: 2, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value', name: 'kWh' },
    series: [
      { name: '总用电', type: 'line', smooth: true, data: total, lineStyle: { color: '#287f91' }, itemStyle: { color: '#287f91' }, areaStyle: { color: 'rgba(40,127,145,0.12)' } },
      { name: '光伏发电', type: 'bar', data: solarSeries, itemStyle: { color: '#8fc8d0', borderRadius: [4, 4, 0, 0] }, barWidth: 16 },
      { name: '储能放电', type: 'line', smooth: true, data: [980, 1050, 1100, 1020, 1180, 1210, 1240], lineStyle: { color: '#2fb37a', type: 'dashed' }, itemStyle: { color: '#2fb37a' } }
    ]
  }
})
</script>

<template>
  <div class="page">
    <PageHero title="能源总览" desc="冷链园区总用电、制冷能耗、光伏储能与充电设施总览（模拟数据）" />

    <section class="metrics">
      <div v-for="m in metrics" :key="m.label" class="panel m-card">
        <i>{{ m.label }}</i>
        <b>{{ m.value }}</b>
        <span>{{ m.sub }}</span>
      </div>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">仓库能耗排名（今日）</h3>
        <div ref="rankEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">近 7 日能源趋势</h3>
        <div ref="trendEl" class="chart" />
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">制冷设备运行概览</h3>
      <el-table :data="biz.energyDevices" size="small">
        <el-table-column prop="id" label="设备编号" width="90" />
        <el-table-column prop="name" label="设备名称" min-width="150" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column label="所属仓库" width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="powerKw" label="功率(kW)" width="90" />
        <el-table-column prop="todayKwh" label="今日能耗(kWh)" width="120" />
        <el-table-column prop="cop" label="COP" width="70" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '运行中' ? 'success' : row.status === '待机' ? 'info' : 'danger'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<style scoped>
.page {
  height: 100%;
  overflow-y: auto;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.block { padding: 18px 20px; }
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 12px; }

.metrics {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px;
}

.m-card { padding: 14px 16px; }

.m-card i {
  display: block;
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.m-card b {
  display: block;
  font-size: 16px;
  color: var(--brand-primary-dark);
  margin-bottom: 4px;
}

.m-card span {
  font-size: 10.5px;
  color: var(--text-muted);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart { width: 100%; height: 280px; }

@media (max-width: 1500px) {
  .metrics { grid-template-columns: repeat(3, 1fr); }
}
</style>
