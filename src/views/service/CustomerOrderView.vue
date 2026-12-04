<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const biz = useBizStore()

const activeCustomer = ref(biz.customers[0].id)
const orders = computed(() => biz.orders.filter((o) => o.customerId === activeCustomer.value))
const tasks = computed(() => biz.tasks.filter((t) => orders.value.some((o) => o.id === t.orderId)))
const receipts = computed(() => biz.receipts.filter((r) => orders.value.some((o) => o.id === r.orderId)))

const statusTag: Record<string, string> = {
  '待审核': 'warning', '已审核': 'primary', '拣货中': 'primary', '待出库': 'warning',
  '运输中': 'primary', '已签收': 'success', '已取消': 'info'
}

const stats = computed(() => [
  { label: '订单总数', value: orders.value.length },
  { label: '运输中', value: orders.value.filter((o) => o.status === '运输中').length },
  { label: '已签收', value: orders.value.filter((o) => o.status === '已签收').length },
  { label: '累计货值(演示)', value: `¥${orders.value.reduce((a, o) => a + o.amount, 0).toLocaleString()}` }
])
</script>

<template>
  <div class="page">
    <PageHero title="客户订单" desc="按客户查询订单、运输进度与签收历史（模拟数据）">
      <template #actions>
        <el-select v-model="activeCustomer" filterable class="cust-select">
          <el-option v-for="c in biz.customers" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </template>
    </PageHero>

    <section class="stats">
      <div v-for="s in stats" :key="s.label" class="panel stat">
        <i>{{ s.label }}</i><b>{{ s.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">订单记录</h3>
      <el-table :data="orders" size="small">
        <el-table-column prop="id" label="订单号" width="110" />
        <el-table-column prop="goodsName" label="货物" width="120" show-overflow-tooltip />
        <el-table-column prop="weightKg" label="重量(kg)" width="90" />
        <el-table-column label="温区" width="95">
          <template #default="{ row }">{{ tempZoneLabel[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column prop="appointTime" label="预约送达" width="145" />
        <el-table-column prop="deliveryStatus" label="配送状态" width="90" />
        <el-table-column label="订单状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="货值(演示)" width="120">
          <template #default="{ row }">¥{{ row.amount.toLocaleString() }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="$router.push({ path: '/order-track', query: { code: row.id } })">追踪</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">运输进度</h3>
        <el-table :data="tasks" size="small">
          <el-table-column prop="id" label="任务号" width="105" />
          <el-table-column prop="to" label="目的地" min-width="140" show-overflow-tooltip />
          <el-table-column prop="eta" label="预计到达" width="145" />
          <el-table-column label="进度" width="110">
            <template #default="{ row }">
              <el-progress :percentage="row.progress" :stroke-width="8" />
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-if="!tasks.length" description="暂无运输任务" :image-size="70" />
      </div>

      <div class="panel block">
        <h3 class="block-title">签收历史</h3>
        <el-table :data="receipts" size="small">
          <el-table-column prop="orderId" label="订单" width="105" />
          <el-table-column prop="signTime" label="签收时间" width="145" />
          <el-table-column prop="signer" label="签收人" min-width="130" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="86" />
        </el-table>
        <el-empty v-if="!receipts.length" description="暂无签收记录" :image-size="70" />
      </div>
    </section>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 12px; }

.cust-select { width: 240px; }

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat { padding: 14px 18px; text-align: center; }

.stat i {
  display: block;
  font-style: normal;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.stat b {
  font-size: 18px;
  color: var(--brand-primary-dark);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
</style>
