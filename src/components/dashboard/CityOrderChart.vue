<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import { useECharts } from '@/composables/useECharts'
import { cityOrders } from '@/mock'
import { chartPalette, cssVar, hexToRgba } from '@/utils/theme'

const el = ref<HTMLDivElement>()

const state = ref(cityOrders.map((item) => ({ ...item })))

function buildOption(): EChartsOption {
  const sorted = [...state.value].sort((a, b) => a.value - b.value)
  const grid = cssVar('--border-color-light', '#f8eee1')
  const text = cssVar('--text-secondary', '#8a7159')
  const title = cssVar('--text-title', '#2f2116')
  const panel = cssVar('--bg-card-solid', '#ffffff')

  return {
    backgroundColor: 'transparent',
    grid: { left: 8, right: 46, top: 14, bottom: 6, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: hexToRgba(chartPalette.orange, 0.08) } },
      backgroundColor: panel,
      borderColor: hexToRgba(chartPalette.orange, 0.35),
      textStyle: { color: title, fontSize: 12 },
      extraCssText: 'border-radius:12px;box-shadow:0 12px 30px rgba(206,126,54,.22);',
      formatter: (params: any) => {
        const item = sorted[params[0].dataIndex]
        return `<b>${item.name}</b><br/>订单量：${item.value} 单<br/>环比增长：+${item.growth}%`
      }
    },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      axisLabel: { color: text, fontSize: 11 },
      axisLine: { show: false }
    },
    yAxis: {
      type: 'category',
      data: sorted.map((item) => item.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: text, fontSize: 12, fontWeight: 500 }
    },
    series: [
      {
        type: 'bar',
        barWidth: 13,
        itemStyle: {
          borderRadius: [0, 8, 8, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#c4e3e6' },
              { offset: 1, color: chartPalette.orange }
            ]
          },
          shadowBlur: 10,
          shadowColor: hexToRgba(chartPalette.orange, 0.28)
        },
        emphasis: {
          itemStyle: { color: chartPalette.orange }
        },
        label: {
          show: true,
          position: 'right',
          color: title,
          fontSize: 11.5,
          fontWeight: 700,
          formatter: '{c} 单'
        },
        data: sorted.map((item) => item.value)
      }
    ]
  }
}

const { render } = useECharts(el, buildOption)

const timer = window.setInterval(() => {
  state.value = state.value.map((item, index) => ({
    ...item,
    value: index < 3 ? Math.max(120, Math.round(item.value + (Math.random() - 0.42) * 26)) : item.value
  }))
  render()
}, 5200)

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
