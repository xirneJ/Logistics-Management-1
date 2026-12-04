<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { buildFallbackTrack, DEFAULT_TRACK_CODE, trackCompanies, trackDatabase } from '@/mock'
import { useTransportStore } from '@/stores/transport'
import type { TrackInfo, VehicleOrder } from '@/types'
import PanelCard from '@/components/common/PanelCard.vue'
import TrackMapSimulator from '@/components/track/TrackMapSimulator.vue'
import TrackTimeline from '@/components/track/TrackTimeline.vue'

const route = useRoute()
const transportStore = useTransportStore()

const code = ref(DEFAULT_TRACK_CODE)
const company = ref('顺丰速运')
const loading = ref(false)
const result = ref<TrackInfo | null>(null)
const history = ref<string[]>([DEFAULT_TRACK_CODE, 'ZL202609110007', 'ZL202609110002'])
const speed = ref(46)
const subscribed = ref(false)
const matchedOrder = ref<VehicleOrder | null>(null)

let speedTimer = 0

const statusColor = computed(() => {
  switch (result.value?.statusKey) {
    case 'delivered':
      return '#2fb37a'
    case 'exception':
      return '#f4553d'
    case 'pending':
      return '#ffb020'
    default:
      return '#55a5b3'
  }
})

const search = () => {
  const target = code.value.trim()
  if (!target) {
    ElMessage.warning('请输入快递单号')
    return
  }
  loading.value = true
  window.setTimeout(() => {
    const found = trackDatabase[target]
    result.value = found ? { ...found, nodes: found.nodes.map((n) => ({ ...n })) } : buildFallbackTrack(target, company.value)
    result.value.company = found ? found.company : company.value
    loading.value = false
    if (!history.value.includes(target)) {
      history.value = [target, ...history.value].slice(0, 5)
    }
    if (target !== DEFAULT_TRACK_CODE && !found) {
      ElMessage({ message: '未在演示数据库中找到该单号，已生成模拟轨迹', type: 'info', duration: 2200 })
    } else {
      ElMessage({ message: '快递信息查询成功', type: 'success', duration: 1600 })
    }
  }, 720)
}

const useHistory = (item: string) => {
  code.value = item
  search()
}

const resetSubscribe = () => {
  subscribed.value = !subscribed.value
  ElMessage({ message: subscribed.value ? '已订阅该单号物流提醒' : '已取消订阅', type: 'success', duration: 1500 })
}

onMounted(() => {
  const incoming = (route.query.code as string | undefined)?.trim()
  if (incoming) code.value = incoming
  search()
  speedTimer = window.setInterval(() => {
    speed.value = Math.max(18, Math.min(88, speed.value + Math.round((Math.random() - 0.5) * 10)))
    // 选车订单进度模拟递增
    if (matchedOrder.value && matchedOrder.value.progress < 96) {
      matchedOrder.value = {
        ...matchedOrder.value,
        progress: Math.min(96, matchedOrder.value.progress + Math.round(Math.random() * 4 + 2))
      }
      if (result.value && matchedOrder.value) {
        result.value = { ...result.value, progress: matchedOrder.value.progress }
      }
    }
  }, 2600)
})

watch(
  () => route.query.code,
  (v) => {
    const next = (v as string | undefined)?.trim()
    if (next && next !== code.value) {
      code.value = next
      search()
    }
  }
)
</script>

