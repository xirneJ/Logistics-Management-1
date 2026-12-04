<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { aiScore, peakRisks, predictItems, routeAdvices } from '@/mock'
import { randomIn } from '@/utils/format'

const tabs = [
  { key: 'eta', label: '时效预测', icon: 'Timer' },
  { key: 'route', label: '路线优化', icon: 'Guide' },
  { key: 'risk', label: '风险提醒', icon: 'Warning' }
]

const active = ref('eta')
const loading = ref(false)
const predicts = ref(predictItems.map((item) => ({ ...item })))
const advices = ref(routeAdvices.map((item) => ({ ...item })))
const risks = ref(peakRisks.map((item) => ({ ...item })))
const score = ref(aiScore.total)

const scoreColor = computed(() => [
  { offset: 0, color: '#c4e3e6' },
  { offset: 1, color: '#55a5b3' }
])

const levelMap: Record<string, { color: string; label: string }> = {
  high: { color: '#f4553d', label: '高' },
  medium: { color: '#ffb020', label: '中' },
  low: { color: '#4a8cf7', label: '低' }
}

const etaOptions = ['18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30']

const refresh = () => {
  loading.value = true
  window.setTimeout(() => {
    predicts.value = predicts.value.map((item) => ({
      ...item,
      confidence: randomIn(83, 99),
      risk: randomIn(6, 46),
      eta: etaOptions[randomIn(0, etaOptions.length - 1)]
    }))
    risks.value = risks.value.map((item) => ({
      ...item,
      level: (['high', 'medium', 'low'] as const)[randomIn(0, 2)]
    }))
    score.value = randomIn(88, 97, 1)
    loading.value = false
    ElMessage({ message: 'AI 预测模型已重新计算完成', type: 'success', duration: 1600 })
  }, 900)
}

/** 让评分缓慢呼吸，模拟实时刷新 */
const timer = window.setInterval(() => {
  score.value = Number(Math.min(98, Math.max(86, score.value + (Math.random() - 0.5) * 0.8)).toFixed(1))
}, 3600)

onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <div class="ai-panel">
    <div class="ai-score">
      <el-progress
        type="dashboard"
        :percentage="score"
        :width="104"
        :stroke-width="9"
        :color="scoreColor"
      >
        <template #default="{ percentage }">
          <div class="ai-score__inner">
            <strong class="num-font">{{ percentage }}</strong>
            <span>AI 调度评分</span>
          </div>
        </template>
      </el-progress>
      <div class="ai-score__dims">
        <div v-for="dim in aiScore.dimensions" :key="dim.name" class="dim">
          <span class="dim__name">{{ dim.name }}</span>
          <div class="dim__bar">
            <i :style="{ width: `${dim.value}%` }"></i>
          </div>
          <em class="num-font">{{ dim.value }}</em>
        </div>
      </div>
    </div>

    <div class="ai-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="ai-tab"
        :class="{ 'is-active': active === tab.key }"
        @click="active = tab.key"
      >
        <el-icon><component :is="tab.icon" /></el-icon>
        {{ tab.label }}
      </button>
      <button class="ai-refresh" :class="{ 'is-loading': loading }" @click="refresh">
        <el-icon><Refresh /></el-icon>
      </button>
    </div>

    <div v-loading="loading" class="ai-body">
      <!-- 时效预测 -->
      <div v-if="active === 'eta'" class="ai-list">
        <div v-for="item in predicts" :key="item.orderId" class="eta-item">
          <div class="eta-item__head">
            <span class="eta-item__id">{{ item.orderId }}</span>
            <span class="eta-item__time num-font">
              <el-icon><Clock /></el-icon>
              {{ item.eta }}
            </span>
          </div>
          <p class="eta-item__route">{{ item.route }}</p>
          <div class="eta-item__bars">
            <div class="bar-line">
              <span>置信度</span>
              <div class="bar-line__track"><i class="is-green" :style="{ width: `${item.confidence}%` }"></i></div>
              <em class="num-font">{{ item.confidence }}%</em>
            </div>
            <div class="bar-line">
              <span>延误风险</span>
              <div class="bar-line__track">
                <i :class="item.risk > 30 ? 'is-red' : 'is-orange'" :style="{ width: `${item.risk}%` }"></i>
              </div>
              <em class="num-font">{{ item.risk }}%</em>
            </div>
          </div>
        </div>
      </div>

      <!-- 路线优化 -->
      <div v-else-if="active === 'route'" class="ai-list">
        <div v-for="item in advices" :key="item.id" class="advice-item">
          <span class="advice-item__icon" :style="{ background: levelMap[item.level].color }">
            <el-icon><component :is="item.icon" /></el-icon>
          </span>
          <div class="advice-item__body">
            <div class="advice-item__title">
              {{ item.title }}
              <b class="advice-item__gain">{{ item.gain }}</b>
            </div>
            <p>{{ item.content }}</p>
          </div>
        </div>
      </div>

      <!-- 风险提醒 -->
      <div v-else class="ai-list">
        <div v-for="item in risks" :key="item.id" class="risk-item">
          <div class="risk-item__head">
            <span class="risk-item__level" :style="{ background: levelMap[item.level].color }">
              {{ levelMap[item.level].label }}风险
            </span>
            <strong>{{ item.title }}</strong>
            <em class="risk-item__time">{{ item.timeRange }}</em>
          </div>
          <p class="risk-item__desc">{{ item.desc }}</p>
          <p class="risk-item__sug">
            <el-icon><MagicStick /></el-icon>
            {{ item.suggestion }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 14px;
}

