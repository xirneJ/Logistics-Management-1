<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel, type ColdOrder, type TempZone } from '@/types/coldchain'

const router = useRouter()
const biz = useBizStore()

/* ---------------- 筛选 ---------------- */
const filters = reactive({
  keyword: '',
  customer: '',
  goodsCategory: '',
  status: '',
  warehouse: '',
  urgency: ''
})

const filtered = computed(() =>
  biz.orders.filter((o) => {
    if (filters.keyword && !o.id.toLowerCase().includes(filters.keyword.toLowerCase()) && !o.goodsName.includes(filters.keyword)) return false
    if (filters.customer && o.customerId !== filters.customer) return false
    if (filters.goodsCategory && o.category !== filters.goodsCategory) return false
    if (filters.status && o.status !== filters.status) return false
    if (filters.warehouse && o.warehouseId !== filters.warehouse) return false
    if (filters.urgency && o.urgency !== filters.urgency) return false
    return true
  })
)

const page = reactive({ current: 1, size: 8 })
const paged = computed(() => filtered.value.slice((page.current - 1) * page.size, page.current * page.size))
watch(filtered, () => { if ((page.current - 1) * page.size >= filtered.value.length) page.current = 1 })

const statusTagType: Record<string, string> = {
  '待审核': 'warning', '已审核': 'primary', '拣货中': 'primary', '待出库': 'warning',
  '运输中': 'primary', '已签收': 'success', '已取消': 'info'
}
const deliveryTag: Record<string, string> = { '未分配': 'info', '已排车': 'primary', '配送中': 'warning', '已送达': 'success' }

/* ---------------- 新建 / 编辑 ---------------- */
const dialogVisible = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref<FormInstance>()
const form = reactive({
  customerId: '',
  goodsId: '',
  weightKg: 500,
  volumeM3: 1.5,
  appointTime: '',
  warehouseId: '',
  urgency: '普件',
  remark: ''
})

const rules: FormRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  goodsId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  weightKg: [{ required: true, message: '请输入重量', trigger: 'blur' }],
  appointTime: [{ required: true, message: '请选择预约时间', trigger: 'change' }]
}

const selectedGoods = computed(() => biz.goodsList.find((g) => g.id === form.goodsId))
const estimatedAmount = computed(() => selectedGoods.value ? Math.round(form.weightKg * selectedGoods.value.valuePerKg) : 0)

const openCreate = () => {
  editingId.value = null
  Object.assign(form, { customerId: '', goodsId: '', weightKg: 500, volumeM3: 1.5, appointTime: '', warehouseId: '', urgency: '普件', remark: '' })
  dialogVisible.value = true
}

const openEdit = (row: ColdOrder) => {
  if (!['待审核', '已审核'].includes(row.status)) {
    ElMessage.warning('仅未进入拣货的订单可编辑')
    return
  }
  editingId.value = row.id
  Object.assign(form, {
    customerId: row.customerId, goodsId: row.goodsId, weightKg: row.weightKg,
    volumeM3: row.volumeM3, appointTime: row.appointTime, warehouseId: row.warehouseId,
    urgency: row.urgency, remark: row.remark
  })
  dialogVisible.value = true
}

const submitForm = () => {
  formRef.value?.validate((ok) => {
    if (!ok) return
    if (editingId.value) {
      biz.updateOrder(editingId.value, { ...form } as Partial<ColdOrder>)
      ElMessage.success('订单已更新')
    } else {
      const order = biz.createOrder({ ...form } as Partial<ColdOrder>)
      ElMessage.success(`订单 ${order.id} 已创建，状态：待审核`)
    }
    dialogVisible.value = false
  })
}

/* ---------------- 详情抽屉 + 时间轴 ---------------- */
const detailVisible = ref(false)
const detail = ref<ColdOrder | null>(null)
const openDetail = (row: ColdOrder) => {
  detail.value = row
  detailVisible.value = true
}

