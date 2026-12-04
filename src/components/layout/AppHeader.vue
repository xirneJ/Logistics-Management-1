<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'
import { useBizStore } from '@/stores/biz'
import { useClock } from '@/composables/useClock'
import { menuGroups } from '@/router'

const appStore = useAppStore()
const biz = useBizStore()
const route = useRoute()
const router = useRouter()
const { dateText, timeText } = useClock()

/* ---------------- 面包屑 ---------------- */
const groupTitle = computed(() => (route.meta?.group as string) || '')
const pageTitle = computed(() => (route.meta?.title as string) || '运营总览')

/* ---------------- 全局搜索 ---------------- */
const keyword = ref('')
const searchResults = ref<ReturnType<typeof biz.searchAll>>([])
const searchBoxRef = ref()
const onSearch = () => {
  searchResults.value = biz.searchAll(keyword.value)
}
const goHit = (path: string, id: string) => {
  searchBoxRef.value?.blur?.()
  router.push(path)
  ElMessage({ message: `已跳转至 ${id} 关联业务页面`, type: 'success', duration: 1600 })
}

const syncTimer = window.setInterval(() => appStore.syncNow(), 5000)
onMounted(() => appStore.syncNow())
onUnmounted(() => window.clearInterval(syncTimer))

const goBigScreen = () => {
  appStore.setBigScreen(true)
  router.push('/big-screen')
}

/* ---------------- 角色切换 ---------------- */
const onRoleChange = (r: 'admin' | 'user') => {
  appStore.setRole(r)
  ElMessage({ message: r === 'admin' ? '已切换为管理员演示角色（前端菜单级演示，非真实权限控制）' : '已切换为普通用户演示角色', type: 'success', duration: 2200 })
}

const onCommand = (command: string) => {
  const map: Record<string, string> = {
    profile: '已打开个人中心（演示环境）',
    setting: '已打开系统管理（演示环境）',
    logout: '已退出登录（演示环境，数据保持不变）'
  }
  if (command === 'setting') return router.push('/sys-params')
  ElMessage({ message: map[command] ?? '操作成功', type: 'success', duration: 1800 })
}

const noticeTypeColor: Record<string, string> = {
  info: '#55a5b3',
  warn: '#ffb020',
  error: '#f4553d',
  success: '#2fb37a'
}