.ai-score {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px solid var(--border-color);
}

.ai-score__inner {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.ai-score__inner strong {
  font-size: 22px;
  color: var(--brand-primary-dark);
}

.ai-score__inner span {
  font-size: 10.5px;
  color: var(--text-secondary);
}

.ai-score__dims {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.dim {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--text-secondary);
}

.dim__name {
  width: 56px;
  flex-shrink: 0;
}

.dim__bar {
  flex: 1;
  height: 6px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.dim__bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: var(--brand-gradient);
  transition: width 0.8s ease;
}

.dim em {
  width: 26px;
  text-align: right;
  font-style: normal;
  font-weight: 700;
  color: var(--text-primary);
}

.ai-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ai-tab {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 8px 6px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.26s ease;
  font-family: inherit;
}

.ai-tab:hover {
  color: var(--brand-primary-dark);
  border-color: rgba(40, 127, 145, 0.45);
}

.ai-tab.is-active {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
  box-shadow: 0 8px 18px rgba(85, 165, 179, 0.28);
}

.ai-refresh {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  border: 1px dashed rgba(40, 127, 145, 0.5);
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
  cursor: pointer;
  transition: all 0.26s ease;
}

.ai-refresh:hover {
  background: var(--brand-gradient);
  color: #fff;
}

.ai-refresh.is-loading {
  animation: spinSlow 0.9s linear infinite;
}

.ai-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 4px;
}

.ai-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 时效预测 */
.eta-item {
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  transition: all 0.28s ease;
}

.eta-item:hover {
  transform: translateX(4px);
  border-color: rgba(40, 127, 145, 0.45);
  box-shadow: var(--shadow-sm);
}

.eta-item__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.eta-item__id {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-title);
}

.eta-item__time {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
  color: var(--brand-primary);
}

.eta-item__route {
  margin: 5px 0 8px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.eta-item__bars {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bar-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--text-secondary);
}

.bar-line__track {
  flex: 1;
  height: 6px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.bar-line__track i {
  display: block;
  height: 100%;
  border-radius: 99px;
  transition: width 0.8s ease;
}

.is-green {
  background: linear-gradient(90deg, #7fd8a8, #2fb37a);
}

.is-orange {
  background: linear-gradient(90deg, #c4e3e6, #55a5b3);
}

.is-red {
  background: linear-gradient(90deg, #ffa58f, #f4553d);
}

.bar-line em {
  width: 34px;
  text-align: right;
  font-style: normal;
  font-weight: 700;
  color: var(--text-primary);
}

/* 路线优化 */
.advice-item {
  display: flex;
  gap: 11px;
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  transition: all 0.28s ease;
}

.advice-item:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-sm);
  border-color: rgba(40, 127, 145, 0.4);
}

.advice-item__icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 16px;
  box-shadow: 0 8px 16px rgba(85, 165, 179, 0.24);
}

.advice-item__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-title);
  flex-wrap: wrap;
}

.advice-item__gain {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 99px;
  color: #2fb37a;
  background: rgba(47, 179, 122, 0.12);
}

.advice-item__body p {
  margin-top: 5px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

/* 风险提醒 */
.risk-item {
  padding: 12px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  border-left: 3px solid var(--brand-primary);
  transition: all 0.28s ease;
}

.risk-item:hover {
  transform: translateX(4px);
  box-shadow: var(--shadow-sm);
}

.risk-item__head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.risk-item__level {
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  padding: 2px 8px;
  border-radius: 99px;
}

.risk-item__head strong {
  font-size: 13px;
  color: var(--text-title);
}

.risk-item__time {
  margin-left: auto;
  font-size: 11px;
  font-style: normal;
  color: var(--text-muted);
}

.risk-item__desc {
  margin: 7px 0 6px;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.risk-item__sug {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--brand-primary-dark);
  padding: 7px 10px;
  border-radius: 10px;
  background: var(--bg-soft);
}
</style>
