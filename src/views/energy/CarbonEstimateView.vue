<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { warehouseEnergySeries, solarSeries, carbonSeries } from '@/data/coldchain'

/* 排放因子（演示口径，均可切换） */
const factorOptions = [
  { label: '全国电网平均（0.5810）', value: 0.5810 },
  { label: '西南区域电网（0.4212）', value: 0.4212 },
  { label: '保守口径（0.6100）', value: 0.61 }
]
const form = reactive({ factor: 0.4212, scope: '范围一 + 范围二', includeSolar: true })

const todayGrid = computed(() => {
  const total = warehouseEnergySeries.reduce((a, s) => a + s.daily[6], 0)
  return form.includeSolar ? Math.max(total - solarSeries[6], 0) : total
})
const todayCarbon = computed(() => Number((todayGrid.value * form.factor / 1000).toFixed(2)))
const dieselCarbon = computed(() => 3.6) // 模拟：冷藏车柴油消耗折合

const trendEl = ref<HTMLDivElement>()
useECharts(trendEl, () => {
  const factors = carbonSeries.map((v) => v)
  return {
    grid: { left: 54, right: 20, top: 40, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['电力碳排(折算)', '柴油碳排(模拟)'], top: 2, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value', name: 'tCO₂e' },
    series: [
      { name: '电力碳排(折算)', type: 'line', smooth: true, data: factors, lineStyle: { color: '#55a5b3' }, itemStyle: { color: '#55a5b3' }, areaStyle: { color: 'rgba(143,200,208,0.2)' } },
      { name: '柴油碳排(模拟)', type: 'line', smooth: true, data: [3.8, 3.5, 3.9, 3.4, 3.7, 3.5, dieselCarbon.value], lineStyle: { color: '#ffb020', type: 'dashed' }, itemStyle: { color: '#ffb020' } }
    ]
  }
})

const breakdown = computed(() => [
  { name: '冷库制冷', ratio: 0.52 },
  { name: '库内照明与叉车', ratio: 0.14 },
  { name: '月台与分拣', ratio: 0.12 },
  { name: '园区办公', ratio: 0.1 },
  { name: '充电设施', ratio: 0.06 },
  { name: '其他损耗', ratio: 0.06 }
].map((b) => ({ ...b, carbon: Number((todayGrid.value * b.ratio * form.factor / 1000).toFixed(2)) })))
</script>

<template>
  <div class="page">
    <PageHero title="碳排估算" desc="基于模拟排放因子与统计口径的碳排估算演示（非第三方核验结果）" />

    <el-alert
      title="计算口径说明"
      description="碳排估算值 = （总用电量 − 光伏自消纳量）× 电网排放因子 + 燃油消耗 × 燃油排放因子。所有排放因子均为公开演示口径，估算结果未经任何第三方核验，不代表真实减排量。"
      type="warning"
      show-icon
      :closable="false"
      class="notice"
    />

    <section class="calc panel block">
      <h3 class="block-title">估算参数</h3>
      <div class="calc-form">
        <div class="calc-item">
          <i>电网排放因子</i>
          <el-select v-model="form.factor" style="width: 240px">
            <el-option v-for="f in factorOptions" :key="f.value" :label="f.label" :value="f.value" />
          </el-select>
        </div>
        <div class="calc-item">
          <i>统计口径</i>
          <el-radio-group v-model="form.scope">
            <el-radio-button value="范围一 + 范围二">范围一 + 范围二</el-radio-button>
            <el-radio-button value="仅范围二（电力）">仅范围二（电力）</el-radio-button>
          </el-radio-group>
        </div>
        <div class="calc-item">
          <i>光伏抵扣</i>
          <el-switch v-model="form.includeSolar" active-text="计入绿电抵扣" />
        </div>
      </div>

      <div class="calc-result">
        <div class="cr-item">
          <i>今日计入用电</i>
          <b>{{ todayGrid.toLocaleString() }} kWh</b>
        </div>
        <div class="cr-item">
          <i>电力碳排估算</i>
          <b>{{ todayCarbon }} tCO₂e</b>
        </div>
        <div class="cr-item">
          <i>柴油碳排估算</i>
          <b>{{ form.scope.includes('范围一') ? dieselCarbon : 0 }} tCO₂e</b>
        </div>
        <div class="cr-item cr-item--hl">
          <i>今日碳排合计（估算）</i>
          <b>{{ (Number(todayCarbon) + (form.scope.includes('范围一') ? dieselCarbon : 0)).toFixed(2) }} tCO₂e</b>
        </div>
      </div>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">近 7 日碳排估算趋势</h3>
        <div ref="trendEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">今日碳排构成（按用途）</h3>
        <el-table :data="breakdown" size="small">
          <el-table-column prop="name" label="用途" min-width="140" />
          <el-table-column label="占比" width="120">
            <template #default="{ row }">{{ (row.ratio * 100).toFixed(0) }}%</template>
          </el-table-column>
          <el-table-column prop="carbon" label="碳排估算(tCO₂e)" width="150" />
        </el-table>
      </div>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 14px; }

.notice { border-radius: var(--radius-sm); }

.calc-form {
  display: flex;
  flex-wrap: wrap;
  gap: 26px;
  margin-bottom: 18px;
}

.calc-item i {
  display: block;
  font-style: normal;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.calc-result {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.cr-item {
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
  padding: 14px;
  text-align: center;
}

.cr-item i {
  display: block;
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.cr-item b {
  font-size: 17px;
  color: var(--brand-primary-dark);
}

.cr-item--hl { background: var(--brand-gradient-soft); border: 1px dashed rgba(85, 165, 179, 0.5); }
.cr-item--hl b { color: #205565; font-size: 19px; }

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart { width: 100%; height: 260px; }
</style>