<template>
  <div class="page-wrap">
    <div class="page-head">
      <div>
        <h1 class="page-head__title">
          快递实时查询 <span>Real-time Tracking</span>
        </h1>
        <p class="page-head__desc">输入快递单号即可查看实时位置、物流轨迹与 AI 送达时间预测</p>
      </div>
    </div>

    <!-- 查询面板 -->
    <div class="panel search-panel anim-up">
      <div class="search-panel__form">
        <div class="search-input">
          <el-icon class="search-input__icon"><Search /></el-icon>
          <input v-model="code" placeholder="请输入快递单号，如 SF202609110001" @keyup.enter="search" />
          <span v-if="code" class="search-input__clear" @click="code = ''">
            <el-icon><CircleCloseFilled /></el-icon>
          </span>
        </div>

        <el-select v-model="company" class="search-select" placeholder="选择快递公司">
          <el-option v-for="item in trackCompanies" :key="item" :label="item" :value="item" />
        </el-select>

        <el-button type="primary" size="large" :loading="loading" class="search-btn" @click="search">
          <el-icon v-if="!loading"><Search /></el-icon>
          <span style="margin-left: 6px">立即查询</span>
        </el-button>
      </div>

      <div class="search-panel__history">
        <span class="history-label">
          <el-icon><Clock /></el-icon>
          常用单号
        </span>
        <button v-for="item in history" :key="item" class="history-chip" @click="useHistory(item)">
          {{ item }}
        </button>
      </div>
    </div>

    <el-row v-if="result" :gutter="18">
      <!-- 模拟地图 -->
      <el-col :xs="24" :lg="15" class="mb-18">
        <PanelCard title="配送位置实时追踪" sub="高德风格模拟地图" height="492px">
          <template #extra>
            <el-tag type="success" effect="light" size="small">
              <i class="live-dot"></i>
              车辆实时移动
            </el-tag>
          </template>
          <div class="map-slot">
            <TrackMapSimulator
              :progress="result.progress"
              :origin="result.sender"
              :dest="'成都高新区配送站'"
              :current="result.current"
              :speed="speed"
            />
          </div>
        </PanelCard>
      </el-col>

      <!-- 快递信息 -->
      <el-col :xs="24" :lg="9" class="mb-18">
        <PanelCard title="快递基础信息" sub="运单详情" height="492px">
          <template #extra>
            <el-button link type="primary" @click="resetSubscribe">
              <el-icon><Bell /></el-icon>
              <span style="margin-left: 4px">{{ subscribed ? '已订阅' : '订阅提醒' }}</span>
            </el-button>
          </template>

          <div class="info-head">
            <div class="info-head__code">
              <span>快递单号</span>
              <strong class="num-font">{{ result.code }}</strong>
              <el-button link type="primary" size="small" @click="ElMessage.success('单号已复制')">复制</el-button>
            </div>
            <div class="info-head__status" :style="{ background: `${statusColor}1f`, color: statusColor }">
              <span class="tag-dot"></span>
              {{ result.status }}
            </div>
          </div>

          <div class="info-progress">
            <div class="info-progress__bar">
              <i :style="{ width: `${result.progress}%` }"></i>
            </div>
            <span class="num-font">{{ result.progress }}%</span>
          </div>

          <ul class="info-list">
            <li>
              <span class="info-list__label"><el-icon><Van /></el-icon>快递公司</span>
              <strong>{{ result.company }}</strong>
            </li>
            <li>
              <span class="info-list__label"><el-icon><LocationInformation /></el-icon>当前位置</span>
              <strong>{{ result.current }}</strong>
            </li>
            <li>
              <span class="info-list__label"><el-icon><AlarmClock /></el-icon>预计送达</span>
              <strong class="text-run">{{ result.eta }}</strong>
            </li>
            <li>
              <span class="info-list__label"><el-icon><Box /></el-icon>包裹重量</span>
              <strong class="num-font">{{ result.weight }}</strong>
            </li>
            <li>
              <span class="info-list__label"><el-icon><Position /></el-icon>寄件地址</span>
              <strong class="ellipsis">{{ result.sender }}</strong>
            </li>
            <li>
              <span class="info-list__label"><el-icon><House /></el-icon>收件地址</span>
              <strong class="ellipsis">{{ result.receiver }}</strong>
            </li>
          </ul>

          <div class="ai-eta">
            <div class="ai-eta__icon">
              <el-icon><MagicStick /></el-icon>
            </div>
            <div class="ai-eta__body">
              <div class="ai-eta__title">AI 时效预测</div>
              <p>预计 <b>{{ result.eta }}</b> 送达，置信度 <b>96%</b>，当前路况通畅，无延误风险。</p>
            </div>
          </div>
        </PanelCard>
      </el-col>
    </el-row>

    <!-- 物流轨迹 -->
    <PanelCard v-if="result" title="物流轨迹时间轴" sub="按时间正序排列" :hoverable="false">
      <template #extra>
        <el-tag effect="light" size="small">共 {{ result.nodes.length }} 条轨迹</el-tag>
      </template>
      <TrackTimeline :nodes="result.nodes" />
    </PanelCard>
  </div>
</template>

<style scoped>
.search-panel {
  padding: 18px 20px;
  margin-bottom: 18px;
}

.search-panel__form {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input {
  position: relative;
  flex: 1;
  min-width: 280px;
  display: flex;
  align-items: center;
  height: 44px;
  padding: 0 14px 0 42px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color);
  transition: all 0.28s ease;
}

.search-input:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(40, 127, 145, 0.16);
}

