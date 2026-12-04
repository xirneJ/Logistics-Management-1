import { computed, onUnmounted, ref } from 'vue'
import { formatDateCN, formatHm, formatTime } from '@/utils/format'

/**
 * 实时时钟
 */
export function useClock() {
  const now = ref(new Date())
  const timer = window.setInterval(() => {
    now.value = new Date()
  }, 1000)

  onUnmounted(() => window.clearInterval(timer))

  const dateText = computed(() => formatDateCN(now.value))
  const timeText = computed(() => formatTime(now.value))
  const hmText = computed(() => formatHm(now.value))

  return { now, dateText, timeText, hmText }
}
