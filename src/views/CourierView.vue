<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { couriers, COURIER_STATUS_MAP, orders } from '@/mock'
import type { Courier, CourierStatus } from '@/types'
import PanelCard from '@/components/common/PanelCard.vue'
import CourierCard from '@/components/courier/CourierCard.vue'
import DialDialog from '@/components/courier/DialDialog.vue'
import RouteDialog from '@/components/courier/RouteDialog.vue'

const keyword = ref('')
const statusFilter = ref<CourierStatus | 'all'>('all')
const areaFilter = ref<string>('all')

const dialVisible = ref(false)
const routeVisible = ref(false)
const detailVisible = ref(false)
const activeCourier = ref<Courier | null>(null)

const areas = computed(() => ['all', ...Array.from(new Set(couriers.map((item) => item.area)))])

const statusOptions = computed(() => [
  { value: 'all', label: `全部状态 (${couriers.length})` },
  ...(Object.keys(COURIER_STATUS_MAP) as CourierStatus[]).map((key) => ({
    value: key,
    label: `${COURIER_STATUS_MAP[key].label} (${couriers.filter((item) => item.status === key).length})`
  }))
])

const list = computed(() =>
  couriers.filter((item) => {
    const kw = keyword.value.trim().toLowerCase()
    const matchKeyword =
      !kw ||
      item.name.toLowerCase().includes(kw) ||
      item.id.includes(kw) ||
      item.area.toLowerCase().includes(kw) ||
      item.phone.includes(kw)
    const matchStatus = statusFilter.value === 'all' || item.status === statusFilter.value
    const matchArea = areaFilter.value === 'all' || item.area === areaFilter.value
    return matchKeyword && matchStatus && matchArea
  })
)

const overview = computed(() => {
  const total = couriers.length
  const online = couriers.filter((item) => item.status === 'delivering' || item.status === 'idle').length
  const delivering = couriers.filter((item) => item.status === 'delivering').length
  const todayTotal = couriers.reduce((sum, item) => sum + item.todayCount, 0)
  const avgRate = couriers.reduce((sum, item) => sum + item.finishRate, 0) / total
  return [
    { label: '在册快递员', value: `${total}`, unit: '人', icon: 'UserFilled', color: '#55a5b3' },
    { label: '在线人数', value: `${online}`, unit: '人', icon: 'Connection', color: '#2fb37a' },
    { label: '配送中', value: `${delivering}`, unit: '人', icon: 'Van', color: '#ffb020' },
    { label: '今日派送总量', value: `${todayTotal}`, unit: '件', icon: 'Box', color: '#4a8cf7' },
    { label: '平均完成率', value: avgRate.toFixed(1), unit: '%', icon: 'TrendCharts', color: '#9b6cf7' }
  ]
})

const courierOrders = computed(() => {
  if (!activeCourier.value) return []
  return orders.filter((item) => item.courierId === activeCourier.value?.id).slice(0, 5)
})

const openDetail = (courier: Courier) => {
  activeCourier.value = courier
  detailVisible.value = true
}

const openDial = (courier: Courier) => {
  activeCourier.value = courier
  dialVisible.value = true
}

const openRoute = (courier: Courier) => {
  activeCourier.value = courier
  routeVisible.value = true
}

const reset = () => {
  keyword.value = ''
  statusFilter.value = 'all'
  areaFilter.value = 'all'
  ElMessage({ message: '筛选条件已重置', type: 'success', duration: 1400 })
}
</script>

