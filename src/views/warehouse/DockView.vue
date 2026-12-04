<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { DockAppointment } from '@/types/coldchain'

const biz = useBizStore()

const dockNos = ['1号月台', '2号月台', '3号月台', '4号月台']
const statusTag: Record<string, string> = { '待到达': 'info', '装卸中': 'warning', '已完成': 'success' }

/* 时间网格：08:00 ~ 18:00，每小时一格 */
const hours = Array.from({ length: 11 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)
const apptOf = (dock: string, hour: string) =>
  biz.docks.find((d) => d.dockNo === dock && Number(d.start.slice(0, 2)) === Number(hour.slice(0, 2)))

const waitWarn = (d: DockAppointment) => d.waitMin > 30

/* 详情与操作 */
const detailVisible = ref(false)
const detail = ref<DockAppointment | null>(null)
const openDetail = (d: DockAppointment) => { detail.value = d; detailVisible.value = true }
const onArrive = (d: DockAppointment) => { biz.arriveDock(d.id); ElMessage.success(`${d.plate} 已到达 ${d.dockNo}，开始装卸`) }
const onFinish = (d: DockAppointment) => {
  biz.finishDock(d.id)
  ElMessage.success(`${d.dockNo} 作业完成${d.workType === '装车出库' ? '，已联动推进复核完成的出库单至装车完成' : ''}`)
}

/* 新增预约（含冲突检测） */
const dialogVisible = ref(false)
const form = reactive({ dockNo: '', plate: '', start: '', durationH: 1.5, workType: '卸货入库', customer: '' })
const conflict = computed(() => form.dockNo && form.start ? biz.hasDockConflict(form.dockNo, form.start, form.durationH) : false)

const openCreate = () => {
  Object.assign(form, { dockNo: '', plate: '', start: '', durationH: 1.5, workType: '卸货入库', customer: '' })
  dialogVisible.value = true
}
const submit = () => {
  if (!form.dockNo || !form.plate || !form.start) return ElMessage.warning('请完整填写月台、车牌与时间')
  if (conflict.value) return ElMessage.error('预约时段与同月台现有预约冲突，请调整时间')
  biz.addDock({ ...form } as Omit<DockAppointment, 'id' | 'status' | 'waitMin'>)
  ElMessage.success('预约创建成功')
  dialogVisible.value = false
}

const totalStats = computed(() => [
  { label: '今日预约', value: biz.docks.length },
  { label: '装卸中', value: biz.docks.filter((d) => d.status === '装卸中').length },
  { label: '已完成', value: biz.docks.filter((d) => d.status === '已完成').length },
  { label: '等待超时', value: biz.docks.filter((d) => waitWarn(d) && d.status !== '已完成').length }
])
</script>

<template>
  <div class="page">
    <PageHero title="月台预约" desc="月台排班时间网格、冲突检测与装卸作业推进（模拟数据）">
      <template #actions>
        <el-button type="primary" :icon="'Plus'" @click="openCreate">新增预约</el-button>
      </template>
    </PageHero>

    <section class="stats">
      <div v-for="s in totalStats" :key="s.label" class="panel stat">
        <i>{{ s.label }}</i><b :class="{ 'is-warn': s.label === '等待超时' && s.value > 0 }">{{ s.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">月台时间网格（08:00 - 19:00）</h3>
      <div class="dock-grid">
        <div class="dock-grid__corner">月台 \ 时间</div>
        <div v-for="h in hours" :key="h" class="dock-grid__hour">{{ h }}</div>
        <template v-for="dock in dockNos" :key="dock">
          <div class="dock-grid__dock">{{ dock }}</div>
          <div v-for="h in hours" :key="dock + h" class="dock-grid__cell">
            <button
              v-if="apptOf(dock, h)"
              class="appt"
              :class="{ 'is-loading': apptOf(dock, h)!.status === '装卸中', 'is-done': apptOf(dock, h)!.status === '已完成', 'is-late': waitWarn(apptOf(dock, h)!) && apptOf(dock, h)!.status !== '已完成' }"
              @click="openDetail(apptOf(dock, h)!)"
            >
              <strong>{{ apptOf(dock, h)!.plate }}</strong>
              <i>{{ apptOf(dock, h)!.start }} · {{ apptOf(dock, h)!.workType }}</i>
            </button>
          </div>
        </template>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">预约明细</h3>
      <el-table :data="biz.docks" size="small">
        <el-table-column prop="id" label="预约号" width="80" />
        <el-table-column prop="dockNo" label="月台" width="90" />
        <el-table-column prop="plate" label="预约车辆" width="100" />
        <el-table-column prop="start" label="预约时间" width="90" />
        <el-table-column label="时长" width="80">
          <template #default="{ row }">{{ row.durationH }}h</template>
        </el-table-column>
        <el-table-column prop="workType" label="作业类型" width="100" />
        <el-table-column prop="customer" label="客户" width="150" show-overflow-tooltip />
        <el-table-column label="等待" width="90">
          <template #default="{ row }">
            <span :class="{ 'late-text': waitWarn(row) }">{{ row.waitMin ? `${row.waitMin} 分钟` : '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === '待到达'" link type="primary" size="small" @click="onArrive(row)">开始装卸</el-button>
            <el-button v-if="row.status === '装卸中'" link type="success" size="small" @click="onFinish(row)">完成作业</el-button>
            <span v-if="row.status === '已完成'" class="done-text">已完成</span>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 新增预约 -->
    <el-dialog v-model="dialogVisible" title="新增月台预约" width="500px">
      <el-form label-width="90px">
        <el-form-item label="月台">
          <el-select v-model="form.dockNo" placeholder="选择月台" style="width: 100%">
            <el-option v-for="d in dockNos" :key="d" :label="d" :value="d" />
          </el-select>
        </el-form-item>
        <el-form-item label="车牌">
          <el-input v-model="form.plate" placeholder="如：川A·D82**" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-time-select v-model="form.start" start="08:00" end="18:00" step="00:30" placeholder="选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="时长(小时)">
          <el-input-number v-model="form.durationH" :min="0.5" :max="3" :step="0.5" style="width: 100%" />
        </el-form-item>
        <el-form-item label="作业类型">
          <el-radio-group v-model="form.workType">
            <el-radio-button value="卸货入库">卸货入库</el-radio-button>
            <el-radio-button value="装车出库">装车出库</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="客户">
          <el-select v-model="form.customer" placeholder="选择客户" style="width: 100%">
            <el-option v-for="c in biz.customers" :key="c.id" :label="c.name" :value="c.name" />
          </el-select>
        </el-form-item>
        <el-alert v-if="conflict" title="时段冲突：该月台此时间段已有预约，请调整" type="error" :closable="false" show-icon />
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="conflict" @click="submit">创建预约</el-button>
      </template>
    </el-dialog>

    <!-- 详情 -->
    <el-drawer v-model="detailVisible" :title="`月台预约 · ${detail?.id}`" size="380px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="月台">{{ detail.dockNo }}</el-descriptions-item>
          <el-descriptions-item label="车辆">{{ detail.plate }}</el-descriptions-item>
          <el-descriptions-item label="时间">{{ detail.start }} 起 · {{ detail.durationH }} 小时</el-descriptions-item>
          <el-descriptions-item label="作业类型">{{ detail.workType }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ detail.customer }}</el-descriptions-item>
          <el-descriptions-item label="等待时长">{{ detail.waitMin ? `${detail.waitMin} 分钟` : '—' }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ detail.status }}</el-descriptions-item>
        </el-descriptions>
        <div class="detail-actions">
          <el-button v-if="detail.status === '待到达'" type="primary" @click="onArrive(detail); detailVisible = false">模拟到达 · 开始装卸</el-button>
          <el-button v-if="detail.status === '装卸中'" type="success" @click="onFinish(detail); detailVisible = false">完成作业</el-button>
        </div>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 14px; }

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

.stat b.is-warn { color: var(--accent-red); }

/* 时间网格 */
.dock-grid {
  display: grid;
  grid-template-columns: 110px repeat(11, 1fr);
  gap: 4px;
  overflow-x: auto;
}

.dock-grid__corner,
.dock-grid__hour {
  font-size: 11px;
  color: var(--text-muted);
  text-align: center;
  padding: 6px 2px;
}

.dock-grid__dock {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--brand-primary-dark);
  background: var(--brand-gradient-soft);
  border-radius: 8px;
}

.dock-grid__cell {
  min-height: 56px;
  border-radius: 8px;
  background: var(--bg-soft-2);
  border: 1px dashed var(--border-color-light);
}

.appt {
  width: 100%;
  height: 100%;
  min-height: 54px;
  border: none;
  border-radius: 8px;
  background: #d8ecef;
  cursor: pointer;
  font-family: inherit;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  transition: all 0.22s ease;
}

.appt:hover { transform: scale(1.05); box-shadow: var(--shadow-sm); }

.appt strong { font-size: 11.5px; color: var(--text-title); }
.appt i { font-style: normal; font-size: 10px; color: var(--brand-primary-dark); }

.appt.is-loading { background: #fdf3dd; }
.appt.is-loading i { color: #b07c10; }

.appt.is-done { background: #e2f5ec; }
.appt.is-done i { color: #1e8a5b; }

.appt.is-late { outline: 2px solid var(--accent-red); }

.late-text { color: var(--accent-red); font-weight: 600; }
.done-text { font-size: 12px; color: var(--text-muted); }

.detail-actions { margin-top: 16px; display: flex; gap: 10px; }
</style>
