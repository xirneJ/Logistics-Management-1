<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ORDER_STATUS_MAP, orders } from '@/mock'
import type { OrderRecord, OrderStatus } from '@/types'
import PanelCard from '@/components/common/PanelCard.vue'

const keyword = ref('')
const statusFilter = ref<OrderStatus | 'all'>('all')
const currentPage = ref(1)
const pageSize = ref(8)

const detailVisible = ref(false)
const activeOrder = ref<OrderRecord | null>(null)

const statusTabs = computed(() => [
  { value: 'all' as const, label: '全部订单', count: orders.length },
  ...(Object.keys(ORDER_STATUS_MAP) as OrderStatus[]).map((key) => ({
    value: key,
    label: ORDER_STATUS_MAP[key].label,
    count: orders.filter((item) => item.status === key).length
  }))
])

const filtered = computed(() =>
  orders.filter((item) => {
    const kw = keyword.value.trim().toLowerCase()
    const matchKeyword =
      !kw ||
      item.id.toLowerCase().includes(kw) ||
      item.customer.toLowerCase().includes(kw) ||
      item.goods.toLowerCase().includes(kw) ||
      item.courier.toLowerCase().includes(kw)
    const matchStatus = statusFilter.value === 'all' || item.status === statusFilter.value
    return matchKeyword && matchStatus
  })
)

const paged = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

const openDetail = (order: OrderRecord) => {
  activeOrder.value = order
  detailVisible.value = true
}

const exportOrders = () => {
  ElMessage({ message: `已导出 ${filtered.value.length} 条订单数据（演示环境）`, type: 'success', duration: 2000 })
}

const statistics = computed(() => [
  { label: '今日订单总量', value: orders.length * 223, unit: '单', color: '#55a5b3', icon: 'Tickets' },
  { label: '待发货', value: orders.filter((item) => item.status === 'pending').length, unit: '单', color: '#ffb020', icon: 'Clock' },
  { label: '运输中', value: orders.filter((item) => item.status === 'shipping').length, unit: '单', color: '#4a8cf7', icon: 'Van' },
  { label: '已送达', value: orders.filter((item) => item.status === 'delivered').length, unit: '单', color: '#2fb37a', icon: 'CircleCheck' },
  { label: '异常订单', value: orders.filter((item) => item.status === 'exception').length, unit: '单', color: '#f4553d', icon: 'WarningFilled' }
])

const statusText = (status: OrderStatus) => ORDER_STATUS_MAP[status].label
const statusType = (status: OrderStatus) => ORDER_STATUS_MAP[status].type
</script>

