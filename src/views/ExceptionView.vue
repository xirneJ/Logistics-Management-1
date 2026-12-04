<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { ColdException } from '@/types/coldchain'

const route = useRoute()
const biz = useBizStore()

/* 由路由 meta 决定异常类型范围 */
const exTypes = computed<string[]>(() => (route.meta.exTypes as string[]) ?? [])
const pageTitle = computed(() => (route.meta.title as string) || '全部异常')

const filters = reactive({ keyword: '', level: '', status: '', type: '' })

const filtered = computed(() =>
  biz.exceptions.filter((e) => {
    if (exTypes.value.length && !exTypes.value.includes(e.type)) return false
    if (filters.type && e.type !== filters.type) return false
    if (filters.keyword && !e.id.toLowerCase().includes(filters.keyword.toLowerCase()) && !e.desc.includes(filters.keyword)) return false
    if (filters.level && e.level !== filters.level) return false
    if (filters.status && e.status !== filters.status) return false
    return true
  })
)

const levelMeta: Record<string, { label: string; tag: string }> = {
  high: { label: '高风险', tag: 'danger' },
  medium: { label: '中风险', tag: 'warning' },
  low: { label: '低风险', tag: 'info' }
}
const statusTag: Record<string, string> = { '待处理': 'danger', '处理中': 'warning', '已关闭': 'success' }

const allTypes = ['配送延迟', '温控超限', '库存差异', '车辆故障', '月台等待超时', '订单信息异常', '仓储作业异常', '能源消耗异常']

/* 详情抽屉 + 处置流程 */
const detailVisible = ref(false)
const detail = ref<ColdException | null>(null)
const openDetail = (row: ColdException) => {
  detail.value = row
  detailVisible.value = true
}

const stepList = ['发现异常', '风险评估', '生成建议', '人工确认', '执行处理', '记录结果']

/* 指定责任人 */
const assignVisible = ref(false)
const assignOwner = ref('')
const openAssign = (row: ColdException) => {
  detail.value = row
  assignOwner.value = ''
  assignVisible.value = true
}
const submitAssign = () => {
  if (!assignOwner.value.trim()) return ElMessage.warning('请填写责任人岗位')
  if (detail.value) {
    biz.assignException(detail.value.id, assignOwner.value)
    ElMessage.success(`已指定责任人「${assignOwner.value}」，事件进入处理中`)
  }
  assignVisible.value = false
}

/* 开始处理（确认建议） */
const onStart = (row: ColdException) => {
  biz.startException(row.id)
  ElMessage.success(`事件 ${row.id} 已确认按建议执行处理`)
}

/* 完成处理 */
const finishVisible = ref(false)
const finishResult = ref('')
const openFinish = (row: ColdException) => {
  detail.value = row
  finishResult.value = ''
  finishVisible.value = true
}
const submitFinish = () => {
  if (!finishResult.value.trim()) return ElMessage.warning('请填写处理结果')
  if (detail.value) {
    biz.finishException(detail.value.id, finishResult.value)
    ElMessage.success(`事件 ${detail.value.id} 已记录结果并关闭，关联业务状态已同步`)
  }
  finishVisible.value = false
}

const onConfirmStart = (row: ColdException) => {
  ElMessageBox.confirm(`确认按 AI 建议处理事件 ${row.id}？`, '人工确认', { type: 'info' })
    .then(() => onStart(row))
    .catch(() => {})
}

const stats = computed(() => [
  { label: '事件总数', value: filtered.value.length, cls: '' },
  { label: '待处理', value: filtered.value.filter((e) => e.status === '待处理').length, cls: 'is-danger' },
  { label: '处理中', value: filtered.value.filter((e) => e.status === '处理中').length, cls: 'is-warn' },
  { label: '已关闭', value: filtered.value.filter((e) => e.status === '已关闭').length, cls: 'is-ok' }
])
</script>

