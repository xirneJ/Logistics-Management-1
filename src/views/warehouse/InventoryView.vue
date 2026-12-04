<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel, type StockRecord } from '@/types/coldchain'

const router = useRouter()
const biz = useBizStore()

const filters = reactive({ keyword: '', warehouse: '', tempZone: '', status: '' })

const filtered = computed(() =>
  biz.stocks.filter((s) => {
    if (filters.keyword && !s.goodsName.includes(filters.keyword) && !s.batchId.toLowerCase().includes(filters.keyword.toLowerCase()) && !s.id.toLowerCase().includes(filters.keyword.toLowerCase())) return false
    if (filters.warehouse && s.warehouseId !== filters.warehouse) return false
    if (filters.tempZone && s.tempZone !== filters.tempZone) return false
    if (filters.status && s.status !== filters.status) return false
    return true
  })
)

const page = reactive({ current: 1, size: 8 })
const paged = computed(() => filtered.value.slice((page.current - 1) * page.size, page.current * page.size))

const statusText: Record<string, string> = { normal: '正常', low: '低库存', 'near-expiry': '临期', abnormal: '异常' }
const statusTag: Record<string, string> = { normal: 'success', low: 'warning', 'near-expiry': 'warning', abnormal: 'danger' }

/* 详情抽屉 */
const detailVisible = ref(false)
const detail = ref<StockRecord | null>(null)
const detailLogs = computed(() => biz.stockLogs.filter((l) => l.stockId === detail.value?.id))
const detailBatches = computed(() => biz.batches.filter((b) => b.id === detail.value?.batchId))
const openDetail = (row: StockRecord) => { detail.value = row; detailVisible.value = true }

/* 库存变更弹窗 */
const adjustVisible = ref(false)
const adjustForm = reactive({ stockId: '', delta: 0, reason: '' })
const openAdjust = (row: StockRecord, presetDelta = 0) => {
  adjustForm.stockId = row.id
  adjustForm.delta = presetDelta
  adjustForm.reason = ''
  adjustVisible.value = true
}
const submitAdjust = () => {
  if (!adjustForm.reason.trim()) return ElMessage.warning('请填写调整原因')
  biz.adjustStock(adjustForm.stockId, adjustForm.delta, adjustForm.reason)
  ElMessage.success(`库存已调整 ${adjustForm.delta > 0 ? '+' : ''}${adjustForm.delta}`)
  adjustVisible.value = false
}

const onRestock = (row: StockRecord) => {
  const added = biz.restock(row.id)
  ElMessage.success(`已生成补货计划并模拟到货 +${added}`)
}

/* 汇总 */
const summary = computed(() => [
  { label: '库存记录', value: biz.stocks.length, cls: '' },
  { label: '可用库存总量', value: biz.stocks.reduce((a, s) => a + s.available, 0), cls: '' },
  { label: '低库存', value: biz.stocks.filter((s) => s.status === 'low').length, cls: 'is-warn' },
  { label: '临期库存', value: biz.stocks.filter((s) => s.status === 'near-expiry').length, cls: 'is-warn' },
  { label: '异常库存', value: biz.stocks.filter((s) => s.status === 'abnormal').length, cls: 'is-danger' }
])
</script>

