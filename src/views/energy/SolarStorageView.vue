<script setup lang="ts">
import { ref } from 'vue'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { solarSeries, warehouseEnergySeries } from '@/data/coldchain'

/* 光伏发电 */
const solarEl = ref<HTMLDivElement>()
useECharts(solarEl, () => ({
  grid: { left: 54, right: 20, top: 36, bottom: 28 },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
  yAxis: { type: 'value', name: 'kWh' },
  series: [{
    type: 'line', smooth: true, data: solarSeries,
    lineStyle: { color: '#2fb37a', width: 2 }, itemStyle: { color: '#2fb37a' },
    areaStyle: { color: 'rgba(47,179,122,0.16)' }
  }]
}))

/* 储能充放电 */
const storageEl = ref<HTMLDivElement>()
useECharts(storageEl, () => ({
  grid: { left: 54, right: 20, top: 42, bottom: 28 },
  tooltip: { trigger: 'axis' },
  legend: { data: ['谷时充电', '峰时放电'], top: 2, textStyle: { fontSize: 11 } },
  xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
  yAxis: { type: 'value', name: 'kWh' },
  series: [
    { name: '谷时充电', type: 'bar', data: [1650, 1720, 1680, 1750, 1700, 1740, 1780], barWidth: 18, itemStyle: { color: '#8fc8d0', borderRadius: [5, 5, 0, 0] } },
    { name: '峰时放电', type: 'bar', data: [980, 1050, 1100, 1020, 1180, 1210, 1240], barWidth: 18, itemStyle: { color: '#287f91', borderRadius: [5, 5, 0, 0] } }
  ]
}))

const metrics = [
  { label: '今日光伏发电', value: `${solarSeries[6].toLocaleString()} kWh`, sub: '装机 1.2MWp · 模拟值' },
  { label: '今日储能充电', value: '1,780 kWh', sub: '谷电时段 00:00-07:00' },
  { label: '今日储能放电', value: '1,240 kWh', sub: '峰电时段 18:00-21:00' },
  { label: '充电桩使用', value: '486 kWh', sub: '直流快充 6 枪 · 2 台使用中' },
  { label: '绿电自消纳率', value: '63.4%', sub: '光伏 ÷ 总用电（模拟）' },
  { label: '今日峰谷套利', value: '≈ ¥1,860', sub: '峰谷价差模拟估算' }
]
</script>

<template>
  <div class="page">
    <PageHero title="光伏与储能" desc="屋顶光伏发电、储能充放电与充电设施模拟运行情况（模拟数据）" />

    <section class="metrics">
      <div v-for="m in metrics" :key="m.label" class="panel m-card">
        <i>{{ m.label }}</i>
        <b>{{ m.value }}</b>
        <span>{{ m.sub }}</span>
      </div>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">近 7 日光伏发电量</h3>
        <div ref="solarEl" class="chart" />
        <el-alert title="光伏发电为屋顶电站模拟值，实际数据需接入电站计量系统" type="info" :closable="false" show-icon class="mt10" />
      </div>
      <div class="panel block">
        <h3 class="block-title">储能充放电策略（削峰填谷）</h3>
        <div ref="storageEl" class="chart" />
        <el-alert title="储能策略：谷时充电、峰时放电，优先保障冷库温控负荷（演示策略）" type="success" :closable="false" show-icon class="mt10" />
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">充电设施使用情况</h3>
      <el-table :data="[
        { id: 'CP-01', location: '银犁冷链中心仓 · 东区停车区', guns: 4, using: 2, todayKwh: 286, status: '正常' },
        { id: 'CP-02', location: '龙泉食材分拨仓 · 月台侧', guns: 2, using: 0, todayKwh: 118, status: '正常' },
        { id: 'CP-03', location: '昆明高原冷链仓 · 园区北门', guns: 2, using: 0, todayKwh: 82, status: '正常' }
      ]" size="small">
        <el-table-column prop="id" label="充电桩编号" width="110" />
        <el-table-column prop="location" label="位置" min-width="200" />
        <el-table-column prop="guns" label="充电枪数" width="90" />
        <el-table-column prop="using" label="使用中" width="80" />
        <el-table-column prop="todayKwh" label="今日充电量(kWh)" width="130" />
        <el-table-column prop="status" label="状态" width="80" />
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

.chart { width: 100%; height: 260px; }
.mt10 { margin-top: 12px; }

@media (max-width: 1500px) {
  .metrics { grid-template-columns: repeat(3, 1fr); }
}
</style>
