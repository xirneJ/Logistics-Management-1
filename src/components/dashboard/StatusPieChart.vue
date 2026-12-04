<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import { useECharts } from '@/composables/useECharts'
import { statusPie } from '@/mock'
import { cssVar, hexToRgba } from '@/utils/theme'

const el = ref<HTMLDivElement>()
const state = ref(statusPie.map((item) => ({ ...item })))

const total = computed(() => state.value.reduce((sum, item) => sum + item.value, 0))

function buildOption(): EChartsOption {
  const text = cssVar('--text-secondary', '#8a7159')
  const title = cssVar('--text-title', '#2f2116')
  const panel = cssVar('--bg-card-solid', '#ffffff')

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: panel,
      borderColor: hexToRgba('#55a5b3', 0.35),
      textStyle: { color: title, fontSize: 12 },
      extraCssText: 'border-radius:12px;box-shadow:0 12px 30px rgba(206,126,54,.22);',
      formatter: (params: any) => `${params.marker}${params.name}<br/>数量：${params.value} 件<br/>占比：${params.percent}%`
    },
    legend: {
      bottom: 0,
      icon: 'circle',
      itemWidth: 9,
      itemHeight: 9,
      itemGap: 12,
      textStyle: { color: text, fontSize: 11.5 }
    },
    title: {
      text: `${total.value}`,
      subtext: '件 · 在途总量',
      left: '50%',
      top: '34%',
      textAlign: 'center',
      textStyle: { color: title, fontSize: 28, fontWeight: 800 },
      subtextStyle: { color: text, fontSize: 11.5 }
    },
    series: [
      {
        type: 'pie',
        radius: ['52%', '76%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        padAngle: 2,
        itemStyle: {
          borderRadius: 10,
          borderColor: panel,
          borderWidth: 2
        },
        label: { show: false },
        labelLine: { show: false },
        emphasis: {
          scale: true,
          scaleSize: 8,
          itemStyle: { shadowBlur: 22, shadowColor: 'rgba(85,165,179,.45)' }
        },
        data: state.value.map((item) => ({
          name: item.name,
          value: item.value,
          itemStyle: { color: item.color }
        }))
      }
    ]
  }
}

const { render } = useECharts(el, buildOption)

const timer = window.setInterval(() => {
  state.value = state.value.map((item) => ({
    ...item,
    value: Math.max(10, Math.round(item.value + (Math.random() - 0.45) * 18))
  }))
  render()
}, 6000)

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