<template>
  <div class="page">
    <PageHero title="库存中心" desc="多温区库存查询、变更记录与库存预警（模拟数据）">
      <template #actions>
        <el-button :icon="'Warning'" @click="router.push('/stock-alert')">库存预警分析</el-button>
      </template>
    </PageHero>

    <section class="summary">
      <div v-for="s in summary" :key="s.label" class="panel sum-card" :class="s.cls">
        <i>{{ s.label }}</i>
        <b>{{ s.value.toLocaleString() }}</b>
      </div>
    </section>

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="商品 / 批次号" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.warehouse" placeholder="仓库" clearable class="f">
          <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
        </el-select>
        <el-select v-model="filters.tempZone" placeholder="温区" clearable class="f">
          <el-option v-for="(label, key) in tempZoneLabel" :key="key" :label="label" :value="key" />
        </el-select>
        <el-select v-model="filters.status" placeholder="库存状态" clearable class="f">
          <el-option v-for="s in Object.keys(statusText)" :key="s" :label="statusText[s]" :value="s" />
        </el-select>
      </div>

      <el-table :data="paged" size="small">
        <el-table-column prop="goodsName" label="商品名称" width="130" show-overflow-tooltip />
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="batchId" label="批次编号" width="105" />
        <el-table-column label="仓库 / 库区" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }} · {{ row.zone }}</template>
        </el-table-column>
        <el-table-column prop="slot" label="库位" width="85" />
        <el-table-column prop="available" label="可用库存" width="90" />
        <el-table-column prop="locked" label="占用库存" width="90" />
        <el-table-column prop="unit" label="单位" width="60" />
        <el-table-column label="温区" width="95">
          <template #default="{ row }">{{ tempZoneLabel[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column prop="expireDate" label="保质期至" width="105" />
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ statusText[row.status] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" size="small" @click="openAdjust(row)">库存变更</el-button>
            <el-button v-if="row.status === 'low' || row.status === 'abnormal'" link type="warning" size="small" @click="onRestock(row)">补货</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page.current"
        v-model:page-size="page.size"
        :total="filtered.length"
        layout="total, prev, pager, next"
        class="pager"
      />
    </section>

    <!-- 库存变更 -->
    <el-dialog v-model="adjustVisible" title="库存变更登记" width="460px">
      <el-form label-width="90px">
        <el-form-item label="库存记录">{{ adjustForm.stockId }}</el-form-item>
        <el-form-item label="调整数量">
          <el-input-number v-model="adjustForm.delta" :step="50" style="width: 100%" />
          <div class="adjust-tip">正数为入库 / 盘盈，负数为出库 / 盘亏</div>
        </el-form-item>
        <el-form-item label="调整原因">
          <el-select v-model="adjustForm.reason" placeholder="选择或输入原因" allow-create filterable style="width: 100%">
            <el-option v-for="r in ['拣货出库', '盘点盘盈', '盘点盘亏', '报损销毁', '退货入库', '调拨入库']" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjust">确认变更</el-button>
      </template>
    </el-dialog>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailVisible" :title="`库存详情 · ${detail?.goodsName}`" size="460px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="商品">{{ detail.goodsName }}（{{ detail.id }}）</el-descriptions-item>
          <el-descriptions-item label="批次">{{ detail.batchId }}</el-descriptions-item>
          <el-descriptions-item label="仓库">{{ biz.whName(detail.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="库区 / 库位">{{ detail.zone }} · {{ detail.slot }}</el-descriptions-item>
          <el-descriptions-item label="可用 / 占用">{{ detail.available }} / {{ detail.locked }} {{ detail.unit }}</el-descriptions-item>
          <el-descriptions-item label="温区">{{ tempZoneLabel[detail.tempZone] }}</el-descriptions-item>
          <el-descriptions-item label="保质期至">{{ detail.expireDate }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">关联批次</h4>
        <el-table :data="detailBatches" size="small">
          <el-table-column prop="id" label="批次号" width="100" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column prop="status" label="状态" />
        </el-table>

        <h4 class="drawer-title">变更记录</h4>
        <el-timeline>
          <el-timeline-item v-for="log in detailLogs" :key="log.id" :type="log.delta >= 0 ? 'primary' : 'warning'">
            <strong>{{ log.reason }}</strong>
            <p class="tl-desc">{{ (log.delta > 0 ? '+' : '') + log.delta }} {{ detail.unit }} · {{ log.operator }} · {{ log.time }}</p>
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

.summary {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
}

.sum-card { padding: 14px 18px; }

.sum-card i {
  display: block;
  font-style: normal;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 5px;
}

.sum-card b {
  font-size: 22px;
  color: var(--brand-primary-dark);
}

.sum-card.is-warn b { color: var(--accent-amber); }
.sum-card.is-danger b { color: var(--accent-red); }

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 150px; }
.f--kw { width: 200px; }

.pager { margin-top: 14px; justify-content: flex-end; }

.adjust-tip {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
}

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
</style>
