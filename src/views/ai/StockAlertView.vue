<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const router = useRouter()
const biz = useBizStore()

const lowStocks = computed(() => biz.stocks.filter((s) => s.status === 'low'))
const abnormalStocks = computed(() => biz.stocks.filter((s) => s.status === 'abnormal'))
const nearExpiry = computed(() => biz.stocks.filter((s) => s.status === 'near-expiry'))

const adviceText = (s: (typeof biz.stocks)[number]) => {
  if (s.status === 'low') return `可用库存 ${s.available} ${s.unit}，低于安全水位。建议生成补货计划，按日均消耗预备 3 天用量。`
  if (s.status === 'abnormal') return `库存异常（可用为 0 或账实不符）。建议核查近 7 天出入库流水与盘点记录，确认差异原因。`
  return `保质期至 ${s.expireDate}，已进入临期窗口。建议优先出库促销或调拨至高流转仓。`
}

const onRestock = (stockId: string) => {
  const added = biz.restock(stockId)
  ElMessage.success(`已生成补货计划并模拟到货 +${added}`)
}

const goInventory = () => router.push('/inventory-center')
const goBatch = (batchId: string) => router.push({ path: '/batch-trace', query: { batch: batchId } })
</script>

<template>
  <div class="page">
    <PageHero title="库存预警分析" desc="低库存、临期与库存异常分析及补货建议（模拟数据）">
      <template #actions>
        <el-button :icon="'Box'" @click="goInventory">前往库存中心</el-button>
      </template>
    </PageHero>

    <section class="stats">
      <div class="panel stat is-warn"><i>低库存</i><b>{{ lowStocks.length }}</b></div>
      <div class="panel stat is-danger"><i>库存异常</i><b>{{ abnormalStocks.length }}</b></div>
      <div class="panel stat is-warn"><i>临期库存</i><b>{{ nearExpiry.length }}</b></div>
      <div class="panel stat"><i>健康库存占比</i><b>{{ Math.round((biz.stocks.filter((s) => s.status === 'normal').length / biz.stocks.length) * 100) }}%</b></div>
    </section>

    <section class="panel block">
      <h3 class="block-title">预警明细与建议</h3>
      <el-table :data="[...lowStocks, ...abnormalStocks, ...nearExpiry]" size="small">
        <el-table-column prop="goodsName" label="商品" width="130" />
        <el-table-column prop="batchId" label="批次" width="105" />
        <el-table-column label="仓库" width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="available" label="可用" width="80" />
        <el-table-column label="温区" width="95">
          <template #default="{ row }">{{ tempZoneLabel[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column prop="expireDate" label="到期日" width="105" />
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'abnormal' ? 'danger' : 'warning'">
              {{ row.status === 'low' ? '低库存' : row.status === 'abnormal' ? '异常' : '临期' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="AI 建议" min-width="240">
          <template #default="{ row }">
            <span class="advice">{{ adviceText(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'low' || row.status === 'abnormal'" link type="success" size="small" @click="onRestock(row.id)">补货</el-button>
            <el-button link type="primary" size="small" @click="goBatch(row.batchId)">批次核查</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!lowStocks.length && !abnormalStocks.length && !nearExpiry.length" description="当前库存全部健康" />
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
  font-size: 22px;
  color: var(--brand-primary-dark);
}

.stat.is-warn b { color: var(--accent-amber); }
.stat.is-danger b { color: var(--accent-red); }

.advice {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