<template>
  <div class="page-wrap">
    <div class="page-head">
      <div>
        <h1 class="page-head__title">
          订单管理 <span>Order Center</span>
        </h1>
        <p class="page-head__desc">全量订单流转跟踪，支持多维度搜索、状态筛选与订单详情查看</p>
      </div>
      <el-button @click="exportOrders">
        <el-icon><Download /></el-icon>
        <span style="margin-left: 6px">导出订单</span>
      </el-button>
    </div>

    <!-- 统计 -->
    <div class="stat-row stagger">
      <div v-for="item in statistics" :key="item.label" class="stat-cell panel">
        <span class="stat-cell__icon" :style="{ background: item.color, boxShadow: `0 10px 20px ${item.color}44` }">
          <el-icon><component :is="item.icon" /></el-icon>
        </span>
        <div>
          <p>{{ item.label }}</p>
          <strong class="num-font">{{ item.value }}<small>{{ item.unit }}</small></strong>
        </div>
      </div>
    </div>

    <PanelCard title="订单列表" sub="支持关键词搜索与状态筛选" :hoverable="false">
      <template #extra>
        <div class="table-tools">
          <div class="tool-input">
            <el-icon><Search /></el-icon>
            <input v-model="keyword" placeholder="搜索订单号 / 客户 / 商品 / 配送员" @input="currentPage = 1" />
          </div>
          <el-select v-model="statusFilter" class="tool-select" @change="currentPage = 1">
            <el-option v-for="item in statusTabs" :key="item.value" :label="`${item.label} (${item.count})`" :value="item.value" />
          </el-select>
        </div>
      </template>

      <el-table :data="paged" style="width: 100%" row-key="id">
        <el-table-column prop="id" label="订单编号" min-width="170">
          <template #default="{ row }">
            <span class="cell-id num-font">{{ row.id }}</span>
          </template>
        </el-table-column>

        <el-table-column label="客户姓名" min-width="120">
          <template #default="{ row }">
            <div class="cell-customer">
              <span class="cell-avatar">{{ row.customer.slice(0, 1) }}</span>
              <div>
                <strong>{{ row.customer }}</strong>
                <em class="num-font">{{ row.phone }}</em>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="cell-goods">
              <strong>{{ row.goods }}</strong>
              <em>{{ row.goodsCount }} 件 · {{ row.weight }}</em>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="配送状态" min-width="110">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" effect="light" size="small" round>
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="配送员" min-width="110">
          <template #default="{ row }">
            <span :class="{ 'text-muted': row.courier === '待分配' }">{{ row.courier }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="updateTime" label="更新时间" min-width="160">
          <template #default="{ row }">
            <span class="num-font cell-time">{{ row.updateTime }}</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">
              <el-icon><View /></el-icon>
              <span style="margin-left: 4px">查看详情</span>
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="暂无符合条件的订单" />
        </template>
      </el-table>

      <div class="table-foot">
        <span class="table-foot__tips">
          共 <b class="num-font">{{ filtered.length }}</b> 条记录，当前第 {{ currentPage }} 页
        </span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[8, 12, 20]"
          :total="filtered.length"
          layout="sizes, prev, pager, next"
          background
        />
      </div>
    </PanelCard>

    <!-- 订单详情 -->
    <el-drawer v-model="detailVisible" size="480px" :title="`订单详情 · ${activeOrder?.id ?? ''}`">
      <div v-if="activeOrder" class="order-detail">
        <div class="od-status" :class="`is-${activeOrder.status}`">
          <el-icon class="od-status__icon">
            <Van v-if="activeOrder.status === 'shipping'" />
            <Clock v-else-if="activeOrder.status === 'pending'" />
            <CircleCheck v-else-if="activeOrder.status === 'delivered'" />
            <WarningFilled v-else />
          </el-icon>
          <div>
            <h3>{{ statusText(activeOrder.status) }}</h3>
            <p>预计送达：{{ activeOrder.eta }}</p>
          </div>
        </div>

        <div class="od-timeline">
          <div class="od-step" :class="{ 'is-done': true }">
            <span>下单</span>
            <em class="num-font">{{ activeOrder.createTime }}</em>
          </div>
          <div class="od-step" :class="{ 'is-done': activeOrder.status !== 'pending' }">
            <span>分拣出库</span>
            <em>成都智慧物流中心</em>
          </div>
          <div class="od-step" :class="{ 'is-done': ['shipping', 'delivered'].includes(activeOrder.status) }">
            <span>干线运输</span>
            <em>成渝高速干线</em>
          </div>
          <div class="od-step" :class="{ 'is-done': activeOrder.status === 'delivered' }">
            <span>派送签收</span>
            <em>{{ activeOrder.updateTime }}</em>
          </div>
        </div>

        <div class="od-block">
          <h4><el-icon><Box /></el-icon>商品信息</h4>
          <p>{{ activeOrder.goods }}</p>
          <div class="od-tags">
            <span>数量 {{ activeOrder.goodsCount }} 件</span>
            <span>重量 {{ activeOrder.weight }}</span>
            <span>金额 ¥{{ activeOrder.amount }}</span>
          </div>
        </div>

        <div class="od-block">
          <h4><el-icon><Position /></el-icon>收寄信息</h4>
          <ul>
            <li><span>寄件地址</span><strong>{{ activeOrder.from }}</strong></li>
            <li><span>收件地址</span><strong>{{ activeOrder.to }}</strong></li>
            <li><span>客户姓名</span><strong>{{ activeOrder.customer }} · {{ activeOrder.phone }}</strong></li>
            <li><span>配送员</span><strong>{{ activeOrder.courier }}（编号 {{ activeOrder.courierId }}）</strong></li>
          </ul>
        </div>

        <div class="od-block">
          <h4><el-icon><InfoFilled /></el-icon>订单备注</h4>
          <p>{{ activeOrder.remark }}</p>
        </div>

        <div class="od-ai">
          <el-icon><MagicStick /></el-icon>
          <p>
            AI 预测：该订单预计
            <b>{{ activeOrder.eta }}</b>
            送达，路径规划合理，无延误风险。
          </p>
        </div>

        <div class="od-actions">
          <el-button type="primary" @click="ElMessage.success('已通知配送员（演示环境）')">
            <el-icon><Bell /></el-icon>
            <span style="margin-left: 6px">催单通知</span>
          </el-button>
          <el-button @click="ElMessage.success('已复制订单信息')">
            <el-icon><DocumentCopy /></el-icon>
            <span style="margin-left: 6px">复制信息</span>
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.stat-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 18px;
}

@media (max-width: 1500px) {
  .stat-row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.stat-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
}

.stat-cell:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-glow);
}

.stat-cell__icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 20px;
}

