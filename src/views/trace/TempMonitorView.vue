<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import { useECharts } from '@/composables/useECharts'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const route = useRoute()
const biz = useBizStore()

const activeId = ref<string>((route.query.id as string) || biz.tempRecords[0].id)
const record = computed(() => biz.tempRecords.find((r) => r.id === activeId.value)!)

const targetTypeText: Record<string, string> = { order: '订单', batch: '批次', vehicle: '车辆' }

const targetName = computed(() => {
  const r = record.value
  if (r.targetType === 'vehicle') return biz.vehicleOf(r.targetId)?.plate ?? r.targetId
  return r.targetId
})

/* 温度曲线 */
const chartEl = ref<HTMLDivElement>()
useECharts(chartEl, () => {
  const r = record.value
  const abPoints = r.points.filter((p) => p.abnormal)
  return {
    grid: { left: 48, right: 20, top: 40, bottom: 30 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['实测温度', '温区上限', '温区下限'], top: 2, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: r.points.map((p) => p.time), axisLabel: { fontSize: 10, interval: 3 } },
    yAxis: { type: 'value', name: '℃' },
    series: [
      {
        name: '实测温度', type: 'line', smooth: true, data: r.points.map((p) => p.temp),
        lineStyle: { color: '#55a5b3', width: 2 }, itemStyle: { color: '#55a5b3' },
        areaStyle: { color: 'rgba(143,200,208,0.18)' },
        markPoint: {
          data: abPoints.map((p) => ({ name: p.time, coord: [p.time, p.temp], value: '超限', itemStyle: { color: '#f4553d' } }))
        }
      },
      { name: '温区上限', type: 'line', data: r.points.map(() => r.max), lineStyle: { color: '#f4553d', type: 'dashed', width: 1 }, symbol: 'none' },
      { name: '温区下限', type: 'line', data: r.points.map(() => r.min), lineStyle: { color: '#287f91', type: 'dashed', width: 1 }, symbol: 'none' }
    ]
  }
})

/* 异常明细 */
const abnormalList = computed(() => record.value.points.filter((p) => p.abnormal))
const linkedException = computed(() => biz.exceptions.find((e) => e.type === '温控超限' && (e.orderId === record.value.targetId || e.batchId === record.value.targetId || e.vehicleId === record.value.targetId)))

const stats = computed(() => {
  const temps = record.value.points.map((p) => p.temp)
  return [
    { label: '目标温区', value: `${record.value.min}~${record.value.max}℃` },
    { label: '最高温度', value: `${Math.max(...temps)}℃` },
    { label: '最低温度', value: `${Math.min(...temps)}℃` },
    { label: '异常点位', value: `${abnormalList.value.length} 个` }
  ]
})

/* 演示：模拟触发温控告警（流程 B 入口） */
const onSimulateAlarm = () => {
  const e = biz.simulateTempAlarm()
  if (e) ElMessage.success(`已生成温控异常事件 ${e.id}，请前往异常事件中心处理`)
  else ElMessage.warning('当前无配送中任务，无法模拟运输温控告警')
}
</script>

<template>
  <div class="page">
    <PageHero title="温控监测" desc="冷链全程温度曲线、异常区间与告警联动（模拟数据，无真实传感器接入）">
      <template #actions>
        <el-button type="warning" :icon="'Warning'" @click="onSimulateAlarm">模拟温度超限</el-button>
      </template>
    </PageHero>

    <section class="panel block">
      <div class="record-tabs">
        <button
          v-for="r in biz.tempRecords"
          :key="r.id"
          class="record-tab"
          :class="{ 'is-active': r.id === activeId, 'has-alarm': r.abnormalCount > 0 }"
          @click="activeId = r.id"
        >
          <b>{{ targetTypeText[r.targetType] }} · {{ r.targetId }}</b>
          <i>{{ tempZoneLabel[r.tempZone] }}<em v-if="r.abnormalCount"> · 异常 {{ r.abnormalCount }}</em></i>
        </button>
      </div>

      <div class="stats-row">
        <div v-for="s in stats" :key="s.label" class="stat">
          <i>{{ s.label }}</i><b>{{ s.value }}</b>
        </div>
        <div class="stat stat--target">
          <i>监测对象</i><b>{{ targetName }}</b>
        </div>
      </div>

      <div ref="chartEl" class="chart" />
    </section>

    <section class="two-col">
      <div class="panel block">
        <h3 class="block-title">异常区间明细</h3>
        <el-table :data="abnormalList" size="small">
          <el-table-column prop="time" label="发生时间" width="100" />
          <el-table-column prop="temp" label="实测温度(℃)" width="110" />
          <el-table-column label="超出幅度" width="100">
            <template #default="{ row }">{{ (row.temp - record.max).toFixed(1) }}℃</template>
          </el-table-column>
          <el-table-column label="持续时长">
            <template #default>约 30 分钟（模拟）</template>
          </el-table-column>
        </el-table>
        <el-empty v-if="!abnormalList.length" description="该记录无异常点位" :image-size="70" />
      </div>

      <div class="panel block">
        <h3 class="block-title">异常处理建议</h3>
        <template v-if="abnormalList.length">
          <el-alert
            v-for="p in abnormalList.slice(0, 2)"
            :key="p.time"
            type="error"
            :title="`${p.time} 实测 ${p.temp}℃，超出 ${tempZoneLabel[record.tempZone]} 上限`"
            :description="record.targetType === 'vehicle' ? '建议：就近检查制冷机组，抽检货物中心温度，必要时转运备用冷柜车' : '建议：核查除霜周期与库门开关记录，30 分钟未恢复需转移货物'"
            show-icon
            :closable="false"
            class="advice"
          />
          <div v-if="linkedException" class="linked">
            <span>已关联异常事件：</span>
            <el-tag size="small" type="danger">{{ linkedException.id }}</el-tag>
            <el-tag size="small">{{ linkedException.status }}</el-tag>
          </div>
          <el-button type="primary" size="small" class="mt10" @click="$router.push('/exception-temp')">
            前往异常事件中心处理
          </el-button>
        </template>
        <el-empty v-else description="温度全程达标，无需处置" :image-size="70" />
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

.record-tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.record-tab {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  padding: 10px 14px;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  transition: all 0.24s ease;
}

.record-tab b {
  display: block;
  font-size: 12.5px;
  color: var(--text-title);
}

.record-tab i {
  font-style: normal;
  font-size: 10.5px;
  color: var(--text-muted);
}

.record-tab i em {
  font-style: normal;
  color: var(--accent-red);
}

.record-tab.is-active {
  background: var(--brand-primary-dark);
  border-color: transparent;
}

.record-tab.is-active b,
.record-tab.is-active i { color: #fff; }

.record-tab.has-alarm:not(.is-active) { border-color: var(--accent-red); }

.stats-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}

.stat {
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
  padding: 10px;
  text-align: center;
}

.stat i {
  display: block;
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 3px;
}

.stat b {
  font-size: 16px;
  color: var(--brand-primary-dark);
}

.chart { width: 100%; height: 300px; }

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.advice { margin-bottom: 10px; }

.linked {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.mt10 { margin-top: 10px; }
</style>
