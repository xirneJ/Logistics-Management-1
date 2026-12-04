<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'

const biz = useBizStore()

/* 汇总全部异常事件的处置日志 */
const records = computed(() =>
  biz.exceptions.flatMap((e) =>
    e.logs.map((log, i) => ({
      key: `${e.id}-${i}`,
      eventId: e.id,
      type: e.type,
      step: log.step,
      operator: log.operator,
      note: log.note,
      time: log.time,
      status: e.status
    }))
  ).sort((a, b) => (a.time < b.time ? 1 : -1))
)

const page = reactive({ current: 1, size: 15 })
const paged = computed(() => records.value.slice((page.current - 1) * page.size, page.current * page.size))

const stepTag: Record<string, string> = {
  '发现异常': 'danger',
  '风险评估': 'warning',
  '生成建议': 'info',
  '人工确认': 'primary',
  '执行处理': 'primary',
  '记录结果': 'success',
  '完成关闭': 'success'
}

const closedStats = computed(() => [
  { label: '累计事件', value: biz.exceptions.length },
  { label: '已关闭', value: biz.exceptions.filter((e) => e.status === '已关闭').length },
  { label: '处理中', value: biz.exceptions.filter((e) => e.status === '处理中').length },
  { label: '处置动作总数', value: records.value.length }
])
</script>

<template>
  <div class="page">
    <PageHero title="处理记录" desc="全部异常事件的处置日志归档（模拟数据）" />

    <section class="stats">
      <div v-for="s in closedStats" :key="s.label" class="panel stat">
        <i>{{ s.label }}</i><b>{{ s.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <el-table :data="paged" size="small">
        <el-table-column prop="time" label="时间" width="150" fixed />
        <el-table-column prop="eventId" label="事件编号" width="100" />
        <el-table-column prop="type" label="事件类型" width="110" />
        <el-table-column label="处置步骤" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="stepTag[row.step]">{{ row.step }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="130" />
        <el-table-column prop="note" label="处理说明" min-width="260" show-overflow-tooltip />
        <el-table-column label="事件状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '已关闭' ? 'success' : 'warning'" effect="plain">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page.current"
        :page-size="page.size"
        :total="records.length"
        layout="total, prev, pager, next"
        class="pager"
      />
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

.pager { margin-top: 14px; justify-content: flex-end; }
</style>
