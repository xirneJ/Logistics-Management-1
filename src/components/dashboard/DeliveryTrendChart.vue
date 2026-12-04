<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import { useECharts } from '@/composables/useECharts'
import { deliveryTrend } from '@/mock'
import { chartPalette, cssVar, hexToRgba } from '@/utils/theme'

const el = ref<HTMLDivElement>()

const state = ref({
  axis: [...deliveryTrend.axis],
  pickup: [...deliveryTrend.pickup],
  delivering: [...deliveryTrend.delivering],
  signed: [...deliveryTrend.signed]
})

function buildOption(): EChartsOption {
  const grid = cssVar('--border-color-light', '#f8eee1')
  const text = cssVar('--text-secondary', '#8a7159')
  const title = cssVar('--text-title', '#2f2116')
  const panel = cssVar('--bg-card-solid', '#ffffff')

  const makeSeries = (name: string, data: number[], color: string) => ({
    name,
    type: 'line' as const,
    smooth: true,
    symbol: 'circle',
    symbolSize: 7,
    showSymbol: false,
    lineStyle: { width: 3, color, shadowBlur: 14, shadowColor: hexToRgba(color, 0.45) },
    itemStyle: { color, borderWidth: 2, borderColor: '#fff' },
    areaStyle: {
      color: {
        type: 'linear' as const,
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: hexToRgba(color, 0.32) },
          { offset: 1, color: hexToRgba(color, 0) }
        ]
      }
    },
    emphasis: { focus: 'series' as const, scale: 1.4 },
    data
  })

  return {
    backgroundColor: 'transparent',
    grid: { left: 12, right: 20, top: 46, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      backgroundColor: panel,
      borderColor: hexToRgba(chartPalette.orange, 0.35),
      borderWidth: 1,
      padding: [10, 14],
      textStyle: { color: title, fontSize: 12 },
      extraCssText: 'border-radius:12px;box-shadow:0 12px 30px rgba(206,126,54,.22);',
      axisPointer: {
        type: 'line',
        lineStyle: { color: hexToRgba(chartPalette.orange, 0.5), type: 'dashed' }
      }
    },
    legend: {
      top: 6,
      right: 6,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 16,
      textStyle: { color: text, fontSize: 12 }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: state.value.axis,
      axisLine: { lineStyle: { color: grid } },
      axisTick: { show: false },
      axisLabel: { color: text, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      axisLabel: { color: text, fontSize: 11 }
    },
    series: [
      makeSeries('揽收量', state.value.pickup, chartPalette.orange),
      makeSeries('派送量', state.value.delivering, chartPalette.amber),
      makeSeries('已签收', state.value.signed, chartPalette.green)
    ]
  }
}

const { render } = useECharts(el, buildOption)

/** 模拟实时数据波动 */
const timer = window.setInterval(() => {
  const jitter = (arr: number[]) =>
    arr.map((v, i) => (i >= arr.length - 4 ? Math.max(40, Math.round(v + (Math.random() - 0.5) * 90)) : v))
  state.value = {
    ...state.value,
    pickup: jitter(state.value.pickup),
    delivering: jitter(state.value.delivering),
    signed: jitter(state.value.signed)
  }
  render()
}, 4200)

onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <div ref="el" class="chart"></div>
</template>

<style scoped>
.chart {
  width: 100%;
  height: 300px;
}
</style>
