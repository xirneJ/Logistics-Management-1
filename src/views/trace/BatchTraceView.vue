<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const route = useRoute()
const biz = useBizStore()

const batchId = ref<string>((route.query.batch as string) || '')
const batch = computed(() => biz.batches.find((b) => b.id === batchId.value) ?? null)

const batchOrders = computed(() => biz.orders.filter((o) => batch.value?.orderIds.includes(o.id)))
const batchTasks = computed(() => biz.tasks.filter((t) => batch.value?.orderIds.includes(t.orderId)))
const batchTemp = computed(() => biz.tempRecords.find((r) => r.targetId === batchId.value))
const batchExceptions = computed(() => biz.exceptions.filter((e) => e.batchId === batchId.value))
const batchReceipts = computed(() => biz.receipts.filter((r) => batch.value?.orderIds.includes(r.orderId)))
</script>

<template>
  <div class="page">
    <PageHero title="批次追溯" desc="批次全链路追溯：入库、运输、温控、异常与签收（模拟数据）">
      <template #actions>
        <el-select
          v-model="batchId"
          filterable
          placeholder="选择或搜索批次号"
          class="batch-select"
        >
          <el-option v-for="b in biz.batches" :key="b.id" :label="`${b.id} · ${b.goodsName}`" :value="b.id" />
        </el-select>
      </template>
    </PageHero>

    <el-empty v-if="!batchId" description="请选择要追溯的批次" />
    <el-empty v-else-if="!batch" description="未找到该批次，请确认批次号" />

    <template v-else>
      <!-- 货物基本信息 -->
      <section class="panel block">
        <h3 class="block-title">货物基本信息</h3>
        <el-descriptions :column="4" border size="small">
          <el-descriptions-item label="批次编号">{{ batch.id }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ batch.goodsName }}</el-descriptions-item>
          <el-descriptions-item label="入库时间">{{ batch.inboundTime }}</el-descriptions-item>
          <el-descriptions-item label="生产日期">{{ batch.produceDate }}</el-descriptions-item>
          <el-descriptions-item label="保质期">{{ batch.shelfLife }} 天</el-descriptions-item>
          <el-descriptions-item label="所在仓库">{{ biz.whName(batch.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ batch.quantity }}</el-descriptions-item>
          <el-descriptions-item label="温区">{{ tempZoneLabel[batch.tempZone] }}</el-descriptions-item>
        </el-descriptions>
      </section>

      <!-- 追溯链路 -->
      <section class="panel block">
        <h3 class="block-title">全链路追溯</h3>
        <div class="trace-flow">
          <div class="trace-node">
            <i>📦</i><b>入库</b><span>{{ batch.inboundTime }}</span>
          </div>
          <div class="trace-line"></div>
          <div class="trace-node" :class="{ 'is-dim': !batchOrders.length }">
            <i>🧾</i><b>关联订单</b><span>{{ batchOrders.map((o) => o.id).join(' / ') || '暂无' }}</span>
          </div>
          <div class="trace-line"></div>
          <div class="trace-node" :class="{ 'is-dim': !batchTasks.length }">
            <i>🚚</i><b>运输任务</b><span>{{ batchTasks.map((t) => t.id).join(' / ') || '暂无' }}</span>
          </div>
          <div class="trace-line"></div>
          <div class="trace-node" :class="{ 'is-dim': !batchReceipts.length }">
            <i>✍️</i><b>签收</b><span>{{ batchReceipts.length ? batchReceipts[0].signer : '待签收' }}</span>
          </div>
        </div>
      </section>

      <section class="two-col">
        <!-- 温控记录摘要 -->
        <div class="panel block">
          <h3 class="block-title">温控记录摘要</h3>
          <template v-if="batchTemp">
            <el-descriptions :column="2" border size="small">
              <el-descriptions-item label="目标温区">{{ tempZoneLabel[batchTemp.tempZone] }}（{{ batchTemp.min }}~{{ batchTemp.max }}℃）</el-descriptions-item>
              <el-descriptions-item label="异常时段">{{ batchTemp.abnormalCount }} 个</el-descriptions-item>
            </el-descriptions>
            <el-button class="mt10" type="primary" size="small" @click="$router.push({ path: '/temp-monitor', query: { id: batchTemp.id } })">
              查看温度曲线
            </el-button>
          </template>
          <el-empty v-else description="该批次暂无温控记录" :image-size="70" />
        </div>

        <!-- 异常处理记录 -->
        <div class="panel block">
          <h3 class="block-title">异常处理记录</h3>
          <el-table v-if="batchExceptions.length" :data="batchExceptions" size="small">
            <el-table-column prop="id" label="事件" width="90" />
            <el-table-column prop="type" label="类型" width="100" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag size="small" :type="row.status === '已关闭' ? 'success' : 'danger'">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="desc" label="描述" show-overflow-tooltip />
          </el-table>
          <el-empty v-else description="该批次无异常记录" :image-size="70" />
        </div>
      </section>

      <!-- 关联订单表 -->
      <section class="panel block">
        <h3 class="block-title">关联订单</h3>
        <el-table :data="batchOrders" size="small">
          <el-table-column prop="id" label="订单号" width="110" />
          <el-table-column prop="goodsName" label="货物" width="120" />
          <el-table-column label="客户" width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ biz.custName(row.customerId) }}</template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="86">
            <template #default="{ row }">
              <el-tag size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="deliveryStatus" label="配送状态" width="90" />
        </el-table>
        <el-empty v-if="!batchOrders.length" description="暂无关联订单" :image-size="70" />
      </section>
    </template>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 14px; }

.batch-select { width: 260px; }

.trace-flow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 20px;
}

.trace-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 120px;
}

.trace-node i {
  font-style: normal;
  font-size: 26px;
}

.trace-node b {
  font-size: 13.5px;
  color: var(--text-title);
}

.trace-node span {
  font-size: 11px;
  color: var(--text-muted);
  max-width: 180px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trace-node.is-dim { opacity: 0.45; }

.trace-line {
  flex: 1;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--brand-primary-light) 0 8px, transparent 8px 14px);
  margin: 0 8px 26px;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.mt10 { margin-top: 12px; }
</style>