<template>
  <div class="page-wrap">
    <div class="page-head">
      <div>
        <h1 class="page-head__title">
          快递员管理 <span>Courier Center</span>
        </h1>
        <p class="page-head__desc">实时掌握快递员状态、派送效率与配送路线，支持一键模拟拨号</p>
      </div>
      <el-button @click="reset">
        <el-icon><RefreshLeft /></el-icon>
        <span style="margin-left: 6px">重置筛选</span>
      </el-button>
    </div>

    <!-- 概览 -->
    <div class="overview stagger">
      <div v-for="item in overview" :key="item.label" class="overview-card panel">
        <span class="overview-card__icon" :style="{ background: item.color, boxShadow: `0 10px 20px ${item.color}44` }">
          <el-icon><component :is="item.icon" /></el-icon>
        </span>
        <div>
          <p class="overview-card__label">{{ item.label }}</p>
          <strong class="overview-card__value num-font">{{ item.value }}<small>{{ item.unit }}</small></strong>
        </div>
      </div>
    </div>

    <!-- 筛选 -->
    <div class="panel filter-panel mb-18">
      <div class="filter-panel__row">
        <div class="filter-input">
          <el-icon><Search /></el-icon>
          <input v-model="keyword" placeholder="搜索姓名 / 编号 / 负责区域 / 手机号" />
        </div>
        <el-select v-model="statusFilter" class="filter-select" placeholder="全部状态">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="areaFilter" class="filter-select" placeholder="全部区域">
          <el-option v-for="item in areas" :key="item" :label="item === 'all' ? '全部区域' : item" :value="item" />
        </el-select>
        <span class="filter-result">
          共 <b class="num-font">{{ list.length }}</b> 名快递员
        </span>
      </div>
    </div>

    <!-- 列表 -->
    <el-row v-if="list.length" :gutter="18">
      <el-col v-for="courier in list" :key="courier.id" :xs="24" :sm="12" :lg="8" class="mb-18">
        <CourierCard :courier="courier" @detail="openDetail" @call="openDial" @route="openRoute" />
      </el-col>
    </el-row>
    <el-empty v-else description="没有符合条件的快递员" />

    <!-- 模拟拨号 -->
    <DialDialog v-model="dialVisible" :courier="activeCourier" />

    <!-- 配送路线 -->
    <RouteDialog v-model="routeVisible" :courier="activeCourier" />

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailVisible" size="440px" :title="`快递员详情 · ${activeCourier?.name ?? ''}`">
      <div v-if="activeCourier" class="detail">
        <div class="detail__head">
          <div class="detail__avatar" :style="{ background: activeCourier.avatarBg }">
            {{ activeCourier.name.slice(0, 1) }}
          </div>
          <div class="detail__meta">
            <h3>{{ activeCourier.name }}</h3>
            <p>编号 {{ activeCourier.id }} · 入职 {{ activeCourier.joinedAt }}</p>
            <span
              class="detail__status"
              :style="{
                color: COURIER_STATUS_MAP[activeCourier.status].color,
                background: `${COURIER_STATUS_MAP[activeCourier.status].color}1f`
              }"
            >
              {{ COURIER_STATUS_MAP[activeCourier.status].label }}
            </span>
          </div>
        </div>

        <div class="detail__grid">
          <div class="detail-cell">
            <span>联系电话</span>
            <strong class="num-font">{{ activeCourier.phone }}</strong>
          </div>
          <div class="detail-cell">
            <span>负责区域</span>
            <strong>{{ activeCourier.area }}</strong>
          </div>
          <div class="detail-cell">
            <span>配送车辆</span>
            <strong>{{ activeCourier.vehicle }}</strong>
          </div>
          <div class="detail-cell">
            <span>客户评分</span>
            <strong class="num-font">{{ activeCourier.rating.toFixed(1) }} / 5.0</strong>
          </div>
          <div class="detail-cell">
            <span>今日派送</span>
            <strong class="num-font">{{ activeCourier.finished }} / {{ activeCourier.todayCount }} 件</strong>
          </div>
          <div class="detail-cell">
            <span>完成率</span>
            <strong class="num-font">{{ activeCourier.finishRate }}%</strong>
          </div>
        </div>

        <div class="detail__block">
          <h4><el-icon><Guide /></el-icon>配送线路</h4>
          <p>{{ activeCourier.routeFrom }} → {{ activeCourier.routeTo }}</p>
        </div>

        <div class="detail__block">
          <h4><el-icon><InfoFilled /></el-icon>备注</h4>
          <p>{{ activeCourier.note }}</p>
        </div>

        <div class="detail__block">
          <h4><el-icon><Tickets /></el-icon>近期配送订单</h4>
          <div v-if="courierOrders.length" class="detail-orders">
            <div v-for="item in courierOrders" :key="item.id" class="detail-order">
              <span class="detail-order__id">{{ item.id }}</span>
              <span class="detail-order__goods">{{ item.goods }}</span>
              <el-tag
                size="small"
                effect="light"
                :type="item.status === 'delivered' ? 'success' : item.status === 'exception' ? 'danger' : 'warning'"
              >
                {{ item.status === 'delivered' ? '已送达' : item.status === 'exception' ? '异常' : '运输中' }}
              </el-tag>
            </div>
          </div>
          <p v-else class="detail__empty">暂无关联订单</p>
        </div>

        <div class="detail__actions">
          <el-button type="primary" @click="openDial(activeCourier)">
            <el-icon><PhoneFilled /></el-icon>
            <span style="margin-left: 6px">模拟拨号</span>
          </el-button>
          <el-button @click="openRoute(activeCourier)">
            <el-icon><Guide /></el-icon>
            <span style="margin-left: 6px">查看配送路线</span>
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.overview {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 18px;
}

@media (max-width: 1400px) {
  .overview {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.overview-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-glow);
}

.overview-card__icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 20px;
}

.overview-card__label {
  font-size: 12px;
  color: var(--text-secondary);
}

.overview-card__value {
  display: block;
  margin-top: 3px;
  font-size: 21px;
  font-weight: 800;
  color: var(--text-title);
}

.overview-card__value small {
  margin-left: 3px;
  font-size: 11.5px;
  color: var(--text-muted);
  font-weight: 500;
}

.filter-panel {
  padding: 14px 18px;
}

.filter-panel__row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-input {
  position: relative;
  flex: 1;
  min-width: 240px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color);
  transition: all 0.26s ease;
}

.filter-input:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(40, 127, 145, 0.16);
}

.filter-input .el-icon {
  color: var(--brand-primary);
}

.filter-input input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13.5px;
  color: var(--text-primary);
  font-family: inherit;
}

.filter-select {
  width: 190px;
}

.filter-result {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.filter-result b {
  color: var(--brand-primary);
  font-size: 15px;
}

/* 抽屉 */
.detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail__head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
}

.detail__avatar {
  width: 60px;
  height: 60px;
  border-radius: 20px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  box-shadow: 0 12px 24px rgba(85, 165, 179, 0.3);
}

.detail__meta h3 {
  font-size: 18px;
  color: var(--text-title);
}

.detail__meta p {
  margin: 4px 0 7px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.detail__status {
  display: inline-block;
  padding: 3px 11px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 700;
}

.detail__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.detail-cell {
  padding: 10px 12px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
}

.detail-cell span {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
}

.detail-cell strong {
  display: block;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-title);
}

.detail__block h4 {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-title);
  margin-bottom: 7px;
}

.detail__block p {
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-secondary);
  padding: 10px 12px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
}

.detail-orders {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-order {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  transition: transform 0.24s ease;
}

.detail-order:hover {
  transform: translateX(4px);
}

.detail-order__id {
  font-size: 11px;
  color: var(--brand-primary-dark);
  font-weight: 700;
  flex-shrink: 0;
}

.detail-order__goods {
  flex: 1;
  font-size: 12px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.detail__empty {
  font-size: 12px;
  color: var(--text-muted);
}

.detail__actions {
  display: flex;
  gap: 10px;
  padding-top: 4px;
}
</style>
