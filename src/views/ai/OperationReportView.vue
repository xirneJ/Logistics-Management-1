<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { warehouseEnergySeries, kpiHistory, carbonSeries } from '@/data/coldchain'

const biz = useBizStore()

const form = reactive({ range: '近 7 日', topic: '综合运营' })
const topics = ['综合运营', '订单履约', '仓储作业', '运输配送', '能源碳排']

const chartEl = ref<HTMLDivElement>()

const summaryText = computed(() => {
  const done = kpiHistory.done7d.reduce((a, b) => a + b, 0)
  const orders = kpiHistory.orders7d.reduce((a, b) => a + b, 0)
  const energy = warehouseEnergySeries.reduce((a, s) => a + s.daily.reduce((x, y) => x + y, 0), 0)
  const carbon = carbonSeries.reduce((a, b) => a + b, 0).toFixed(1)
  const ex = biz.exceptions.length
  return `${form.range}内：累计订单 ${orders} 单，完成 ${done} 单（履约率 ${Math.round((done / orders) * 100)}%）；冷链总能耗 ${energy.toLocaleString()} kWh，碳排估算 ${carbon} tCO₂e；异常事件 ${ex} 件（已关闭 ${biz.exceptions.filter((e) => e.status === '已关闭').length} 件）。`
})

useECharts(chartEl, () => {
  if (form.topic === '能源碳排') {
    return {
      grid: { left: 54, right: 20, top: 40, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { data: ['冷链能耗(kWh)', '碳排(tCO₂e)'], top: 2, textStyle: { fontSize: 11 } },
      xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
      yAxis: [{ type: 'value', name: 'kWh' }, { type: 'value', name: 'tCO₂e' }],
      series: [
        { name: '冷链能耗(kWh)', type: 'bar', data: warehouseEnergySeries[0].daily, itemStyle: { color: '#55a5b3', borderRadius: [4, 4, 0, 0] } },
        { name: '碳排(tCO₂e)', type: 'line', yAxisIndex: 1, smooth: true, data: carbonSeries, lineStyle: { color: '#ffb020' }, itemStyle: { color: '#ffb020' } }
      ]
    }
  }
  const isTransport = form.topic === '运输配送'
  return {
    grid: { left: 46, right: 16, top: 42, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { data: isTransport ? ['在途车辆', '待调度任务'] : ['订单量', '完成量'], top: 2, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value' },
    series: isTransport
      ? [
          { name: '在途车辆', type: 'bar', data: kpiHistory.onroad7d, itemStyle: { color: '#8fc8d0', borderRadius: [4, 4, 0, 0] }, barWidth: 20 },
          { name: '待调度任务', type: 'line', smooth: true, data: [3, 5, 4, 6, 4, 5, biz.tasks.filter((t) => t.status === '待分配').length], lineStyle: { color: '#287f91' }, itemStyle: { color: '#287f91' } }
        ]
      : [
          { name: '订单量', type: 'bar', data: kpiHistory.orders7d, itemStyle: { color: '#8fc8d0', borderRadius: [4, 4, 0, 0] }, barWidth: 20 },
          { name: '完成量', type: 'line', smooth: true, data: kpiHistory.done7d, lineStyle: { color: '#55a5b3' }, itemStyle: { color: '#55a5b3' } }
        ]
  }
})

const keyNumbers = computed(() => [
  { label: '累计订单', value: kpiHistory.orders7d.reduce((a, b) => a + b, 0) },
  { label: '完成订单', value: kpiHistory.done7d.reduce((a, b) => a + b, 0) },
  { label: '平均准时率', value: `${(kpiHistory.onTime7d.reduce((a, b) => a + b, 0) / 7).toFixed(1)}%` },
  { label: '异常事件', value: biz.exceptions.length },
  { label: '单位订单能耗', value: `${(kpiHistory.energyPerOrder7d.reduce((a, b) => a + b, 0) / 7).toFixed(1)} kWh` }
])

const onPrint = () => window.print()
</script>

<template>
  <div class="page">
    <PageHero title="运营报表" desc="选择时间范围与业务主题，生成运营摘要与可打印报表（模拟数据）">
      <template #actions>
        <el-select v-model="form.range" class="f">
          <el-option label="近 7 日" value="近 7 日" />
          <el-option label="近 30 日" value="近 30 日" />
          <el-option label="本季度" value="本季度" />
        </el-select>
        <el-select v-model="form.topic" class="f">
          <el-option v-for="t in topics" :key="t" :label="t" :value="t" />
        </el-select>
        <el-button type="primary" :icon="'Printer'" @click="onPrint">打印报表</el-button>
      </template>
    </PageHero>

    <section class="panel block report-sheet">
      <header class="rs-head">
        <h2>银犁冷链智脑 · {{ form.topic }}运营报表</h2>
        <p>统计口径：{{ form.range }} · 模拟数据演示 · 生成于演示环境</p>
      </header>

      <div class="rs-numbers">
        <div v-for="n in keyNumbers" :key="n.label" class="rs-num">
          <i>{{ n.label }}</i>
          <b>{{ n.value }}</b>
        </div>
      </div>

      <div class="rs-summary">
        <h3>运营摘要</h3>
        <p>{{ summaryText }}</p>
      </div>

      <div ref="chartEl" class="rs-chart" />

      <footer class="rs-foot">
        <span>本报表由前端规则引擎基于模拟数据生成，不作为经营决策依据</span>
        <span>链聚银犁 · 智达西南</span>
      </footer>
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
.f { width: 150px; }

.report-sheet {
  max-width: 960px;
}

.rs-head {
  border-bottom: 2px solid var(--brand-primary-dark);
  padding-bottom: 12px;
  margin-bottom: 18px;
}

.rs-head h2 {
  font-size: 18px;
  color: var(--text-title);
  letter-spacing: 1px;
}

.rs-head p {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 6px;
}

.rs-numbers {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}

.rs-num {
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
  padding: 12px;
  text-align: center;
}

.rs-num i {
  display: block;
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.rs-num b {
  font-size: 17px;
  color: var(--brand-primary-dark);
}

.rs-summary h3 {
  font-size: 14px;
  color: var(--text-title);
  margin-bottom: 8px;
}

.rs-summary p {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.7;
}

.rs-chart {
  width: 100%;
  height: 300px;
  margin-top: 16px;
}

.rs-foot {
  margin-top: 20px;
  padding-top: 12px;
  border-top: 1px dashed var(--border-color);
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
}

@media print {
  .page { padding: 0; overflow: visible; }
  .f, .el-button { display: none !important; }
  .report-sheet { border: none; }
}
</style>
