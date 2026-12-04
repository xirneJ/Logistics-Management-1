<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { warehouseEnergySeries } from '@/data/coldchain'

const route = useRoute()
const biz = useBizStore()

const activeWh = ref<string>((route.query.wh as string) || biz.warehouses[0].id)
const warehouse = computed(() => biz.warehouses.find((w) => w.id === activeWh.value)!)

/* 库容利用率对比 */
const utilEl = ref<HTMLDivElement>()
useECharts(utilEl, () => ({
  grid: { left: 48, right: 16, top: 30, bottom: 50 },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: biz.warehouses.map((w) => w.name), axisLabel: { fontSize: 10, interval: 0, rotate: 18 } },
  yAxis: { type: 'value', name: '利用率%', max: 100 },
  series: [{
    type: 'bar',
    data: biz.warehouses.map((w) => w.util),
    barWidth: 26,
    itemStyle: {
      borderRadius: [6, 6, 0, 0],
      color: (p: { dataIndex: number }) => (biz.warehouses[p.dataIndex].id === activeWh.value ? '#287f91' : '#8fc8d0')
    }
  }]
}))

/* 选中仓库近 7 日能耗 */
const energyEl = ref<HTMLDivElement>()
useECharts(energyEl, () => {
  const series = warehouseEnergySeries.find((s) => s.warehouseId === activeWh.value)
  return {
    grid: { left: 52, right: 18, top: 30, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value', name: 'kWh' },
    series: [{
      type: 'line', smooth: true, data: series?.daily ?? [],
      lineStyle: { color: '#55a5b3' }, itemStyle: { color: '#55a5b3' },
      areaStyle: { color: 'rgba(143,200,208,0.25)' }
    }]
  }
})

/* 该仓库库存与批次 */
const whStocks = computed(() => biz.stocks.filter((s) => s.warehouseId === activeWh.value))
const whBatches = computed(() => biz.batches.filter((b) => b.warehouseId === activeWh.value && b.status !== '已出库'))
const nearExpiry = computed(() => whStocks.value.filter((s) => s.status === 'near-expiry' || s.status === 'low'))

const statusText: Record<string, string> = { normal: '正常', low: '低库存', 'near-expiry': '临期', abnormal: '异常' }
const statusTag: Record<string, string> = { normal: 'success', low: 'warning', 'near-expiry': 'warning', abnormal: 'danger' }
</script>

<template>
  <div class="page">
    <PageHero title="仓储运营分析" desc="五仓库容、能耗、作业与临期批次综合分析（模拟数据）" />

    <section class="panel block">
      <div class="wh-tabs">
        <button
          v-for="w in biz.warehouses"
          :key="w.id"
          class="wh-tab"
          :class="{ 'is-active': w.id === activeWh }"
          @click="activeWh = w.id"
        >
          {{ w.name }}
          <em>{{ w.util }}%</em>
        </button>
      </div>

      <div class="wh-meta">
        <div class="wh-meta__item"><i>城市</i><b>{{ warehouse.city }}</b></div>
        <div class="wh-meta__item"><i>地址</i><b>{{ warehouse.address }}</b></div>
        <div class="wh-meta__item"><i>库容(托盘)</i><b>{{ warehouse.capacityPallets.toLocaleString() }}</b></div>
        <div class="wh-meta__item"><i>已用(托盘)</i><b>{{ warehouse.usedPallets.toLocaleString() }}</b></div>
        <div class="wh-meta__item"><i>月台数</i><b>{{ warehouse.docks }}</b></div>
        <div class="wh-meta__item"><i>负责人</i><b>{{ warehouse.manager }} · {{ warehouse.phone }}</b></div>
      </div>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">五库库容利用率对比</h3>
        <div ref="utilEl" class="chart" />
      </div>
      <div class="panel block">
        <h3 class="block-title">{{ warehouse.name }} · 近 7 日能耗</h3>
        <div ref="energyEl" class="chart" />
      </div>
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">在库批次（{{ warehouse.name }}）</h3>
        <el-table :data="whBatches" size="small" max-height="300">
          <el-table-column prop="id" label="批次号" width="110" />
          <el-table-column prop="goodsName" label="商品" />
          <el-table-column prop="quantity" label="数量" width="90" />
          <el-table-column label="入库时间" width="150">
            <template #default="{ row }">{{ row.inboundTime }}</template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '在库' ? 'success' : 'warning'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="panel block">
        <h3 class="block-title">预警 / 临期库存</h3>
        <el-table :data="nearExpiry" size="small" max-height="300">
          <el-table-column prop="goodsName" label="商品" />
          <el-table-column prop="batchId" label="批次" width="110" />
          <el-table-column prop="slot" label="库位" width="90" />
          <el-table-column prop="available" label="可用" width="80" />
          <el-table-column prop="expireDate" label="到期日" width="105" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag size="small" :type="statusTag[row.status]">{{ statusText[row.status] }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-if="!nearExpiry.length" description="该仓库暂无预警库存" :image-size="70" />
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

.wh-tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.wh-tab {
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  color: var(--text-secondary);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.24s ease;
}

.wh-tab em {
  font-style: normal;
  margin-left: 6px;
  font-size: 11px;
  color: var(--text-muted);
}

.wh-tab.is-active {
  background: var(--brand-primary-dark);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 8px 18px rgba(40, 127, 145, 0.3);
}

.wh-tab.is-active em { color: rgba(255, 255, 255, 0.8); }

.wh-meta {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}

.wh-meta__item {
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
  padding: 10px 14px;
}

.wh-meta__item i {
  display: block;
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.wh-meta__item b {
  font-size: 13px;
  color: var(--text-title);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart { width: 100%; height: 260px; }
</style>
