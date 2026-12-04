import { onUnmounted, ref } from 'vue'

/**
 * 数字大屏等比缩放（基准 1920 x 1080）
 */
export function useScreenScale(baseWidth = 1920, baseHeight = 1080) {
  const scale = ref(1)
  const isPortraitFit = ref(false)

  const compute = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    const s = Math.min(w / baseWidth, h / baseHeight)
    scale.value = Number(s.toFixed(4))
    isPortraitFit.value = w / h < baseWidth / baseHeight
  }

  compute()
  window.addEventListener('resize', compute)
  onUnmounted(() => window.removeEventListener('resize', compute))

  return { scale, isPortraitFit, refresh: compute }
}
