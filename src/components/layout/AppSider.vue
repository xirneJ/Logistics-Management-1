<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { menuGroups } from '@/router'
import { useAppStore } from '@/stores/app'
import { useBizStore } from '@/stores/biz'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const biz = useBizStore()

const collapsed = computed(() => appStore.collapsed)

/* 展开状态：默认展开当前路由所在组 */
const expandedKeys = ref<string[]>([menuGroups.find((g) => g.children.some((c) => c.path === route.path))?.key ?? 'cockpit'])
const toggleGroup = (key: string) => {
  const idx = expandedKeys.value.indexOf(key)
  if (idx >= 0) expandedKeys.value.splice(idx, 1)
  else expandedKeys.value.push(key)
}
watch(
  () => route.path,
  (path) => {
    const g = menuGroups.find((x) => x.children.some((c) => c.path === path))
    if (g && !expandedKeys.value.includes(g.key)) expandedKeys.value.push(g.key)
  },
  { immediate: true }
)

const badgeCount = (key?: string) => {
  if (key === 'pendingException') return biz.exceptions.filter((e) => e.status !== '已关闭').length
  if (key === 'tempAbnormal') return biz.exceptions.filter((e) => e.type === '温控超限' && e.status !== '已关闭').length
  return 0
}

const goBigScreen = () => {
  appStore.setBigScreen(true)
  router.push('/big-screen')
}
</script>

<template>
  <aside class="app-sider" :class="{ 'is-collapsed': collapsed }">
    <div class="sider-brand">
      <div class="brand-logo">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M3 17V7a2 2 0 0 1 2-2h9l3 3h2a2 2 0 0 1 2 2v7" />
          <path d="M3 17h18M7 21h10" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </svg>
      </div>
      <div v-show="!collapsed" class="brand-text">
        <strong>银犁冷链智脑</strong>
        <span>链聚银犁 · 智达西南</span>
      </div>
    </div>

    <nav class="sider-nav">
      <div v-for="group in menuGroups" :key="group.key" class="nav-group">
        <button
          class="nav-group__head"
          :class="{ 'is-active': group.children.some((c) => c.path === route.path) }"
          @click="toggleGroup(group.key)"
        >
          <span class="nav-group__icon">
            <el-icon><component :is="group.icon" /></el-icon>
          </span>
          <span v-show="!collapsed" class="nav-group__title">{{ group.title }}</span>
          <el-icon v-show="!collapsed" class="nav-group__arrow" :class="{ 'is-open': expandedKeys.includes(group.key) }">
            <ArrowDown />
          </el-icon>
        </button>

        <div v-show="!collapsed && expandedKeys.includes(group.key)" class="nav-group__body">
          <router-link
            v-for="child in group.children"
            :key="child.path"
            :to="child.path"
            class="nav-child"
            :class="{ 'is-active': route.path === child.path }"
          >
            <span class="nav-child__dot"></span>
            <span class="nav-child__text">{{ child.title }}</span>
            <span v-if="child.badgeKey && badgeCount(child.badgeKey)" class="nav-child__badge">
              {{ badgeCount(child.badgeKey) }}
            </span>
          </router-link>
        </div>

        <!-- 折叠态：悬浮显示子菜单 -->
        <el-popover v-if="collapsed" placement="right-start" :width="180" trigger="hover" :show-arrow="false">
          <template #reference>
            <span class="nav-group__collapsed-ref"></span>
          </template>
          <div class="collapsed-menu">
            <div class="collapsed-menu__title">{{ group.title }}</div>
            <router-link
              v-for="child in group.children"
              :key="child.path"
              :to="child.path"
              class="collapsed-menu__item"
              :class="{ 'is-active': route.path === child.path }"
            >
              {{ child.title }}
              <span v-if="child.badgeKey && badgeCount(child.badgeKey)" class="nav-child__badge">{{ badgeCount(child.badgeKey) }}</span>
            </router-link>
          </div>
        </el-popover>
      </div>
    </nav>

    <div class="sider-foot">
      <button class="bigscreen-btn" title="进入数字大屏模式" @click="goBigScreen">
        <el-icon><Monitor /></el-icon>
        <span v-show="!collapsed">数字大屏模式</span>
      </button>
      <div v-show="!collapsed" class="sider-foot__tip">
        <span class="dot"></span>
        系统运行正常 · v2.0 演示
      </div>
    </div>
  </aside>