const timeline = computed(() => {
  if (!detail.value) return []
  const o = detail.value
  const nodes = [
    { title: '订单创建', time: o.createTime, done: true },
    { title: '仓库分配', time: o.warehouseId !== '—' ? o.createTime : '', done: o.warehouseId !== '—', desc: o.warehouseId !== '—' ? biz.whName(o.warehouseId) : '待分配' },
    { title: '拣货出库', time: '', done: ['待出库', '运输中', '已签收'].includes(o.status), desc: biz.workOrders.find((w) => w.orderId === o.id)?.id ?? '—' },
    { title: '干线 / 配送运输', time: '', done: ['运输中', '已签收'].includes(o.status), desc: biz.tasks.find((t) => t.orderId === o.id)?.id ?? '待创建' },
    { title: '签收完成', time: biz.receipts.find((r) => r.orderId === o.id)?.signTime || '', done: o.status === '已签收', desc: biz.receipts.find((r) => r.orderId === o.id)?.signer ?? '—' }
  ]
  return nodes
})

/* ---------------- 业务操作 ---------------- */
const onApprove = (row: ColdOrder) => { biz.approveOrder(row.id); ElMessage.success(`订单 ${row.id} 审核通过`) }

const onCancel = (row: ColdOrder) => {
  ElMessageBox.confirm(`确认取消订单 ${row.id}？取消后不可恢复。`, '取消订单', { type: 'warning' })
    .then(() => { biz.cancelOrder(row.id); ElMessage.success('订单已取消') })
    .catch(() => {})
}

const assignVisible = ref(false)
const assignForm = reactive({ orderId: '', warehouseId: '' })
const openAssign = (row: ColdOrder) => {
  assignForm.orderId = row.id
  assignForm.warehouseId = row.warehouseId === '—' ? '' : row.warehouseId
  assignVisible.value = true
}
const submitAssign = () => {
  if (!assignForm.warehouseId) return ElMessage.warning('请选择仓库')
  biz.assignWarehouse(assignForm.orderId, assignForm.warehouseId)
  ElMessage.success(`已分配至 ${biz.whName(assignForm.warehouseId)}，订单进入拣货`)
  assignVisible.value = false
}

const onOutbound = (row: ColdOrder) => {
  const wo = biz.createOutboundWork(row.id)
  if (wo) ElMessage.success(`已生成出库作业单 ${wo.id}`)
  else ElMessage.warning('仅拣货中订单可生成出库任务')
}

/* 配送任务分配 */
const taskVisible = ref(false)
const taskForm = reactive({ orderId: '', vehicleId: '', driverId: '' })
const openTask = (row: ColdOrder) => {
  if (row.status !== '待出库') return ElMessage.warning('请先完成出库装车后再创建配送任务')
  taskForm.orderId = row.id
  taskForm.vehicleId = ''
  taskForm.driverId = ''
  taskVisible.value = true
}
const idleVehicles = computed(() => biz.vehicles.filter((v) => v.status === 'idle'))
const idleDrivers = computed(() => biz.drivers.filter((d) => d.status !== '配送中'))
const submitTask = () => {
  if (!taskForm.vehicleId || !taskForm.driverId) return ElMessage.warning('请选择车辆与配送员')
  const t = biz.createTask({ ...taskForm })
  if (t) ElMessage.success(`配送任务 ${t.id} 已创建，可前往配送任务页跟踪`)
  taskVisible.value = false
}

const goTrack = (row: ColdOrder) => router.push({ path: '/order-track', query: { code: row.id } })
const goBatch = (row: ColdOrder) => row.batchIds.length && router.push({ path: '/batch-trace', query: { batch: row.batchIds[0] } })
</script>

