<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { kpiHistory } from '@/data/coldchain'

const biz = useBizStore()

/* 履约趋势 */
const trendEl = ref<HTMLDivElement>()
useECharts(trendEl, () => ({
  grid: { left: 44, right: 16, top: 42, bottom: 28 },
  tooltip: { trigger: 'axis' },
  legend: { data: ['订单量', '完成量', '准时率%'], top: 2, textStyle: { fontSize: 11 } },
  xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
  yAxis: [{ type: 'value', name: '单' }, { type: 'value', name: '%', position: 'right', max: 100 }],
  series: [
    { name: '订单量', type: 'bar', data: kpiHistory.orders7d, barWidth: 18, itemStyle: { borderRadius: [5, 5, 0, 0], color: '#8fc8d0' } },
    { name: '完成量', type: 'bar', data: kpiHistory.done7d, barWidth: 18, itemStyle: { borderRadius: [5, 5, 0, 0], color: '#55a5b3' } },
    { name: '准时率%', type: 'line', yAxisIndex: 1, smooth: true, data: kpiHistory.onTime7d, lineStyle: { color: '#287f91' }, itemStyle: { color: '#287f91' } }
  ]
}))

/* 任务状态分布 */
const statusEl = ref<HTMLDivElement>()
useECharts(statusEl, () => {
  const counts: Record<string, number> = {}
  biz.tasks.forEach((t) => { counts[t.status] = (counts[t.status] ?? 0) + 1 })
  const colors: Record<string, string> = { '待分配': '#ffb020', '待执行': '#8fc8d0', '配送中': '#55a5b3', '已签收': '#2fb37a', '已取消': '#b0bec5' }
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie', radius: ['42%', '68%'], center: ['50%', '44%'],
      data: Object.entries(counts).map(([name, value]) => ({ name, value, itemStyle: { color: colors[name] } })),
      label: { fontSize: 11 }
    }]
  }
})

/* 线路时效 */
const routeStats = computed(() => biz.routes.map((r) => ({
  ...r,
  onTime: Number((92 + (r.status === '畅通' ? 5 : r.status === '缓行' ? -3 : -12)).toFixed(1)),
  taskCount: biz.tasks.filter((t) => t.from.includes(r.from.slice(0, 4)) || t.to === r.to).length
})))

const taskTag: Record<string, string> = { '待分配': 'warning', '待执行': 'info', '配送中': 'primary', '已签收': 'success', '已取消': 'info' }
</script>

<template>
  <div class="page">
    <PageHero title="运输履约分析" desc="订单履约趋势、任务状态分布与线路时效（模拟数据）" />

    <section class="metrics">
      <div class="panel metric"><i>近 7 日订单</i><b>{{ kpiHistory.orders7d.reduce((a, b) => a + b, 0) }}</b></div>
      <div class="panel metric"><i>近 7 日完成</i><b>{{ kpiHistory.done7d.reduce((a, b) => a + b, 0) }}</b></div>
      <div class="panel metric"><i>当前准时率</i><b>{{ kpiHistory.onTime7d[6] }}%</b></div>
      <div class="panel metric"><i>在途任务</i><b>{{ biz.tasks.filter((t) => t.status === '配送中').length }}</b></div>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">近 7 日履约趋势</h3>
        <div ref="trendEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">配送任务状态分布</h3>
        <div ref="statusEl" class="chart" />
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">运输线路时效与状态</h3>
      <el-table :data="routeStats" size="small">
        <el-table-column prop="id" label="线路" width="80" />
        <el-table-column prop="from" label="起点" min-width="140" show-overflow-tooltip />
        <el-table-column label="途经" min-width="140">
          <template #default="{ row }">{{ row.via.join(' / ') }}</template>
        </el-table-column>
        <el-table-column prop="to" label="目的地" min-width="140" show-overflow-tooltip />
        <el-table-column prop="distanceKm" label="里程(km)" width="90" />
        <el-table-column prop="hours" label="时长(h)" width="85" />
        <el-table-column prop="taskCount" label="关联任务" width="85" />
        <el-table-column label="准时率" width="90">
          <template #default="{ row }">
            <span :style="{ color: row.onTime >= 90 ? 'var(--accent-green)' : 'var(--accent-amber)' }">{{ row.onTime }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="路况" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '畅通' ? 'success' : row.status === '缓行' ? 'warning' : 'danger'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <section class="panel block">
      <h3 class="block-title">今日任务明细</h3>
      <el-table :data="biz.tasks" size="small">
        <el-table-column prop="id" label="任务号" width="110" />
        <el-table-column prop="orderId" label="关联订单" width="110" />
        <el-table-column label="配送员" width="90">
          <template #default="{ row }">{{ biz.driverName(row.driverId) }}</template>
        </el-table-column>
        <el-table-column prop="from" label="起点" min-width="150" show-overflow-tooltip />
        <el-table-column prop="to" label="目的地" min-width="150" show-overflow-tooltip />
        <el-table-column prop="eta" label="预计到达" width="150" />
        <el-table-column label="进度" width="130">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :stroke-width="8" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="taskTag[row.status]">{{ row.status }}</el-tag>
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
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.metric {
  padding: 16px 20px;
  text-align: center;
}

.metric i {
  display: block;
  font-style: normal;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.metric b {
  font-size: 24px;
  color: var(--brand-primary-dark);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart { width: 100%; height: 280px; }
</style>