</template>

<style scoped>
.app-sider {
  width: var(--sider-width);
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px 12px;
  background: var(--bg-sider);
  border-right: 1px solid var(--border-color);
  box-shadow: 6px 0 26px rgba(40, 127, 145, 0.06);
  transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  position: relative;
  z-index: 12;
}

.app-sider.is-collapsed {
  width: var(--sider-width-collapsed);
  padding: 16px 10px;
}

/* ---------- 品牌 ---------- */
.sider-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 6px 16px;
}

.brand-logo {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  background: var(--brand-gradient);
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.35);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  overflow: hidden;
  white-space: nowrap;
}

.brand-text strong {
  font-size: 16px;
  letter-spacing: 1.5px;
  color: var(--text-title);
}

.brand-text span {
  font-size: 10px;
  letter-spacing: 1px;
  color: var(--text-muted);
}

/* ---------- 导航 ---------- */
.sider-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 2px;
}

.nav-group {
  position: relative;
}

.nav-group__head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.24s ease;
}

.app-sider.is-collapsed .nav-group__head {
  justify-content: center;
  padding: 10px 0;
}

.nav-group__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 9px;
  font-size: 16px;
  background: var(--bg-soft);
  color: var(--brand-primary);
  transition: all 0.24s ease;
}

.nav-group__title {
  flex: 1;
  text-align: left;
  white-space: nowrap;
}

.nav-group__arrow {
  font-size: 12px;
  transition: transform 0.24s ease;
  color: var(--text-muted);
}

.nav-group__arrow.is-open {
  transform: rotate(180deg);
}

.nav-group__head:hover {
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
}

.nav-group__head.is-active {
  color: var(--brand-primary-dark);
}

.nav-group__head.is-active .nav-group__icon {
  background: var(--brand-gradient);
  color: #fff;
  box-shadow: 0 8px 16px rgba(85, 165, 179, 0.32);
}

.nav-group__collapsed-ref {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.nav-group__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 6px 18px;
}

.nav-child {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 9px;
  color: var(--text-secondary);
  font-size: 12.5px;
  transition: all 0.22s ease;
  position: relative;
  z-index: 2;
}

.nav-child__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--border-color);
  transition: all 0.22s ease;
  flex-shrink: 0;
}

.nav-child__text {
  flex: 1;
  white-space: nowrap;
}

.nav-child:hover {
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
}

.nav-child.is-active {
  color: #fff;
  background: var(--brand-primary-dark);
  font-weight: 600;
}

.nav-child.is-active .nav-child__dot {
  background: #fff;
}

.nav-child__badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 700;
  color: #fff;
  display: grid;
  place-items: center;
  background: var(--accent-red);
}

/* 折叠态激活指示 */
.app-sider.is-collapsed .nav-group__head.is-active {
  color: var(--brand-primary-dark);
}

/* ---------- 底部 ---------- */
.sider-foot {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bigscreen-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px;
  border: 1px dashed rgba(85, 165, 179, 0.5);
  border-radius: var(--radius-sm);
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.26s ease;
  font-family: inherit;
}

.bigscreen-btn:hover {
  background: var(--brand-gradient);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.3);
  transform: translateY(-2px);
}

.sider-foot__tip {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: var(--text-muted);
  padding-left: 4px;
}

.sider-foot__tip .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-green);
  box-shadow: 0 0 8px var(--accent-green);
}
</style>

<style>
/* 折叠态悬浮菜单（teleport 到 body） */
.collapsed-menu__title {
  padding: 8px 12px 6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-muted);
}

.collapsed-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.collapsed-menu__item:hover {
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
}

.collapsed-menu__item.is-active {
  color: #fff;
  background: var(--brand-primary-dark);
  font-weight: 600;
}

.collapsed-menu__item .nav-child__badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 700;
  color: #fff;
  display: grid;
  place-items: center;
  background: var(--accent-red);
}
</style>