.stat-cell p {
  font-size: 12px;
  color: var(--text-secondary);
}

.stat-cell strong {
  display: block;
  margin-top: 3px;
  font-size: 20px;
  font-weight: 800;
  color: var(--text-title);
}

.stat-cell small {
  margin-left: 3px;
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

.table-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tool-input {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color);
  transition: all 0.26s ease;
}

.tool-input:focus-within {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(40, 127, 145, 0.16);
}

.tool-input .el-icon {
  color: var(--brand-primary);
  font-size: 14px;
}

.tool-input input {
  width: 210px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 12.5px;
  color: var(--text-primary);
  font-family: inherit;
}

.tool-select {
  width: 170px;
}

.cell-id {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--brand-primary-dark);
}

.cell-customer {
  display: flex;
  align-items: center;
  gap: 9px;
}

.cell-avatar {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  background: var(--brand-gradient);
}

.cell-customer strong {
  display: block;
  font-size: 12.5px;
  color: var(--text-title);
}

.cell-customer em {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  font-style: normal;
  color: var(--text-muted);
}

.cell-goods strong {
  display: block;
  font-size: 12.5px;
  color: var(--text-primary);
  font-weight: 600;
}

.cell-goods em {
  display: block;
  margin-top: 3px;
  font-size: 11px;
  font-style: normal;
  color: var(--text-muted);
}

.cell-time {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.text-muted {
  color: var(--text-muted);
}

.table-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.table-foot__tips {
  font-size: 12px;
  color: var(--text-secondary);
}

.table-foot__tips b {
  color: var(--brand-primary);
  font-size: 14px;
}

/* 订单详情 */
.order-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.od-status {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px 16px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px solid var(--border-color);
}

.od-status__icon {
  width: 46px;
  height: 46px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  font-size: 22px;
  color: #fff;
  background: var(--brand-gradient);
  box-shadow: 0 12px 24px rgba(85, 165, 179, 0.3);
}

.od-status.is-delivered .od-status__icon {
  background: linear-gradient(135deg, #7fd8a8, #2fb37a);
  box-shadow: 0 12px 24px rgba(47, 179, 122, 0.3);
}

.od-status.is-exception .od-status__icon {
  background: linear-gradient(135deg, #ffa58f, #f4553d);
  box-shadow: 0 12px 24px rgba(244, 85, 61, 0.3);
}

.od-status.is-pending .od-status__icon {
  background: linear-gradient(135deg, #c4e3e6, #ffb020);
  box-shadow: 0 12px 24px rgba(255, 176, 32, 0.3);
}

.od-status h3 {
  font-size: 17px;
  color: var(--text-title);
}

.od-status p {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.od-timeline {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
}

.od-step {
  flex: 1;
  position: relative;
  text-align: center;
  padding-top: 16px;
}

.od-step::before {
  content: '';
  position: absolute;
  top: 5px;
  left: 50%;
  right: -50%;
  height: 2px;
  background: var(--border-color);
}

.od-step:last-child::before {
  display: none;
}

.od-step::after {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--bg-card-solid);
  border: 2px solid var(--border-color);
}

.od-step.is-done::before {
  background: var(--brand-primary);
}

.od-step.is-done::after {
  background: var(--brand-gradient);
  border-color: transparent;
  box-shadow: 0 0 10px rgba(85, 165, 179, 0.6);
}

.od-step span {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.od-step.is-done span {
  color: var(--brand-primary-dark);
}

.od-step em {
  display: block;
  margin-top: 3px;
  font-size: 10.5px;
  font-style: normal;
  color: var(--text-muted);
}

.od-block h4 {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-title);
  margin-bottom: 8px;
}

.od-block p {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-secondary);
  padding: 10px 12px;
  border-radius: var(--radius-xs);
  background: var(--bg-soft-2);
}

.od-tags {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.od-tags span {
  padding: 4px 11px;
  border-radius: 99px;
  font-size: 11.5px;
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
}

.od-block ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.od-block li {
  display: flex;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--border-color-light);
  font-size: 12px;
}

.od-block li:last-child {
  border-bottom: none;
}

.od-block li span {
  width: 62px;
  flex-shrink: 0;
  color: var(--text-muted);
}

.od-block li strong {
  flex: 1;
  color: var(--text-primary);
  font-weight: 600;
  line-height: 1.5;
}

.od-ai {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px dashed rgba(40, 127, 145, 0.5);
  color: var(--brand-primary-dark);
  font-size: 12px;
  line-height: 1.7;
}

.od-ai b {
  color: var(--brand-primary);
}

.od-actions {
  display: flex;
  gap: 10px;
}
</style>