<template>
  <div class="page">
    <PageHero title="订单中心" desc="冷链订单全生命周期管理：创建、审核、分仓、出库与配送（模拟数据）">
      <template #actions>
        <el-button type="primary" :icon="'Plus'" @click="openCreate">新建订单</el-button>
      </template>
    </PageHero>

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="订单号 / 货物名称" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.customer" placeholder="客户" clearable class="f">
          <el-option v-for="c in biz.customers" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="filters.goodsCategory" placeholder="货物类别" clearable class="f">
          <el-option v-for="g in [...new Set(biz.goodsList.map((x) => x.category))]" :key="g" :label="g" :value="g" />
        </el-select>
        <el-select v-model="filters.status" placeholder="订单状态" clearable class="f">
          <el-option v-for="s in ['待审核','已审核','拣货中','待出库','运输中','已签收','已取消']" :key="s" :label="s" :value="s" />
        </el-select>
        <el-select v-model="filters.warehouse" placeholder="所属仓库" clearable class="f">
          <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
        </el-select>
        <el-select v-model="filters.urgency" placeholder="配送时效" clearable class="f">
          <el-option v-for="u in ['普件','加急','当日达']" :key="u" :label="u" :value="u" />
        </el-select>
      </div>

      <el-table :data="paged" size="small">
        <el-table-column prop="id" label="订单编号" width="112" fixed />
        <el-table-column label="客户" width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.custName(row.customerId) }}</template>
        </el-table-column>
        <el-table-column prop="goodsName" label="货物" width="110" show-overflow-tooltip />
        <el-table-column prop="weightKg" label="重量(kg)" width="85" />
        <el-table-column prop="volumeM3" label="体积(m³)" width="85" />
        <el-table-column label="温区要求" width="95">
          <template #default="{ row }">{{ tempZoneLabel[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column prop="appointTime" label="预约时间" width="140" show-overflow-tooltip />
        <el-table-column label="所属仓库" width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ row.warehouseId === '—' ? '待分配' : biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTagType[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="配送状态" width="88">
          <template #default="{ row }">
            <el-tag size="small" :type="deliveryTag[row.deliveryStatus]" effect="plain">{{ row.deliveryStatus }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="270" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button v-if="row.status === '待审核'" link type="success" size="small" @click="onApprove(row)">审核</el-button>
            <el-button v-if="['待审核','已审核'].includes(row.status)" link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-button v-if="['待审核','已审核'].includes(row.status)" link type="warning" size="small" @click="openAssign(row)">分配仓库</el-button>
            <el-button v-if="row.status === '拣货中'" link type="primary" size="small" @click="onOutbound(row)">生成出库任务</el-button>
            <el-button v-if="row.status === '待出库'" link type="primary" size="small" @click="openTask(row)">创建配送任务</el-button>
            <el-button v-if="row.status === '运输中'" link type="primary" size="small" @click="goTrack(row)">追踪</el-button>
            <el-button v-if="['待审核','已审核','拣货中','待出库'].includes(row.status)" link type="danger" size="small" @click="onCancel(row)">取消</el-button>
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

    <!-- 新建/编辑订单 -->
    <el-dialog v-model="dialogVisible" :title="editingId ? `编辑订单 ${editingId}` : '新建冷链订单'" width="640px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="客户" prop="customerId">
          <el-select v-model="form.customerId" placeholder="选择客户" style="width: 100%">
            <el-option v-for="c in biz.customers.filter((x) => x.cooperation === '合作中')" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="货物商品" prop="goodsId">
          <el-select v-model="form.goodsId" placeholder="选择商品" style="width: 100%">
            <el-option v-for="g in biz.goodsList" :key="g.id" :label="`${g.name}（${tempZoneLabel[g.tempZone]}）`" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="重量(kg)" prop="weightKg">
          <el-input-number v-model="form.weightKg" :min="10" :max="20000" style="width: 100%" />
        </el-form-item>
        <el-form-item label="体积(m³)">
          <el-input-number v-model="form.volumeM3" :min="0.1" :max="60" :step="0.1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="预约时间" prop="appointTime">
          <el-date-picker v-model="form.appointTime" type="datetime" placeholder="选择预约送达时间" style="width: 100%" value-format="YYYY-MM-DD HH:mm" />
        </el-form-item>
        <el-form-item label="目的仓库">
          <el-select v-model="form.warehouseId" placeholder="可稍后分配" clearable style="width: 100%">
            <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="配送时效">
          <el-radio-group v-model="form.urgency">
            <el-radio-button value="普件">普件</el-radio-button>
            <el-radio-button value="加急">加急</el-radio-button>
            <el-radio-button value="当日达">当日达</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="温控要求、装卸注意事项等" />
        </el-form-item>
        <el-alert v-if="selectedGoods" :title="`温区要求：${tempZoneLabel[selectedGoods.tempZone as TempZone]} · 预估货值：¥${estimatedAmount.toLocaleString()}（演示估算）`" type="info" :closable="false" />
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">{{ editingId ? '保存' : '创建订单' }}</el-button>
      </template>
    </el-dialog>

    <!-- 分配仓库 -->
    <el-dialog v-model="assignVisible" title="分配履约仓库" width="480px">
      <el-form label-width="90px">
        <el-form-item label="订单">{{ assignForm.orderId }}</el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="assignForm.warehouseId" placeholder="选择仓库" style="width: 100%">
            <el-option v-for="w in biz.warehouses" :key="w.id" :label="`${w.name}（利用率 ${w.util}%）`" :value="w.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAssign">确认分配</el-button>
      </template>
    </el-dialog>

    <!-- 创建配送任务 -->
    <el-dialog v-model="taskVisible" title="创建配送任务" width="480px">
      <el-form label-width="90px">
        <el-form-item label="订单">{{ taskForm.orderId }}</el-form-item>
        <el-form-item label="车辆">
          <el-select v-model="taskForm.vehicleId" placeholder="选择空闲车辆" style="width: 100%">
            <el-option v-for="v in idleVehicles" :key="v.id" :label="`${v.plate} · ${v.model}（${v.tempRange}）`" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="配送员">
          <el-select v-model="taskForm.driverId" placeholder="选择配送员" style="width: 100%">
            <el-option v-for="d in idleDrivers" :key="d.id" :label="`${d.name} · ${d.area}`" :value="d.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskVisible = false">取消</el-button>
        <el-button type="primary" @click="submitTask">创建任务</el-button>
      </template>
    </el-dialog>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailVisible" :title="`订单详情 · ${detail?.id}`" size="480px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="客户">{{ biz.custName(detail.customerId) }}</el-descriptions-item>
          <el-descriptions-item label="货物">{{ detail.goodsName }}（{{ detail.category }}）</el-descriptions-item>
          <el-descriptions-item label="重量 / 体积">{{ detail.weightKg }}kg / {{ detail.volumeM3 }}m³</el-descriptions-item>
          <el-descriptions-item label="温区要求">{{ tempZoneLabel[detail.tempZone] }}</el-descriptions-item>
          <el-descriptions-item label="预约时间">{{ detail.appointTime }}</el-descriptions-item>
          <el-descriptions-item label="履约仓库">{{ detail.warehouseId === '—' ? '待分配' : biz.whName(detail.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="货值">¥{{ detail.amount.toLocaleString() }}（演示估算）</el-descriptions-item>
          <el-descriptions-item label="关联批次">
            <el-tag v-for="b in detail.batchIds" :key="b" size="small" class="mr4" style="cursor: pointer" @click="goBatch(detail)">{{ b }}</el-tag>
            <span v-if="!detail.batchIds.length">—</span>
          </el-descriptions-item>
          <el-descriptions-item label="备注">{{ detail.remark || '—' }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">履约时间轴</h4>
        <el-timeline>
          <el-timeline-item v-for="(n, i) in timeline" :key="i" :type="n.done ? 'primary' : 'info'" :hollow="!n.done">
            <strong>{{ n.title }}</strong>
            <p class="tl-desc">{{ n.time || (n.done ? '已完成' : '待处理') }}<template v-if="n.desc"> · {{ n.desc }}</template></p>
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

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 150px; }
.f--kw { width: 200px; }

.pager {
  margin-top: 14px;
  justify-content: flex-end;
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

.mr4 { margin-right: 4px; }
</style>
