<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel, type Batch } from '@/types/coldchain'

const router = useRouter()
const biz = useBizStore()

const filters = reactive({ keyword: '', warehouse: '', tempZone: '', status: '' })

const filtered = computed(() =>
  biz.batches.filter((b) => {
    if (filters.keyword && !b.id.toLowerCase().includes(filters.keyword.toLowerCase()) && !b.goodsName.includes(filters.keyword)) return false
    if (filters.warehouse && b.warehouseId !== filters.warehouse) return false
    if (filters.tempZone && b.tempZone !== filters.tempZone) return false
    if (filters.status && b.status !== filters.status) return false
    return true
  })
)

const detailVisible = ref(false)
const detail = ref<Batch | null>(null)

const flowNodes = computed(() => {
  if (!detail.value) return []
  const b = detail.value
  const nodes = [
    { title: '生产完成', desc: `生产日期 ${b.produceDate}，保质期 ${b.shelfLife} 天`, time: b.produceDate },
    { title: '冷链到货登记', desc: `预约入库 ${biz.whName(b.warehouseId)}`, time: b.inboundTime },
    { title: '入库上架', desc: `温区 ${tempZoneLabel[b.tempZone]} · 数量 ${b.quantity}`, time: b.inboundTime },
    ...(b.orderIds.length
      ? b.orderIds.flatMap((oid) => {
          const o = biz.orders.find((x) => x.id === oid)
          const t = biz.tasks.find((x) => x.orderId === oid)
          const r = biz.receipts.find((x) => x.orderId === oid)
          return [
            { title: `出库履约 ${oid}`, desc: `${o?.goodsName ?? ''} · ${o?.status ?? ''}`, time: o?.appointTime ?? '—' },
            ...(t ? [{ title: `运输任务 ${t.id}`, desc: `${t.from} → ${t.to} · ${t.status}`, time: t.createTime }] : []),
            ...(r?.signTime ? [{ title: '签收完成', desc: `签收人 ${r.signer}`, time: r.signTime }] : [])
          ]
        })
      : [{ title: '等待出库指令', desc: '暂无关联订单', time: '—' }])
  ]
  return nodes
})

const openDetail = (row: Batch) => { detail.value = row; detailVisible.value = true }
const goTrace = (row: Batch) => router.push({ path: '/batch-trace', query: { batch: row.id } })
</script>

<template>
  <div class="page">
    <PageHero title="批次管理" desc="食品批次全流程记录：入库、温区、关联订单与流转（模拟数据）" />

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="批次号 / 商品" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.warehouse" placeholder="仓库" clearable class="f">
          <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
        </el-select>
        <el-select v-model="filters.tempZone" placeholder="温区" clearable class="f">
          <el-option v-for="(label, key) in tempZoneLabel" :key="key" :label="label" :value="key" />
        </el-select>
        <el-select v-model="filters.status" placeholder="批次状态" clearable class="f">
          <el-option v-for="s in ['在库','部分出库','已出库']" :key="s" :label="s" :value="s" />
        </el-select>
      </div>

      <el-table :data="filtered" size="small">
        <el-table-column prop="id" label="批次编号" width="110" />
        <el-table-column prop="goodsName" label="商品名称" width="130" show-overflow-tooltip />
        <el-table-column prop="inboundTime" label="入库时间" width="150" />
        <el-table-column prop="produceDate" label="生产日期" width="105" />
        <el-table-column prop="shelfLife" label="保质期(天)" width="95" />
        <el-table-column label="仓库" width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column label="温区" width="95">
          <template #default="{ row }">{{ tempZoneLabel[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column label="关联订单" width="150">
          <template #default="{ row }">
            <el-tag v-for="o in row.orderIds" :key="o" size="small" class="mr4">{{ o }}</el-tag>
            <span v-if="!row.orderIds.length">—</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '在库' ? 'success' : row.status === '部分出库' ? 'warning' : 'info'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">流转记录</el-button>
            <el-button link type="primary" size="small" @click="goTrace(row)">冷链追溯</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-drawer v-model="detailVisible" :title="`批次流转 · ${detail?.id}`" size="460px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="商品">{{ detail.goodsName }}</el-descriptions-item>
          <el-descriptions-item label="温区">{{ tempZoneLabel[detail.tempZone] }}</el-descriptions-item>
          <el-descriptions-item label="仓库">{{ biz.whName(detail.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ detail.quantity }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">流转时间轴</h4>
        <el-timeline>
          <el-timeline-item v-for="(n, i) in flowNodes" :key="i" type="primary">
            <strong>{{ n.title }}</strong>
            <p class="tl-desc">{{ n.desc }}</p>
            <p class="tl-desc">{{ n.time }}</p>
          </el-timeline-item>
        </el-timeline>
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
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 150px; }
.f--kw { width: 200px; }

.drawer-title {
  margin: 18px 0 12px;
  font-size: 14px;
  color: var(--text-title);
}

.tl-desc {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.mr4 { margin-right: 4px; }
</style>
