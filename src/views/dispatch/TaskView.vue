<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneShort, type DeliveryTask } from '@/types/coldchain'

const biz = useBizStore()

const filters = reactive({ keyword: '', status: '', tempZone: '' })

const filtered = computed(() =>
  biz.tasks.filter((t) => {
    if (filters.keyword && !t.id.toLowerCase().includes(filters.keyword.toLowerCase()) && !t.orderId.toLowerCase().includes(filters.keyword.toLowerCase())) return false
    if (filters.status && t.status !== filters.status) return false
    if (filters.tempZone && t.tempZone !== filters.tempZone) return false
    return true
  })
)

const statusTag: Record<string, string> = { '待分配': 'warning', '待执行': 'info', '配送中': 'primary', '已签收': 'success', '已取消': 'info' }

/* 创建任务 */
const dialogVisible = ref(false)
const form = reactive({ orderId: '', vehicleId: '', driverId: '' })
const candidateOrders = computed(() => biz.orders.filter((o) => o.status === '待出库'))
const idleVehicles = computed(() => biz.vehicles.filter((v) => v.status === 'idle'))
const idleDrivers = computed(() => biz.drivers.filter((d) => d.status !== '配送中'))

const openCreate = () => {
  Object.assign(form, { orderId: '', vehicleId: '', driverId: '' })
  dialogVisible.value = true
}
const submit = () => {
  if (!form.orderId || !form.vehicleId || !form.driverId) return ElMessage.warning('请选择订单、车辆与配送员')
  const t = biz.createTask({ ...form })
  if (t) ElMessage.success(`配送任务 ${t.id} 已创建`)
  dialogVisible.value = false
}

/* 分配（待分配任务） */
const assignVisible = ref(false)
const assignTarget = ref<DeliveryTask | null>(null)
const assignForm = reactive({ vehicleId: '', driverId: '' })
const openAssign = (row: DeliveryTask) => {
  assignTarget.value = row
  Object.assign(assignForm, { vehicleId: '', driverId: '' })
  assignVisible.value = true
}
const submitAssign = () => {
  if (!assignTarget.value) return
  if (!assignForm.vehicleId || !assignForm.driverId) return ElMessage.warning('请选择车辆与配送员')
  const t = assignTarget.value
  const v = biz.vehicles.find((x) => x.id === assignForm.vehicleId)
  const d = biz.drivers.find((x) => x.id === assignForm.driverId)
  if (v) { v.status = 'delivering'; v.currentTask = t.id; biz.persist() }
  if (d) d.status = '配送中'
  t.vehicleId = assignForm.vehicleId
  t.driverId = assignForm.driverId
  t.status = '待执行'
  biz.persist()
  ElMessage.success(`任务 ${t.id} 已完成分配`)
  assignVisible.value = false
}

const onStart = (row: DeliveryTask) => { biz.startTask(row.id); ElMessage.success(`任务 ${row.id} 已开始配送`) }

const onSign = (row: DeliveryTask) => {
  ElMessageBox.confirm(`确认模拟签收任务 ${row.id}？签收后将更新订单状态并生成电子回单。`, '模拟签收', { type: 'info' })
    .then(() => { biz.signTask(row.id); ElMessage.success('签收完成，订单已更新为已签收') })
    .catch(() => {})
}

const onCancel = (row: DeliveryTask) => {
  ElMessageBox.confirm(`确认取消任务 ${row.id}？车辆将释放为空闲。`, '取消任务', { type: 'warning' })
    .then(() => { biz.cancelTask(row.id); ElMessage.success('任务已取消') })
    .catch(() => {})
}

const stats = computed(() => [
  { label: '全部任务', value: biz.tasks.length },
  { label: '待分配', value: biz.tasks.filter((t) => t.status === '待分配').length },
  { label: '配送中', value: biz.tasks.filter((t) => t.status === '配送中').length },
  { label: '今日已签收', value: biz.tasks.filter((t) => t.status === '已签收').length }
])
</script>