const noticeIcon: Record<string, string> = {
  info: 'InfoFilled',
  warn: 'Warning',
  error: 'CircleCloseFilled',
  success: 'CircleCheckFilled'
}
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <button class="icon-btn" title="折叠/展开导航" @click="appStore.toggleCollapse()">
        <el-icon>
          <Expand v-if="appStore.collapsed" />
          <Fold v-else />
        </el-icon>
      </button>
      <div class="crumb">
        <el-breadcrumb separator="/" class="crumb__nav">
          <el-breadcrumb-item>{{ groupTitle || '经营驾驶舱' }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ pageTitle }}</el-breadcrumb-item>
        </el-breadcrumb>
        <h2 class="crumb__title">{{ pageTitle }}</h2>
      </div>
    </div>

    <div class="header-center">
      <el-popover placement="bottom" :width="420" trigger="focus" popper-class="search-popper">
        <template #reference>
          <el-input
            ref="searchBoxRef"
            v-model="keyword"
            class="global-search"
            placeholder="全局搜索：订单号 / 批次号 / 车辆编号 / 仓库 / 异常编号"
            clearable
            @input="onSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </template>
        <div class="search-panel">
          <template v-if="searchResults.length">
            <button v-for="hit in searchResults" :key="hit.type + hit.id" class="search-hit" @click="goHit(hit.path, hit.title)">
              <span class="search-hit__type" :class="{ 'is-danger': hit.type === '异常' }">{{ hit.type }}</span>
              <span class="search-hit__title">{{ hit.title }}</span>
              <span class="search-hit__desc">{{ hit.desc }}</span>
            </button>
          </template>
          <div v-else class="search-empty">
            {{ keyword ? '未找到匹配的演示数据，可尝试 CO / B26 / VH / WH / EX 前缀' : '输入关键词查询订单、批次、车辆、仓库与异常事件' }}
          </div>
        </div>
      </el-popover>
      <span class="demo-tag" title="本系统全部业务数据为模拟生成，仅供演示">
        <el-icon><InfoFilled /></el-icon>
        模拟数据演示
      </span>
    </div>

    <div class="header-right">
      <div class="clock">
        <el-icon class="clock__icon"><Clock /></el-icon>
        <div class="clock__text">
          <strong class="num-font">{{ timeText }}</strong>
          <span>{{ dateText }}</span>
        </div>
      </div>

      <div class="sync-tag" title="演示数据刷新时间">
        <span class="sync-tag__dot"></span>
        数据更新 {{ appStore.lastSync }}
      </div>

      <el-segmented
        :model-value="appStore.role"
        :options="[{ label: '管理员', value: 'admin' }, { label: '普通用户', value: 'user' }]"
        size="small"
        @change="(v: any) => onRoleChange(v)"
      />

      <button class="icon-btn" :title="appStore.theme === 'dark' ? '切换浅色模式' : '切换暗色模式'" @click="appStore.toggleTheme()">
        <el-icon>
          <Sunny v-if="appStore.theme === 'dark'" />
          <Moon v-else />
        </el-icon>
      </button>

      <button class="icon-btn" title="进入数字大屏" @click="goBigScreen">
        <el-icon><Monitor /></el-icon>
      </button>

      <el-popover placement="bottom-end" :width="360" trigger="click" popper-class="notice-popper">
        <template #reference>
          <div class="icon-btn notice-btn">
            <el-badge :value="appStore.unreadCount" :hidden="appStore.unreadCount === 0" :max="99">
              <el-icon><BellFilled /></el-icon>
            </el-badge>
          </div>
        </template>
        <div class="notice-panel">
          <div class="notice-panel__head">
            <strong>消息通知</strong>
            <span class="notice-read" @click="appStore.readAll()">全部已读</span>
          </div>
          <div class="notice-panel__list">
            <div
              v-for="item in appStore.notices"
              :key="item.id"
              class="notice-item"
              :class="{ 'is-read': item.read }"
              @click="appStore.readOne(item.id)"
            >
              <span class="notice-item__icon" :style="{ color: noticeTypeColor[item.type] }">
                <el-icon><component :is="noticeIcon[item.type]" /></el-icon>
              </span>
              <div class="notice-item__body">
                <div class="notice-item__title">
                  {{ item.title }}
                  <em v-if="!item.read"></em>
                </div>
                <p class="notice-item__desc">{{ item.desc }}</p>
                <span class="notice-item__time">{{ item.time }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-popover>

      <el-dropdown trigger="click" @command="onCommand">
        <div class="admin">
          <div class="admin__avatar">{{ appStore.role === 'admin' ? '管' : '客' }}</div>
          <div class="admin__info">
            <strong>{{ appStore.role === 'admin' ? '管理员 · 林工' : '运营用户 · 王岚' }}</strong>
            <span>{{ appStore.role === 'admin' ? '成都总部运营中心' : '龙泉食材分拨仓' }}</span>
          </div>
          <el-icon class="admin__arrow"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>个人中心
            </el-dropdown-item>
            <el-dropdown-item command="setting">
              <el-icon><Setting /></el-icon>系统设置
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>
              <el-icon><SwitchButton /></el-icon>退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  height: var(--header-height);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 22px;
  background: var(--bg-header);
  border-bottom: 1px solid var(--border-color);
  backdrop-filter: blur(16px);
  position: relative;
  z-index: 10;
}

.app-header::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(85, 165, 179, 0.55), transparent);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  flex-shrink: 0;
}

.crumb__nav {
  font-size: 11px;
  margin-bottom: 3px;
}

.crumb__title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-title);
  letter-spacing: 0.5px;
  line-height: 1.2;
}

.header-center {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  max-width: 560px;
}

.global-search {
  flex: 1;
}

.demo-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  padding: 5px 11px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 600;
  color: var(--brand-primary-dark);
  background: var(--brand-gradient-soft);
  border: 1px dashed rgba(85, 165, 179, 0.5);
  white-space: nowrap;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.icon-btn {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-soft-2);
  color: var(--text-secondary);
  font-size: 17px;
  cursor: pointer;
  transition: all 0.26s ease;
  font-family: inherit;
}

