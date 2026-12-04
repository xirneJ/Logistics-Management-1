/**
 * 通用格式化工具
 */

/** 千分位格式化 */
export function formatNumber(value: number, decimals = 0): string {
  const fixed = value.toFixed(decimals)
  const [int, dec] = fixed.split('.')
  const withSep = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return dec ? `${withSep}.${dec}` : withSep
}

/** 补零 */
export function padZero(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

/** 手机号脱敏 */
export function maskPhone(phone: string): string {
  if (!phone || phone.length < 11) return phone
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`
}

/** 日期：2026年09月11日 星期五 */
export function formatDateCN(date: Date): string {
  const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return `${date.getFullYear()}年${padZero(date.getMonth() + 1)}月${padZero(date.getDate())}日 ${week[date.getDay()]}`
}

/** 时间：18:42:09 */
export function formatTime(date: Date): string {
  return `${padZero(date.getHours())}:${padZero(date.getMinutes())}:${padZero(date.getSeconds())}`
}

/** 时间：18:42 */
export function formatHm(date: Date): string {
  return `${padZero(date.getHours())}:${padZero(date.getMinutes())}`
}

/** 随机区间取值 */
export function randomIn(min: number, max: number, decimals = 0): number {
  const value = Math.random() * (max - min) + min
  return Number(value.toFixed(decimals))
}

/** 生成唯一 id */
let uidSeed = 0
export function uid(prefix = 'id'): string {
  uidSeed += 1
  return `${prefix}-${Date.now().toString(36)}-${uidSeed}`
}

/** 数值限幅 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
