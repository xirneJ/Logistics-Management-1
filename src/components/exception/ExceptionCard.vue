<script setup lang="ts">
import { computed } from 'vue'
import type { ExceptionRecord } from '@/types'
import { EXCEPTION_LEVEL_MAP, EXCEPTION_STATUS_MAP } from '@/mock'

const props = defineProps<{ record: ExceptionRecord }>()
const emit = defineEmits<{ (e: 'handle', record: ExceptionRecord): void; (e: 'resolve', record: ExceptionRecord): void }>()

const levelInfo = computed(() => EXCEPTION_LEVEL_MAP[props.record.level])
const statusInfo = computed(() => EXCEPTION_STATUS_MAP[props.record.status])

const typeIcon: Record<string, string> = {
  延迟配送: 'Timer',
  地址错误: 'Location',
  联系不上客户: 'Phone',
  包裹损坏: 'Box',
  天气影响: 'Cloudy',
  交通管制: 'Van'
}
</script>

<template>
  <article class="ex-card panel panel--hover" :style="{ '--level-color': levelInfo.color }">
    <span class="ex-card__bar"></span>

    <header class="ex-card__head">
      <span class="ex-card__icon" :style="{ background: levelInfo.color }">
        <el-icon><component :is="typeIcon[record.type] || 'WarningFilled'" /></el-icon>
      </span>
      <div class="ex-card__title">
        <h3>{{ record.type }}</h3>
        <p class="num-font">{{ record.id }}</p>
      </div>
      <div class="ex-card__tags">
        <span class="ex-tag" :style="{ color: levelInfo.color, background: `${levelInfo.color}1f` }">
          <i class="tag-dot"></i>{{ levelInfo.label }}
        </span>
        <span class="ex-tag" :style="{ color: statusInfo.color, background: `${statusInfo.color}1f` }">
          {{ statusInfo.label }}
        </span>
      </div>
    </header>

    <p class="ex-card__desc">{{ record.desc }}</p>

    <div class="ex-card__meta">
      <div class="ex-meta">
        <span>关联订单</span>
        <strong class="num-font">{{ record.orderId }}</strong>
      </div>
      <div class="ex-meta">
        <span>客户</span>
        <strong>{{ record.customer }}</strong>
      </div>
      <div class="ex-meta">
        <span>负责快递员</span>
        <strong>{{ record.courier }}</strong>
      </div>
      <div class="ex-meta">
        <span>发生时间</span>
        <strong class="num-font">{{ record.time }}</strong>
      </div>
    </div>

    <div class="ex-card__location">
      <el-icon><LocationInformation /></el-icon>
      {{ record.location }}
    </div>

    <div class="ex-card__suggest">
      <el-icon><MagicStick /></el-icon>
      <span><b>AI 建议：</b>{{ record.suggestion }}</span>
    </div>

    <div v-if="record.status !== 'pending'" class="ex-card__progress">
      <div class="progress-head">
        <span>处理进度</span>
        <em class="num-font">{{ record.progress }}%</em>
      </div>
      <div class="progress-bar">
        <i :style="{ width: `${record.progress}%`, background: statusInfo.color }"></i>
      </div>
    </div>

    <footer class="ex-card__actions">
      <el-button
        :type="record.status === 'resolved' ? 'success' : 'primary'"
        size="small"
        :disabled="record.status === 'resolved'"
        @click="record.status === 'resolved' ? null : record.status === 'pending' ? emit('handle', record) : emit('resolve', record)"
      >
        <el-icon>
          <CircleCheck v-if="record.status === 'resolved'" />
          <Tools v-else />
        </el-icon>
        <span style="margin-left: 5px">
          {{ record.status === 'resolved' ? '已解决' : record.status === 'processing' ? '标记完成' : '立即处理' }}
        </span>
      </el-button>
      <el-button size="small" @click="emit('handle', record)">
        <el-icon><View /></el-icon>
        <span style="margin-left: 5px">处理详情</span>
      </el-button>
    </footer>
  </article>
</template>

<style scoped>
.ex-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 16px 18px 14px;
  height: 100%;
  overflow: hidden;
}

.ex-card__bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: var(--level-color);
  box-shadow: 0 0 14px var(--level-color);
}

.ex-card__head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.ex-card__icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 20px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
}

.ex-card__title {
  flex: 1;
  min-width: 0;
}

.ex-card__title h3 {
  font-size: 15.5px;
  color: var(--text-title);
}

.ex-card__title p {
  margin-top: 3px;
  font-size: 11px;
  color: var(--text-muted);
}

.ex-card__tags {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: flex-end;
}

.ex-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.ex-card__desc {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.ex-card__meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.ex-meta {
  padding: 8px 11px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
}

.ex-meta span {
  display: block;
  font-size: 10.5px;
  color: var(--text-muted);
}

.ex-meta strong {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ex-card__location {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.ex-card__suggest {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 9px 11px;
  border-radius: var(--radius-xs);
  background: var(--brand-gradient-soft);
  border: 1px dashed rgba(40, 127, 145, 0.45);
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.ex-card__suggest .el-icon {
  color: var(--brand-primary);
  margin-top: 2px;
}

.ex-card__suggest b {
  color: var(--brand-primary-dark);
}

.progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.progress-head em {
  font-style: normal;
  font-weight: 700;
}

.progress-bar {
  height: 6px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.progress-bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.ex-card__actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
  padding-top: 4px;
}
</style>
