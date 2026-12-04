<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { warehouseEnergySeries, solarSeries, carbonSeries, kpiHistory } from '@/data/coldchain'
import { tempZoneShort, type TempZone } from '@/types/coldchain'

const biz = useBizStore()

/* 能耗结构 */
const mixEl = ref<HTMLDivElement>()
useECharts(mixEl, () => {
  const total = warehouseEnergySeries.reduce<number[]>((acc, s) => s.daily.map((v, i) => (acc[i] ?? 0) + v), [])
  return {
    grid: { left: 50, right: 20, top: 36, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['制冷能耗', '光伏发电'], top: 2, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value', name: 'kWh' },
    series: [
      { name: '制冷能耗', type: 'bar', stack: 'a', data: total.map((v) => Math.round(v * 0.62)), itemStyle: { color: '#287f91', borderRadius: [0, 0, 0, 0] } },
      { name: '光伏发电', type: 'line', smooth: true, data: solarSeries, lineStyle: { color: '#2fb37a' }, itemStyle: { color: '#2fb37a' } }
    ]
  }
})

/* 碳排趋势 */
const carbonEl = ref<HTMLDivElement>()
useECharts(carbonEl, () => ({
  grid: { left: 50, right: 20, top: 36, bottom: 28 },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
  yAxis: { type: 'value', name: 'tCO₂e' },
  series: [{
    type: 'line', smooth: true, data: carbonSeries,
    lineStyle: { color: '#55a5b3' }, itemStyle: { color: '#55a5b3' },
    areaStyle: { color: 'rgba(143,200,208,0.3)' }
  }]
}))

/* 各温区能耗 */
const zoneEl = ref<HTMLDivElement>()
useECharts(zoneEl, () => {
  const zones: TempZone[] = ['cold', 'frozen', 'deep', 'constant', 'normal']
  return {
    grid: { left: 50, right: 20, top: 30, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: zones.map((z) => tempZoneShort[z]) },
    yAxis: { type: 'value', name: 'kWh' },
    series: [{
      type: 'bar', barWidth: 30,
      data: [6200, 8900, 4200, 2100, 640],
      itemStyle: { borderRadius: [6, 6, 0, 0], color: '#55a5b3' }
    }]
  }
})

const tempAbnormal = computed(() => biz.exceptions.filter((e) => e.type === '温控超限'))
const greenMetrics = computed(() => [
  { label: '今日总用电量', value: `${warehouseEnergySeries.reduce((a, s) => a + s.daily[6], 0).toLocaleString()} kWh`, sub: '含制冷/照明/办公' },
  { label: '今日光伏发电', value: `${solarSeries[6].toLocaleString()} kWh`, sub: '屋顶光伏模拟值' },
  { label: '今日碳排估算', value: `${carbonSeries[6]} tCO₂e`, sub: '电网排放因子 0.5810 估算' },
  { label: '单位订单能耗', value: `${kpiHistory.energyPerOrder7d[6]} kWh/单`, sub: '总能耗 ÷ 完成订单' },
  { label: '温控异常事件', value: `${tempAbnormal.value.length} 件`, sub: `未关闭 ${tempAbnormal.value.filter((e) => e.status !== '已关闭').length} 件` },
  { label: '新能源车辆占比', value: `${Math.round((biz.vehicles.filter((v) => v.energy === '新能源').length / biz.vehicles.length) * 100)}%`, sub: `${biz.vehicles.filter((v) => v.energy === '新能源').length} / ${biz.vehicles.length} 辆` }
])
</script>

<template>
  <div class="page">
    <PageHero title="绿色运营分析" desc="冷链能耗、光伏绿电、碳排估算与温控质量综合分析（模拟数据，估算值非核验结果）" />

    <section class="green-metrics">
      <div v-for="m in greenMetrics" :key="m.label" class="panel gm-card">
        <i>{{ m.label }}</i>
        <b>{{ m.value }}</b>
        <span>{{ m.sub }}</span>
      </div>
    </section>

    <section class="three-col">
      <div class="panel block">
        <h3 class="block-title">能耗与光伏趋势</h3>
        <div ref="mixEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">碳排估算趋势</h3>
        <div ref="carbonEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">各温区能耗分布</h3>
        <div ref="zoneEl" class="chart" />
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">温控异常事件汇总</h3>
      <el-table :data="tempAbnormal" size="small">
        <el-table-column prop="id" label="事件编号" width="110" />
        <el-table-column label="关联对象" width="200">
          <template #default="{ row }">
            {{ [row.orderId, row.batchId, row.vehicleId].filter(Boolean).join(' · ') || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="time" label="发生时间" width="150" />
        <el-table-column prop="desc" label="描述" min-width="260" show-overflow-tooltip />
        <el-table-column label="等级" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.level === 'high' ? 'danger' : row.level === 'medium' ? 'warning' : 'info'">
              {{ row.level === 'high' ? '高' : row.level === 'medium' ? '中' : '低' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '已关闭' ? 'success' : 'danger'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!tempAbnormal.length" description="暂温控异常" :image-size="70" />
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

.green-metrics {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px;
}

.gm-card { padding: 14px 16px; }

.gm-card i {
  display: block;
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.gm-card b {
  display: block;
  font-size: 17px;
  color: var(--brand-primary-dark);
  margin-bottom: 4px;
}

.gm-card span {
  font-size: 10.5px;
  color: var(--text-muted);
}

.three-col {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.chart { width: 100%; height: 260px; }

@media (max-width: 1500px) {
  .green-metrics { grid-template-columns: repeat(3, 1fr); }
  .three-col { grid-template-columns: 1fr; }
}
</style>
