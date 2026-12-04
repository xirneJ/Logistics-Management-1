/**
 * 读取 CSS 变量，用于图表配色跟随主题
 */
export function cssVar(name: string, fallback = ''): string {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

/** 十六进制颜色转 rgba */
export function hexToRgba(hex: string, alpha = 1): string {
  const normalized = hex.replace('#', '')
  const isShort = normalized.length === 3
  const r = parseInt(isShort ? normalized[0] + normalized[0] : normalized.slice(0, 2), 16)
  const g = parseInt(isShort ? normalized[1] + normalized[1] : normalized.slice(2, 4), 16)
  const b = parseInt(isShort ? normalized[2] + normalized[2] : normalized.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/** 图表通用配色 */
export const chartPalette = {
  orange: '#55a5b3',
  orangeLight: '#8fc8d0',
  yellow: '#ffc94d',
  amber: '#ffb020',
  red: '#f4553d',
  green: '#2fb37a',
  blue: '#4a8cf7',
  purple: '#9b6cf7'
}