.icon-btn:hover {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.3);
  transform: translateY(-2px);
}

.notice-btn {
  border: none;
  background: transparent;
  width: auto;
  height: auto;
  font-size: 20px;
  padding: 4px;
}

.notice-btn:hover {
  background: transparent;
  color: var(--brand-primary);
  box-shadow: none;
  transform: none;
  filter: drop-shadow(0 6px 12px rgba(85, 165, 179, 0.35));
}

.clock {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 12px;
  background: var(--bg-soft);
  border: 1px solid var(--border-color);
}

.clock__icon {
  font-size: 20px;
  color: var(--brand-primary);
}

.clock__text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.clock__text strong {
  font-size: 16px;
  letter-spacing: 1px;
  color: var(--text-title);
}

.clock__text span {
  font-size: 10.5px;
  color: var(--text-muted);
}

.sync-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--text-secondary);
  padding: 6px 12px;
  border-radius: 99px;
  background: var(--bg-soft);
  border: 1px dashed var(--border-color);
  white-space: nowrap;
}

.sync-tag__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-green);
  box-shadow: 0 0 0 0 rgba(47, 179, 122, 0.6);
  animation: syncPulse 1.8s infinite;
}

@keyframes syncPulse {
  0% { box-shadow: 0 0 0 0 rgba(47, 179, 122, 0.6); }
  70% { box-shadow: 0 0 0 8px rgba(47, 179, 122, 0); }
  100% { box-shadow: 0 0 0 0 rgba(47, 179, 122, 0); }
}

.admin {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 12px 5px 6px;
  border-radius: 99px;
  background: var(--bg-soft);
  border: 1px solid var(--border-color);
  cursor: pointer;
  transition: all 0.26s ease;
  outline: none;
}

.admin:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
  border-color: rgba(85, 165, 179, 0.45);
}

.admin__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  background: var(--brand-gradient);
  box-shadow: 0 6px 14px rgba(85, 165, 179, 0.35);
}

.admin__info {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.admin__info strong {
  font-size: 12.5px;
  color: var(--text-title);
  white-space: nowrap;
}

.admin__info span {
  font-size: 10px;
  color: var(--text-muted);
  white-space: nowrap;
}

.admin__arrow {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 1500px) {
  .clock,
  .sync-tag { display: none; }
}

@media (max-width: 1300px) {
  .header-center { max-width: 320px; }
  .demo-tag { display: none; }
}
</style>

<style>
/* 全局搜索面板 */
.search-popper {
  padding: 8px !important;
  border-radius: 14px !important;
}

.search-panel {
  max-height: 320px;
  overflow-y: auto;
}

.search-hit {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  transition: background 0.2s ease;
}

.search-hit:hover { background: var(--bg-soft); }

.search-hit__type {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: var(--brand-primary);
}

.search-hit__type.is-danger { background: var(--accent-red); }

.search-hit__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-title);
  white-space: nowrap;
}

.search-hit__desc {
  flex: 1;
  font-size: 12px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-empty {
  padding: 18px 10px;
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
}

/* 通知面板 */
.notice-popper {
  padding: 0 !important;
  border-radius: 18px !important;
  overflow: hidden;
}

.notice-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--brand-gradient);
  color: #fff;
  font-size: 14px;
}

.notice-read {
  font-size: 12px;
  cursor: pointer;
  opacity: 0.9;
  padding: 2px 10px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.22);
  transition: background 0.24s ease;
}

.notice-read:hover { background: rgba(255, 255, 255, 0.36); }

.notice-panel__list {
  max-height: 340px;
  overflow-y: auto;
  padding: 6px;
}

.notice-item {
  display: flex;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.24s ease, transform 0.24s ease;
}

.notice-item:hover {
  background: var(--bg-soft);
  transform: translateX(3px);
}

.notice-item.is-read { opacity: 0.55; }

.notice-item__icon {
  font-size: 18px;
  margin-top: 2px;
}

.notice-item__body {
  flex: 1;
  min-width: 0;
}

.notice-item__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-title);
}

.notice-item__title em {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-red);
  box-shadow: 0 0 8px var(--accent-red);
}

.notice-item__desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.55;
  margin: 4px 0 5px;
}

.notice-item__time {
  font-size: 11px;
  color: var(--text-muted);
}
</style>
