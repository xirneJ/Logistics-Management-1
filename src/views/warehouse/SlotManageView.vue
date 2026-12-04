<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel, type SlotInfo } from '@/types/coldchain'

const biz = useBizStore()

const activeZone = ref('A区')
const zones = ['A区', 'B区', 'C区']
const zoneSlots = computed(() => biz.slots.filter((s) => s.zone === activeZone.value))

const statusMeta: Record<string, { label: string; cls: string }> = {
  empty: { label: '空闲', cls: 's-empty' },
  occupied: { label: '占用', cls: 's-occupied' },
  'near-expiry': { label: '临期', cls: 's-near' },
  abnormal: { label: '异常', cls: 's-abnormal' }
}

const legend = computed(() => [
  { label: '空闲', count: biz.slots.filter((s) => s.status === 'empty').length, cls: 's-empty' },
  { label: '占用', count: biz.slots.filter((s) => s.status === 'occupied').length, cls: 's-occupied' },
  { label: '临期', count: biz.slots.filter((s) => s.status === 'near-expiry').length, cls: 's-near' },
  { label: '异常', count: biz.slots.filter((s) => s.status === 'abnormal').length, cls: 's-abnormal' }
])

const detailVisible = ref(false)
const detail = ref<SlotInfo | null>(null)
const openSlot = (s: SlotInfo) => {
  detail.value = s
  detailVisible.value = true
}

const detailStock = computed(() => biz.stocks.find((s) => s.batchId === detail.value?.batchId))
const detailBatch = computed(() => biz.batches.find((b) => b.id === detail.value?.batchId))
</script>

<template>
  <div class="page">
    <PageHero title="库位管理" desc="仓库平面布局可视化：库区、库位与库存状态（模拟数据）">
      <template #actions>
        <div class="legend">
          <span v-for="l in legend" :key="l.label" class="legend__item">
            <i :class="l.cls"></i>{{ l.label }} {{ l.count }}
          </span>
        </div>
      </template>
    </PageHero>

    <section class="panel block">
      <div class="zone-tabs">
        <button v-for="z in zones" :key="z" class="zone-tab" :class="{ 'is-active': z === activeZone }" @click="activeZone = z">
          {{ z }}（{{ biz.slots.filter((s) => s.zone === z).length }} 库位）
        </button>
      </div>

      <!-- 平面布局：4 排 × 6 列 -->
      <div class="slot-map">
        <div class="slot-map__rack">🧊 制冷机组 · 北墙</div>
        <div class="slot-grid">
          <button
            v-for="s in zoneSlots"
            :key="s.code"
            class="slot"
            :class="statusMeta[s.status].cls"
            @click="openSlot(s)"
          >
            <strong>{{ s.code }}</strong>
            <i>{{ statusMeta[s.status].label }}</i>
            <em v-if="s.goodsName">{{ s.goodsName }}</em>
          </button>
        </div>
        <div class="slot-map__rack">🚚 月台装卸区 · 南墙</div>
      </div>
    </section>

    <el-drawer v-model="detailVisible" :title="`库位详情 · ${detail?.code}`" size="420px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="库位编号">{{ detail.code }}</el-descriptions-item>
          <el-descriptions-item label="库区">{{ detail.zone }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusMeta[detail.status].label }}</el-descriptions-item>
          <el-descriptions-item v-if="detail.goodsName" label="商品">{{ detail.goodsName }}</el-descriptions-item>
          <el-descriptions-item v-if="detail.batchId" label="批次">{{ detail.batchId }}</el-descriptions-item>
          <el-descriptions-item v-if="detail.quantity" label="数量">{{ detail.quantity }}</el-descriptions-item>
          <el-descriptions-item v-if="detail.tempZone" label="温区">{{ tempZoneLabel[detail.tempZone] }}</el-descriptions-item>
        </el-descriptions>

        <template v-if="detailBatch">
          <h4 class="drawer-title">批次明细</h4>
          <el-table :data="[detailBatch]" size="small">
            <el-table-column prop="id" label="批次" width="100" />
            <el-table-column prop="inboundTime" label="入库时间" />
            <el-table-column prop="quantity" label="数量" width="80" />
          </el-table>
        </template>

        <template v-if="detailStock">
          <h4 class="drawer-title">库存明细</h4>
          <el-table :data="[detailStock]" size="small">
            <el-table-column prop="available" label="可用" width="80" />
            <el-table-column prop="locked" label="占用" width="80" />
            <el-table-column prop="unit" label="单位" width="60" />
            <el-table-column prop="expireDate" label="到期日" />
          </el-table>
        </template>

        <el-empty v-if="detail.status === 'empty'" description="该库位空闲，可安排上架" :image-size="80" />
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

.legend {
  display: flex;
  gap: 14px;
}

.legend__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
}

.legend__item i {
  width: 12px;
  height: 12px;
  border-radius: 4px;
}

.zone-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
}

.zone-tab {
  padding: 9px 18px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  color: var(--text-secondary);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.24s ease;
}

.zone-tab.is-active {
  background: var(--brand-primary-dark);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 8px 18px rgba(40, 127, 145, 0.3);
}

.slot-map__rack {
  text-align: center;
  padding: 8px;
  margin: 8px 0;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px dashed rgba(85, 165, 179, 0.5);
  font-size: 12.5px;
  color: var(--brand-primary-dark);
}

.slot-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 10px;
}

.slot {
  position: relative;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 10px 8px 8px;
  min-height: 74px;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: all 0.22s ease;
}

.slot:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}

.slot strong {
  font-size: 12.5px;
  color: var(--text-title);
}

.slot i {
  font-style: normal;
  font-size: 10.5px;
}

.slot em {
  font-style: normal;
  font-size: 10.5px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.s-empty { background: var(--bg-soft-2); }
.s-empty i { color: var(--text-muted); }

.s-occupied { background: #d8ecef; border-color: #8fc8d0; }
.s-occupied i { color: var(--brand-primary-dark); }

.s-near { background: #fdf3dd; border-color: #ffd98a; }
.s-near i { color: #b07c10; }

.s-abnormal { background: #fdeae6; border-color: #f5b3a7; }
.s-abnormal i { color: var(--accent-red); }

.legend .s-empty { background: var(--bg-soft-2); border: 1px solid var(--border-color); }
.legend .s-occupied { background: #d8ecef; border: 1px solid #8fc8d0; }
.legend .s-near { background: #fdf3dd; border: 1px solid #ffd98a; }
.legend .s-abnormal { background: #fdeae6; border: 1px solid #f5b3a7; }

.drawer-title {
  margin: 18px 0 12px;
  font-size: 14px;
  color: var(--text-title);
}
</style>
