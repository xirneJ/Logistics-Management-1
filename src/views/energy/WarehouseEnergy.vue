<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { warehouseEnergySeries } from '@/data/coldchain'

const biz = useBizStore()

const filters = reactive({ warehouse: 'ALL', range: '7d', deviceType: 'ALL' })

const seriesOf = (whId: string) =>
  warehouseEnergySeries.filter((s) => (filters.warehouse === 'ALL' ? true : s.warehouseId === whId))

/* 折线：时间趋势 */
const lineEl = ref<HTMLDivElement>()
useECharts(lineEl, () => {
  const targets = filters.warehouse === 'ALL' ? warehouseEnergySeries : seriesOf(filters.warehouse)
  const names = targets.map((s) => s.name)
  return {
    grid: { left: 56, right: 20, top: 42, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { data: names, top: 2, textStyle: { fontSize: 10 } },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value', name: 'kWh' },
    series: targets.map((s, i) => ({
      name: s.name, type: 'line', smooth: true, data: s.daily,
      lineStyle: { color: ['#287f91', '#55a5b3', '#8fc8d0', '#2fb37a', '#b07c10'][i % 5] },
      itemStyle: { color: ['#287f91', '#55a5b3', '#8fc8d0', '#2fb37a', '#b07c10'][i % 5] }
    }))
  }
})

/* 柱状：设备类型能耗 */
const barEl = ref<HTMLDivElement>()
useECharts(barEl, () => {
  const typeRatio: Record<string, number> = { '制冷机组': 0.52, '冷凝机组': 0.18, '冷风机': 0.16, '储能机组': 0.08, '照明及其他': 0.06 }
  const total = (filters.warehouse === 'ALL' ? warehouseEnergySeries : seriesOf(filters.warehouse)).reduce((a, s) => a + s.daily[6], 0)
  return {
    grid: { left: 60, right: 24, top: 36, bottom: 40 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: Object.keys(typeRatio), axisLabel: { fontSize: 10, interval: 0, rotate: 14 } },
    yAxis: { type: 'value', name: 'kWh' },
    series: [{
      type: 'bar',
      data: Object.values(typeRatio).map((r) => Math.round(total * r)),
      barWidth: 30,
      itemStyle: { borderRadius: [6, 6, 0, 0], color: '#55a5b3' }
    }]
  }
})

/* 排名表 */
const rankTable = computed(() =>
  [...warehouseEnergySeries]
    .filter((s) => filters.warehouse === 'ALL' || s.warehouseId === filters.warehouse)
    .sort((a, b) => b.daily[6] - a.daily[6])
    .map((s, i) => {
      const wh = biz.warehouses.find((w) => w.id === s.warehouseId)
      const perPallet = wh ? (s.daily[6] / wh.usedPallets).toFixed(2) : '—'
      return { rank: i + 1, name: s.name, today: s.daily[6], week: s.daily.reduce((a, b) => a + b), perPallet, mom: `${(((s.daily[6] - s.daily[5]) / s.daily[5]) * 100).toFixed(1)}%` }
    })
)
</script>

<template>
  <div class="page">
    <PageHero title="仓库能耗" desc="按仓库、时间范围与设备类型查看能耗明细（模拟数据）">
      <template #actions>
        <el-select v-model="filters.warehouse" class="f">
          <el-option label="全部仓库" value="ALL" />
          <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
        </el-select>
        <el-select v-model="filters.range" class="f">
          <el-option label="近 7 日" value="7d" />
          <el-option label="近 30 日" value="30d" />
          <el-option label="今日" value="today" />
        </el-select>
        <el-select v-model="filters.deviceType" class="f">
          <el-option label="全部设备" value="ALL" />
          <el-option v-for="t in ['制冷机组','冷凝机组','冷风机','储能机组']" :key="t" :label="t" :value="t" />
        </el-select>
      </template>
    </PageHero>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">能耗时间趋势</h3>
        <div ref="lineEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">设备类型能耗分布（今日）</h3>
        <div ref="barEl" class="chart" />
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">仓库能耗排名</h3>
      <el-table :data="rankTable" size="small">
        <el-table-column label="排名" width="70">
          <template #default="{ row }">
            <span class="rank" :class="`rank--${row.rank}`">{{ row.rank }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="仓库" min-width="160" />
        <el-table-column prop="today" label="今日能耗(kWh)" width="130" />
        <el-table-column prop="week" label="近 7 日累计(kWh)" width="150" />
        <el-table-column prop="perPallet" label="单托盘能耗(kWh)" width="140" />
        <el-table-column label="环比" width="90">
          <template #default="{ row }">
            <span :style="{ color: row.mom.startsWith('-') ? 'var(--accent-green)' : 'var(--accent-amber)' }">{{ row.mom }}</span>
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

.f { width: 160px; }

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart { width: 100%; height: 280px; }

.rank {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: #b0bec5;
}

.rank--1 { background: #287f91; }
.rank--2 { background: #55a5b3; }
.rank--3 { background: #8fc8d0; }
</style>
