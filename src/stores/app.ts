import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { notices as noticeData } from '@/mock'
import type { NoticeItem } from '@/types'

export type ThemeMode = 'light' | 'dark'

const THEME_KEY = 'zl-logistics-theme'

export const useAppStore = defineStore('app', () => {
  /* ---------------- 主题 ---------------- */
  const theme = ref<ThemeMode>((localStorage.getItem(THEME_KEY) as ThemeMode) || 'light')

  const applyTheme = (mode: ThemeMode) => {
    const root = document.documentElement
    root.classList.add('theme-transition')
    if (mode === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    root.setAttribute('data-theme', mode)
    localStorage.setItem(THEME_KEY, mode)
    window.setTimeout(() => root.classList.remove('theme-transition'), 480)
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    applyTheme(theme.value)
  }

  const initTheme = () => applyTheme(theme.value)

  /* ---------------- 侧边栏 ---------------- */
  const collapsed = ref(false)
  const toggleCollapse = () => {
    collapsed.value = !collapsed.value
  }

  /* ---------------- 消息通知 ---------------- */
  const notices = ref<NoticeItem[]>(noticeData.map((item) => ({ ...item })))
  const unreadCount = computed(() => notices.value.filter((item) => !item.read).length)

  const readAll = () => {
    notices.value.forEach((item) => {
      item.read = true
    })
  }

  const readOne = (id: string) => {
    const target = notices.value.find((item) => item.id === id)
    if (target) target.read = true
  }

  /* ---------------- 演示角色 ---------------- */
  const role = ref<'admin' | 'user'>((localStorage.getItem(THEME_KEY + '-role') as 'admin' | 'user') || 'admin')
  const setRole = (r: 'admin' | 'user') => {
    role.value = r
    localStorage.setItem(THEME_KEY + '-role', r)
  }

  /* ---------------- 大屏模式 ---------------- */
  const bigScreen = ref(false)
  const setBigScreen = (value: boolean) => {
    bigScreen.value = value
  }

  /* ---------------- 全局状态（模拟实时数据心跳） ---------------- */
  const lastSync = ref('18:42:00')
  const syncNow = () => {
    const d = new Date()
    lastSync.value = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(
      d.getSeconds()
    ).padStart(2, '0')}`
  }

  return {
    theme,
    toggleTheme,
    initTheme,
    collapsed,
    toggleCollapse,
    notices,
    unreadCount,
    readAll,
    readOne,
    role,
    setRole,
    bigScreen,
    setBigScreen,
    lastSync,
    syncNow
  }
})
