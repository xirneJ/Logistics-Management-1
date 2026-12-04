import { onUnmounted, ref, watch, type Ref } from 'vue'

interface CountUpOptions {
  duration?: number
  decimals?: number
}

/**
 * 数字滚动动画
 * @param source 目标数值（ref 或 getter）
 */
export function useCountUp(source: Ref<number> | (() => number), options: CountUpOptions = {}) {
  const { duration = 1300, decimals = 0 } = options
  const display = ref(0)
  let raf = 0

  const getTarget = () => (typeof source === 'function' ? source() : source.value)

  const run = () => {
    cancelAnimationFrame(raf)
    const target = Number(getTarget()) || 0
    const start = display.value
    const diff = target - start
    const startTime = performance.now()

    const step = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3)
      display.value = Number((start + diff * eased).toFixed(decimals))
      if (progress < 1) {
        raf = requestAnimationFrame(step)
      } else {
        display.value = Number(target.toFixed(decimals))
      }
    }
    raf = requestAnimationFrame(step)
  }

  watch(source, run, { immediate: true })
  onUnmounted(() => cancelAnimationFrame(raf))

  return { display, replay: run }
}
