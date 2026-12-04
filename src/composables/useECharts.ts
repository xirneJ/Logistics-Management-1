import * as echarts from 'echarts'
import { onMounted, onUnmounted, shallowRef, watch, type Ref } from 'vue'
import { useAppStore } from '@/stores/app'

type EChartsOption = echarts.EChartsOption

/**
 * ECharts 通用封装：自动初始化、尺寸监听、主题跟随与销毁
 */
export function useECharts(el: Ref<HTMLDivElement | undefined>, buildOption: () => EChartsOption) {
  const appStore = useAppStore()
  const chart = shallowRef<echarts.ECharts | null>(null)
  let observer: ResizeObserver | null = null

  const render = () => {
    if (!chart.value) return
    chart.value.setOption(buildOption(), true)
  }

  onMounted(() => {
    if (!el.value) return
    chart.value = echarts.init(el.value, undefined, { renderer: 'canvas' })
    render()
    observer = new ResizeObserver(() => chart.value?.resize())
    observer.observe(el.value)
  })

  watch(
    () => appStore.theme,
    () => {
      window.setTimeout(render, 80)
    }
  )

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
    chart.value?.dispose()
    chart.value = null
  })

  return { chart, render }
}
