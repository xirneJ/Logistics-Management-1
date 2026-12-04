<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'

const biz = useBizStore()

const filters = reactive({ warehouse: 'ALL', type: 'ALL', status: 'ALL' })
const filtered = computed(() =>
  biz.energyDevices.filter((d) => {
    if (filters.warehouse !== 'ALL' && d.warehouseId !== filters.warehouse) return false
    if (filters.type !== 'ALL' && d.type !== filters.type) return false
    if (filters.status !== 'ALL' && d.status !== filters.status) return false
    return true
  })
)

const statusTag: Record<string, string> = { '运行中': 'success', '待机': 'info', '异常': 'danger' }

const detailVisible = ref(false)
const detail = ref<(typeof biz.energyDevices)[number] | null>(null)
const openDetail = (row: typeof biz.energyDevices[number]) => { detail.value = row; detailVisible.value = true }

/* 设备能耗趋势（模拟） */
const trendEl = ref<HTMLDivElement>()
useECharts(trendEl, () => {
  const d = detail.value
  const base = d?.powerKw ?? 100
  return {
    grid: { left: 50, right: 18, top: 30, bottom: 26 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['前6天', '前5天', '前4天', '前3天', '前2天', '昨天', '今天'] },
    yAxis: { type: 'value', name: 'kWh' },
    series: [{
      type: 'bar',
      data: Array.from({ length: 7 }, (_, i) => Math.round(base * (18 + Math.abs(Math.sin(i * 3 + base)) * 8))),
      barWidth: 22,
      itemStyle: { borderRadius: [5, 5, 0, 0], color: (p: { dataIndex: number }) => (p.dataIndex === 6 && d?.status === '异常' ? '#f4553d' : '#55a5b3') }
    }]
  }
})

const onToggleStatus = (row: typeof biz.energyDevices[number]) => {
  biz.toggleDeviceStatus(row.id)
  const next = biz.energyDevices.find((d) => d.id === row.id)?.status
  ElMessage.success(`设备 ${row.id} 已模拟切换为「${next}」状态`)
  if (next === '异常') {
    ElMessage.warning('设备标记为异常后，可在异常事件中心生成能源异常事件并关联节能建议')
  }
}
</script>

<template>
  <div class="page">
    <PageHero title="制冷设备" desc="制冷机组、冷凝机组与冷风机运行监控（模拟数据）" />

    <section class="panel block">
      <div class="filters">
        <el-select v-model="filters.warehouse" placeholder="仓库" clearable class="f">
          <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
        </el-select>
        <el-select v-model="filters.type" placeholder="设备类型" clearable class="f">
          <el-option v-for="t in ['制冷机组','冷凝机组','冷风机','储能机组']" :key="t" :label="t" :value="t" />
        </el-select>
        <el-select v-model="filters.status" placeholder="运行状态" clearable class="f">
          <el-option v-for="s in ['运行中','待机','异常']" :key="s" :label="s" :value="s" />
        </el-select>
      </div>

      <el-table :data="filtered" size="small">
        <el-table-column prop="id" label="设备编号" width="90" fixed />
        <el-table-column prop="name" label="设备名称" min-width="160" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column label="所属仓库" width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="powerKw" label="模拟功率(kW)" width="110" />
        <el-table-column prop="runHours" label="累计运行(h)" width="110" />
        <el-table-column prop="todayKwh" label="今日能耗(kWh)" width="115" />
        <el-table-column prop="cop" label="COP" width="70" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button link type="warning" size="small" @click="onToggleStatus(row)">模拟状态切换</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-drawer v-model="detailVisible" :title="`设备详情 · ${detail?.name}`" size="480px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="设备编号">{{ detail.id }}</el-descriptions-item>
          <el-descriptions-item label="类型 / 仓库">{{ detail.type }} · {{ biz.whName(detail.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="模拟功率">{{ detail.powerKw }} kW</el-descriptions-item>
          <el-descriptions-item label="累计运行">{{ detail.runHours.toLocaleString() }} 小时</el-descriptions-item>
          <el-descriptions-item label="今日能耗">{{ detail.todayKwh.toLocaleString() }} kWh</el-descriptions-item>
          <el-descriptions-item label="能效系数 COP">{{ detail.cop }}（{{ detail.cop < 2.6 ? '低于建议值，建议检修' : '正常' }}）</el-descriptions-item>
          <el-descriptions-item label="运行状态">{{ detail.status }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">近 7 日能耗趋势（模拟）</h4>
        <div ref="trendEl" class="chart" />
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

.f { width: 160px; }

.drawer-title {
  margin: 18px 0 12px;
  font-size: 14px;
  color: var(--text-title);
}

.chart { width: 100%; height: 220px; }
</style>