.search-input__icon {
  position: absolute;
  left: 15px;
  font-size: 17px;
  color: var(--brand-primary);
}

.search-input input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--text-primary);
  font-family: inherit;
  letter-spacing: 0.6px;
}

.search-input input::placeholder {
  color: var(--text-muted);
  letter-spacing: 0;
}

.search-input__clear {
  cursor: pointer;
  color: var(--text-muted);
  font-size: 16px;
  transition: color 0.2s ease;
}

.search-input__clear:hover {
  color: var(--accent-red);
}

.search-select {
  width: 170px;
}

.search-btn {
  height: 44px;
  padding: 0 30px;
}

.search-panel__history {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.history-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-muted);
}

.history-chip {
  padding: 4px 12px;
  border-radius: 99px;
  border: 1px dashed var(--border-color);
  background: var(--bg-soft);
  color: var(--text-secondary);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.26s ease;
}

.history-chip:hover {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(85, 165, 179, 0.28);
}

.map-slot {
  height: 416px;
}

/* 快递信息 */
.info-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--border-color);
}

.info-head__code {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.info-head__code span {
  font-size: 11.5px;
  color: var(--text-muted);
}

.info-head__code strong {
  font-size: 15px;
  color: var(--text-title);
  letter-spacing: 0.5px;
}

.info-head__status {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 99px;
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
}

.info-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 14px 0 6px;
}

.info-progress__bar {
  flex: 1;
  height: 8px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.info-progress__bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: var(--brand-gradient);
  box-shadow: 0 0 12px rgba(85, 165, 179, 0.5);
  transition: width 1s ease;
}

.info-progress span {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--brand-primary);
}

.info-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.info-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px dashed var(--border-color-light);
  font-size: 12.5px;
}

.info-list li:last-child {
  border-bottom: none;
}

.info-list__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: 88px;
  flex-shrink: 0;
  color: var(--text-muted);
}

.info-list strong {
  flex: 1;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.5;
}

.ellipsis {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ai-eta {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px dashed rgba(40, 127, 145, 0.45);
}

.ai-eta__icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  background: var(--brand-gradient);
  font-size: 15px;
}

.ai-eta__title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--brand-primary-dark);
}

.ai-eta__body p {
  margin-top: 3px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.ai-eta__body b {
  color: var(--brand-primary);
}

.live-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2fb37a;
  margin-right: 4px;
  vertical-align: middle;
  animation: dotPulse 1.6s infinite;
}

@keyframes dotPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(47, 179, 122, 0.6);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(47, 179, 122, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(47, 179, 122, 0);
  }
}

/* 选车订单信息 */
.order-meta {
  display: grid;
  grid-template-columns: 200px 1fr 1.4fr;
  gap: 18px;
  align-items: stretch;
}

.order-meta__hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 18px;
  border-radius: 14px;
  color: #fff;
  box-shadow: 0 12px 26px rgba(85, 165, 179, 0.28);
  text-align: center;
}

.order-meta__emoji {
  font-size: 48px;
}

.order-meta__hero strong {
  font-size: 16px;
  font-weight: 800;
  margin-top: 4px;
}

.order-meta__hero span {
  font-size: 12px;
  opacity: 0.88;
  letter-spacing: 0.5px;
}

.order-meta__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.order-meta__grid > div {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-soft);
}

.order-meta__grid span {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
}

.order-meta__grid strong {
  display: block;
  margin-top: 3px;
  font-size: 13px;
  color: var(--text-title);
}

.order-meta__grid strong.ok {
  color: #2fb37a;
}

.order-meta__grid strong.text-run {
  color: var(--brand-primary);
}

.order-meta__grid strong.price {
  color: #55a5b3;
  font-weight: 800;
}

.order-meta__grid strong.risk--low {
  color: #2fb37a;
}

.order-meta__grid strong.risk--medium {
  color: #c8631d;
}

.order-meta__grid strong.risk--high {
  color: #f4553d;
}

.order-meta__safety {
  padding: 14px 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(47, 179, 122, 0.14), rgba(255, 217, 121, 0.1));
  border: 1px solid rgba(47, 179, 122, 0.3);
}

.order-meta__safety strong {
  display: block;
  font-size: 13px;
  color: var(--text-title);
  margin-bottom: 8px;
}

.order-meta__safety ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px 14px;
}

.order-meta__safety li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.order-meta__safety li .el-icon {
  color: #2fb37a;
}

@media (max-width: 980px) {
  .order-meta {
    grid-template-columns: 1fr;
  }
}
</style>