<template>
  <div class="page">
    <PageHero :title="pageTitle" desc="异常事件统一处置：发现 → 风险评估 → 生成建议 → 人工确认 → 执行处理 → 记录关闭（模拟数据）">
      <template #actions>
        <el-button type="warning" :icon="'Warning'" @click="$router.push('/temp-monitor')">模拟温控异常</el-button>
      </template>
    </PageHero>

    <section class="stats">
      <div v-for="s in stats" :key="s.label" class="panel stat" :class="s.cls">
        <i>{{ s.label }}</i><b>{{ s.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="事件编号 / 描述" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-if="!exTypes.length" v-model="filters.type" placeholder="事件类型" clearable class="f">
          <el-option v-for="t in allTypes" :key="t" :label="t" :value="t" />
        </el-select>
        <el-select v-model="filters.level" placeholder="风险等级" clearable class="f">
          <el-option v-for="(m, k) in levelMeta" :key="k" :label="m.label" :value="k" />
        </el-select>
        <el-select v-model="filters.status" placeholder="处理状态" clearable class="f">
          <el-option v-for="s in ['待处理','处理中','已关闭']" :key="s" :label="s" :value="s" />
        </el-select>
      </div>

      <el-table :data="filtered" size="small">
        <el-table-column prop="id" label="事件编号" width="95" fixed />
        <el-table-column prop="type" label="类型" width="105" />
        <el-table-column label="风险等级" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="levelMeta[row.level].tag">{{ levelMeta[row.level].label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="关联对象" width="190" show-overflow-tooltip>
          <template #default="{ row }">
            {{ [row.orderId, row.batchId, row.vehicleId, row.warehouseId && biz.whName(row.warehouseId)].filter(Boolean).join(' · ') || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="desc" label="事件描述" min-width="220" show-overflow-tooltip />
        <el-table-column prop="time" label="发生时间" width="145" />
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="owner" label="责任岗位" width="110" show-overflow-tooltip>
          <template #default="{ row }">{{ row.owner || '待指定' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button v-if="row.status === '待处理'" link type="warning" size="small" @click="openAssign(row)">指定责任人</el-button>
            <el-button v-if="row.status === '待处理'" link type="primary" size="small" @click="onConfirmStart(row)">开始处理</el-button>
            <el-button v-if="row.status === '处理中'" link type="success" size="small" @click="openFinish(row)">记录结果</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!filtered.length" description="该分类下暂无异常事件" />
    </section>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailVisible" :title="`事件详情 · ${detail?.id}`" size="500px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="事件类型">{{ detail.type }} · {{ levelMeta[detail.level].label }}</el-descriptions-item>
          <el-descriptions-item label="关联对象">
            {{ [detail.orderId, detail.batchId, detail.vehicleId, detail.warehouseId && biz.whName(detail.warehouseId)].filter(Boolean).join(' · ') || '—' }}
          </el-descriptions-item>
          <el-descriptions-item label="发生时间">{{ detail.time }}</el-descriptions-item>
          <el-descriptions-item label="责任岗位">{{ detail.owner || '待指定' }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">{{ detail.status }}</el-descriptions-item>
          <el-descriptions-item label="事件描述">{{ detail.desc }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">AI 处置建议（规则引擎生成，非真实 AI 推理）</h4>
        <el-alert :title="detail.suggestion" type="info" show-icon :closable="false" />

        <h4 class="drawer-title">处理流程</h4>
        <el-steps :active="Math.max(detail.status === '已关闭' ? 6 : detail.logs.length, 0)" finish-status="success" simple>
          <el-step v-for="(s, i) in stepList" :key="i" :title="s" />
        </el-steps>

        <h4 class="drawer-title">处理记录</h4>
        <el-timeline>
          <el-timeline-item v-for="(log, i) in detail.logs" :key="i" :type="log.step === '完成关闭' ? 'success' : 'primary'">
            <strong>{{ log.step }}</strong>
            <p class="tl-desc">{{ log.note }}</p>
            <p class="tl-desc">{{ log.operator }} · {{ log.time }}</p>
          </el-timeline-item>
        </el-timeline>

        <div class="drawer-actions">
          <el-button v-if="detail.status === '待处理'" type="warning" @click="openAssign(detail)">指定责任人</el-button>
          <el-button v-if="detail.status === '待处理'" type="primary" @click="onConfirmStart(detail)">开始处理</el-button>
          <el-button v-if="detail.status === '处理中'" type="success" @click="openFinish(detail)">记录结果并关闭</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 指定责任人 -->
    <el-dialog v-model="assignVisible" :title="`指定责任人 · ${detail?.id}`" width="440px">
      <el-form label-width="90px">
        <el-form-item label="责任岗位">
          <el-select v-model="assignOwner" placeholder="选择或填写责任岗位" allow-create filterable style="width: 100%">
            <el-option v-for="o in ['温控值班·高蕾', '调度员·宋健', '仓管员·周凯', '车管员·彭冲', '能源管理员·魏巍']" :key="o" :label="o" :value="o" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAssign">确认指定</el-button>
      </template>
    </el-dialog>

    <!-- 记录结果 -->
    <el-dialog v-model="finishVisible" :title="`记录处理结果 · ${detail?.id}`" width="480px">
      <el-form label-width="90px">
        <el-form-item label="处理结果">
          <el-input v-model="finishResult" type="textarea" :rows="3" placeholder="填写实际执行的处理措施与结果，如：已更换温控探头，复测温度达标，货物抽检合格放行" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="finishVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFinish">记录并关闭事件</el-button>
      </template>
    </el-dialog>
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

.stat.is-danger b { color: var(--accent-red); }
.stat.is-warn b { color: var(--accent-amber); }
.stat.is-ok b { color: var(--accent-green); }

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 150px; }
.f--kw { width: 210px; }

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

.drawer-actions {
  margin-top: 16px;
  display: flex;
  gap: 10px;
}
</style>
