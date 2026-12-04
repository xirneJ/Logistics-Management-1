<script setup lang="ts">
import { computed } from 'vue'
import type { Courier } from '@/types'
import { COURIER_STATUS_MAP } from '@/mock'

const props = defineProps<{ courier: Courier }>()

const emit = defineEmits<{
  (e: 'detail', courier: Courier): void
  (e: 'call', courier: Courier): void
  (e: 'route', courier: Courier): void
}>()

const statusInfo = computed(() => COURIER_STATUS_MAP[props.courier.status])
</script>

<template>
  <article class="courier-card panel panel--hover">
    <header class="courier-card__head">
      <div class="avatar" :style="{ background: courier.avatarBg }">
        {{ courier.name.slice(0, 1) }}
        <span class="avatar__ring"></span>
      </div>
      <div class="courier-card__info">
        <div class="courier-card__name">
          <strong>{{ courier.name }}</strong>
          <span class="courier-card__id">编号 {{ courier.id }}</span>
        </div>
        <p class="courier-card__phone">
          <el-icon><Iphone /></el-icon>
          {{ courier.phoneMask }}
        </p>
      </div>
      <span class="status-tag" :style="{ color: statusInfo.color, background: `${statusInfo.color}1f` }">
        <i class="tag-dot"></i>
        {{ statusInfo.label }}
      </span>
    </header>

    <div class="courier-card__meta">
      <div class="meta-item">
        <span>负责区域</span>
        <strong>{{ courier.area }}</strong>
      </div>
      <div class="meta-item">
        <span>配送车辆</span>
        <strong>{{ courier.vehicle.split('·')[0] }}</strong>
      </div>
    </div>

    <div class="courier-card__stats">
      <div class="mini-stat">
        <span>今日派送</span>
        <strong class="num-font">{{ courier.todayCount }}</strong>
      </div>
      <div class="mini-stat">
        <span>已完成</span>
        <strong class="num-font">{{ courier.finished }}</strong>
      </div>
      <div class="mini-stat">
        <span>客户评分</span>
        <strong class="num-font">{{ courier.rating.toFixed(1) }}</strong>
      </div>
    </div>

    <div class="courier-card__progress">
      <div class="progress-head">
        <span>今日完成率</span>
        <em class="num-font">{{ courier.finishRate }}%</em>
      </div>
      <div class="progress-bar">
        <i :style="{ width: `${courier.finishRate}%` }"></i>
      </div>
    </div>

    <div class="courier-card__note">
      <el-icon><InfoFilled /></el-icon>
      <span>{{ courier.note }}</span>
    </div>

    <footer class="courier-card__actions">
      <button class="act-btn" @click="emit('detail', courier)">
        <el-icon><Document /></el-icon>
        查看详情
      </button>
      <button class="act-btn act-btn--primary" @click="emit('call', courier)">
        <el-icon><PhoneFilled /></el-icon>
        联系快递员
      </button>
      <button class="act-btn act-btn--ghost" @click="emit('route', courier)">
        <el-icon><Guide /></el-icon>
        配送路线
      </button>
    </footer>
  </article>
</template>

<style scoped>
.courier-card {
  padding: 16px 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

.courier-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  position: relative;
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 19px;
  font-weight: 700;
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.3);
}

.avatar__ring {
  position: absolute;
  inset: -5px;
  border-radius: 20px;
  border: 1px solid rgba(40, 127, 145, 0.45);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.courier-card:hover .avatar__ring {
  opacity: 1;
}

.courier-card__info {
  flex: 1;
  min-width: 0;
}

.courier-card__name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.courier-card__name strong {
  font-size: 16px;
  color: var(--text-title);
}

.courier-card__id {
  font-size: 11px;
  padding: 1px 8px;
  border-radius: 99px;
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
}

.courier-card__phone {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
  letter-spacing: 0.4px;
}

.status-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.courier-card__meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.meta-item {
  padding: 8px 11px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
}

.meta-item span {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
}

.meta-item strong {
  display: block;
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--text-primary);
}

.courier-card__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.mini-stat {
  text-align: center;
  padding: 8px 4px;
  border-radius: var(--radius-xs);
  background: var(--brand-gradient-soft);
  border: 1px solid var(--border-color-light);
}

.mini-stat span {
  display: block;
  font-size: 10.5px;
  color: var(--text-secondary);
}

.mini-stat strong {
  display: block;
  margin-top: 3px;
  font-size: 17px;
  font-weight: 800;
  color: var(--brand-primary-dark);
}

.progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.progress-head em {
  font-style: normal;
  font-weight: 700;
  color: var(--brand-primary);
}

.progress-bar {
  height: 7px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.progress-bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: var(--brand-gradient);
  transition: width 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

.courier-card__note {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--text-muted);
  padding: 8px 10px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
  min-height: 46px;
}

.courier-card__actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
  padding-top: 4px;
}

.act-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 6px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.26s ease;
  white-space: nowrap;
}

.act-btn:hover {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(85, 165, 179, 0.28);
}

.act-btn--primary {
  color: var(--brand-primary-dark);
  border-color: rgba(40, 127, 145, 0.5);
  background: var(--bg-soft);
}

.act-btn--ghost {
  flex: 0 0 auto;
  padding: 8px 12px;
}
</style>