<template>
  <div class="page">
    <PageHero title="配送任务" desc="冷链配送任务创建、车辆配送员分配与签收管理（模拟数据）">
      <template #actions>
        <el-button type="primary" :icon="'Plus'" @click="openCreate">创建任务</el-button>
      </template>
    </PageHero>

    <section class="stats">
      <div v-for="s in stats" :key="s.label" class="panel stat">
        <i>{{ s.label }}</i><b>{{ s.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="任务号 / 订单号" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.status" placeholder="任务状态" clearable class="f">
          <el-option v-for="s in ['待分配','待执行','配送中','已签收','已取消']" :key="s" :label="s" :value="s" />
        </el-select>
        <el-select v-model="filters.tempZone" placeholder="温区" clearable class="f">
          <el-option v-for="(label, key) in tempZoneShort" :key="key" :label="label" :value="key" />
        </el-select>
      </div>

      <el-table :data="filtered" size="small">
        <el-table-column prop="id" label="任务编号" width="110" fixed />
        <el-table-column prop="orderId" label="关联订单" width="110" />
        <el-table-column label="车辆" width="100">
          <template #default="{ row }">{{ biz.vehicleOf(row.vehicleId)?.plate ?? '待分配' }}</template>
        </el-table-column>
        <el-table-column label="配送员" width="90">
          <template #default="{ row }">{{ biz.driverName(row.driverId) }}</template>
        </el-table-column>
        <el-table-column prop="from" label="起点" min-width="140" show-overflow-tooltip />
        <el-table-column prop="to" label="目的地" min-width="140" show-overflow-tooltip />
        <el-table-column prop="eta" label="预计到达" width="145" />
        <el-table-column label="温区" width="70">
          <template #default="{ row }">{{ tempZoneShort[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column label="进度" width="120">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :stroke-width="8" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === '待分配'" link type="primary" size="small" @click="openAssign(row)">分配车辆</el-button>
            <el-button v-if="row.status === '待执行'" link type="primary" size="small" @click="onStart(row)">开始配送</el-button>
            <el-button v-if="row.status === '配送中'" link type="success" size="small" @click="onSign(row)">模拟签收</el-button>
            <el-button v-if="['待分配','待执行'].includes(row.status)" link type="danger" size="small" @click="onCancel(row)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 创建任务 -->
    <el-dialog v-model="dialogVisible" title="创建配送任务" width="500px">
      <el-form label-width="90px">
        <el-form-item label="订单">
          <el-select v-model="form.orderId" placeholder="选择待出库订单" style="width: 100%">
            <el-option v-for="o in candidateOrders" :key="o.id" :label="`${o.id} · ${o.goodsName}`" :value="o.id" />
          </el-select>
          <div v-if="!candidateOrders.length" class="form-tip">暂无待出库订单，请先在订单中心完成拣货出库</div>
        </el-form-item>
        <el-form-item label="车辆">
          <el-select v-model="form.vehicleId" placeholder="选择空闲车辆" style="width: 100%">
            <el-option v-for="v in idleVehicles" :key="v.id" :label="`${v.plate} · ${v.model}（${v.tempRange}）`" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="配送员">
          <el-select v-model="form.driverId" placeholder="选择配送员" style="width: 100%">
            <el-option v-for="d in idleDrivers" :key="d.id" :label="`${d.name} · ${d.area}`" :value="d.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">创建任务</el-button>
      </template>
    </el-dialog>

    <!-- 分配 -->
    <el-dialog v-model="assignVisible" :title="`分配车辆与配送员 · ${assignTarget?.id}`" width="480px">
      <el-form label-width="90px">
        <el-form-item label="车辆">
          <el-select v-model="assignForm.vehicleId" placeholder="选择空闲车辆" style="width: 100%">
            <el-option v-for="v in idleVehicles" :key="v.id" :label="`${v.plate} · ${v.model}（${v.tempRange}）`" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="配送员">
          <el-select v-model="assignForm.driverId" placeholder="选择配送员" style="width: 100%">
            <el-option v-for="d in idleDrivers" :key="d.id" :label="`${d.name} · ${d.area}`" :value="d.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAssign">确认分配</el-button>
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

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 150px; }
.f--kw { width: 200px; }

.form-tip {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 4px;
}
</style>
