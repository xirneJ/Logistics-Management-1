<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { Customer } from '@/types/coldchain'

const biz = useBizStore()

const filters = reactive({ keyword: '', cooperation: '' })
const filtered = computed(() =>
  biz.customers.filter((c) => {
    if (filters.keyword && !c.name.includes(filters.keyword) && !c.contact.includes(filters.keyword)) return false
    if (filters.cooperation && c.cooperation !== filters.cooperation) return false
    return true
  })
)

const coopTag: Record<string, string> = { '合作中': 'success', '暂停': 'danger', '洽谈中': 'warning' }

const detailVisible = ref(false)
const detail = ref<Customer | null>(null)
const openDetail = (row: Customer) => { detail.value = row; detailVisible.value = true }

const detailOrders = computed(() => biz.orders.filter((o) => o.customerId === detail.value?.id))
const detailPickups = computed(() => biz.pickups.filter((p) => p.customerId === detail.value?.id))
const detailRatings = computed(() => biz.ratings.filter((r) => r.customerId === detail.value?.id))
</script>

<template>
  <div class="page">
    <PageHero title="客户档案" desc="冷链客户档案与合作状态管理（联系人均为虚拟信息）" />

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="客户名称 / 联系人" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.cooperation" placeholder="合作状态" clearable class="f">
          <el-option v-for="s in ['合作中','暂停','洽谈中']" :key="s" :label="s" :value="s" />
        </el-select>
      </div>

      <el-table :data="filtered" size="small">
        <el-table-column prop="id" label="客户编号" width="90" />
        <el-table-column prop="name" label="客户名称" width="160" />
        <el-table-column prop="contact" label="联系人" width="90" />
        <el-table-column prop="phone" label="联系电话" width="130">
          <template #default="{ row }">
            <span class="phone">{{ row.phone }}（虚拟）</span>
          </template>
        </el-table-column>
        <el-table-column prop="serviceType" label="服务类型" min-width="150" show-overflow-tooltip />
        <el-table-column label="等级" width="70">
          <template #default="{ row }">
            <el-tag size="small" :type="row.level === 'A' ? 'success' : row.level === 'B' ? 'primary' : 'info'">{{ row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="地址" min-width="130" show-overflow-tooltip />
        <el-table-column prop="orderCount" label="累计订单" width="90" />
        <el-table-column label="合作状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="coopTag[row.cooperation]">{{ row.cooperation }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-drawer v-model="detailVisible" :title="`客户详情 · ${detail?.name}`" size="460px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="客户编号">{{ detail.id }}</el-descriptions-item>
          <el-descriptions-item label="联系人 / 电话">{{ detail.contact }} · {{ detail.phone }}（虚拟号码）</el-descriptions-item>
          <el-descriptions-item label="服务类型">{{ detail.serviceType }}</el-descriptions-item>
          <el-descriptions-item label="地址">{{ detail.address }}</el-descriptions-item>
          <el-descriptions-item label="合作状态">{{ detail.cooperation }}</el-descriptions-item>
          <el-descriptions-item label="累计订单">{{ detail.orderCount }} 单</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">近期订单</h4>
        <el-table :data="detailOrders" size="small" max-height="200">
          <el-table-column prop="id" label="订单号" width="105" />
          <el-table-column prop="goodsName" label="货物" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="80" />
        </el-table>

        <h4 class="drawer-title">提货预约</h4>
        <el-table :data="detailPickups" size="small" max-height="160">
          <el-table-column prop="id" label="预约号" width="85" />
          <el-table-column prop="time" label="时间" width="150" />
          <el-table-column prop="status" label="状态" width="80" />
        </el-table>

        <h4 class="drawer-title">服务评价</h4>
        <el-table :data="detailRatings" size="small" max-height="160">
          <el-table-column prop="orderId" label="订单" width="105" />
          <el-table-column prop="score" label="评分" width="60" />
          <el-table-column prop="content" label="内容" show-overflow-tooltip />
        </el-table>
      </template>
    </el-drawer>
  </div>
</template>

<style scoped>
.page {
  height: 100%;
  overflow-y: auto;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.block { padding: 18px 20px; }

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 170px; }
.f--kw { width: 220px; }

.phone { font-size: 12px; color: var(--text-secondary); }

.drawer-title {
  margin: 18px 0 12px;
  font-size: 14px;
  color: var(--text-title);
}
</style>
