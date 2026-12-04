<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { FleetVehicle } from '@/types/coldchain'

const biz = useBizStore()

const filters = reactive({ keyword: '', model: '', status: '', energy: '', warehouse: '' })

const filtered = computed(() =>
  biz.vehicles.filter((v) => {
    if (filters.keyword && !v.id.toLowerCase().includes(filters.keyword.toLowerCase()) && !v.plate.includes(filters.keyword)) return false
    if (filters.model && v.model !== filters.model) return false
    if (filters.status && v.status !== filters.status) return false
    if (filters.energy && v.energy !== filters.energy) return false
    if (filters.warehouse && v.warehouseId !== filters.warehouse) return false
    return true
  })
)

const statusMeta: Record<string, { label: string; tag: string }> = {
  idle: { label: '空闲', tag: 'success' },
  delivering: { label: '配送中', tag: 'primary' },
  maintenance: { label: '待维护', tag: 'warning' },
  abnormal: { label: '异常', tag: 'danger' }
}

const nextStatus: Record<string, string> = { idle: 'delivering', delivering: 'maintenance', maintenance: 'idle', abnormal: 'idle' }

const toggleStatus = (row: FleetVehicle) => {
  biz.updateVehicle(row.id, { status: nextStatus[row.status] as FleetVehicle['status'] })
  ElMessage.success(`${row.plate} 状态已切换为「${statusMeta[nextStatus[row.status]].label}」（模拟切换）`)
}

/* 新增/编辑 */
const dialogVisible = ref(false)
const editingId = ref<string | null>(null)
const form = reactive({
  plate: '', model: '中型冷藏车', loadTon: 4.5, volumeM3: 18,
  tempRange: '-18~8℃', energy: '柴油', warehouseId: '', maintenanceNote: ''
})

const openCreate = () => {
  editingId.value = null
  Object.assign(form, { plate: '', model: '中型冷藏车', loadTon: 4.5, volumeM3: 18, tempRange: '-18~8℃', energy: '柴油', warehouseId: biz.warehouses[0].id, maintenanceNote: '' })
  dialogVisible.value = true
}

const openEdit = (row: FleetVehicle) => {
  editingId.value = row.id
  Object.assign(form, {
    plate: row.plate, model: row.model, loadTon: row.loadTon, volumeM3: row.volumeM3,
    tempRange: row.tempRange, energy: row.energy, warehouseId: row.warehouseId, maintenanceNote: row.maintenanceNote
  })
  dialogVisible.value = true
}

const submit = () => {
  if (!form.plate.trim()) return ElMessage.warning('请输入车牌号')
  if (editingId.value) {
    biz.updateVehicle(editingId.value, { ...form } as Partial<FleetVehicle>)
    ElMessage.success('车辆档案已更新')
  } else {
    biz.addVehicle({ ...form, status: 'idle', driverId: '—' } as Omit<FleetVehicle, 'id' | 'currentTask' | 'mileageKm'>)
    ElMessage.success('车辆已新增（演示数据）')
  }
  dialogVisible.value = false
}

/* 详情 */
const detailVisible = ref(false)
const detail = ref<FleetVehicle | null>(null)
const openDetail = (row: FleetVehicle) => { detail.value = row; detailVisible.value = true }
const detailTasks = computed(() => biz.tasks.filter((t) => t.vehicleId === detail.value?.id))
const detailExceptions = computed(() => biz.exceptions.filter((e) => e.vehicleId === detail.value?.id))
</script>

<template>
  <div class="page">
    <PageHero title="车辆管理" desc="冷链车辆档案、状态调度与维保管理（模拟数据）">
      <template #actions>
        <el-button type="primary" :icon="'Plus'" @click="openCreate">新增车辆</el-button>
      </template>
    </PageHero>

    <section class="stats">
      <div class="panel stat"><i>车辆总数</i><b>{{ biz.vehicles.length }}</b></div>
      <div class="panel stat"><i>空闲可调度</i><b>{{ biz.vehicles.filter((v) => v.status === 'idle').length }}</b></div>
      <div class="panel stat"><i>配送中</i><b>{{ biz.vehicles.filter((v) => v.status === 'delivering').length }}</b></div>
      <div class="panel stat"><i>待维护 / 异常</i><b class="is-warn">{{ biz.vehicles.filter((v) => v.status === 'maintenance' || v.status === 'abnormal').length }}</b></div>
    </section>

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="车辆编号 / 车牌" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.model" placeholder="车型" clearable class="f">
          <el-option v-for="m in [...new Set(biz.vehicles.map((v) => v.model))]" :key="m" :label="m" :value="m" />
        </el-select>
        <el-select v-model="filters.status" placeholder="状态" clearable class="f">
          <el-option v-for="(m, k) in statusMeta" :key="k" :label="m.label" :value="k" />
        </el-select>
        <el-select v-model="filters.energy" placeholder="能源" clearable class="f">
          <el-option label="柴油" value="柴油" />
          <el-option label="新能源" value="新能源" />
        </el-select>
        <el-select v-model="filters.warehouse" placeholder="所属仓库" clearable class="f">
          <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
        </el-select>
      </div>

      <el-table :data="filtered" size="small">
        <el-table-column prop="id" label="编号" width="70" />
        <el-table-column prop="plate" label="车牌号" width="100" />
        <el-table-column prop="model" label="车型" width="110" />
        <el-table-column prop="loadTon" label="载重(t)" width="80" />
        <el-table-column prop="volumeM3" label="容积(m³)" width="90" />
        <el-table-column prop="tempRange" label="温区范围" width="100" />
        <el-table-column label="能源" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.energy === '新能源' ? 'success' : 'info'" effect="plain">{{ row.energy }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="所属仓库" width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column label="当前任务" width="100">
          <template #default="{ row }">{{ row.currentTask }}</template>
        </el-table-column>
        <el-table-column label="状态" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="statusMeta[row.status].tag">{{ statusMeta[row.status].label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="维保状态" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.maintenanceNote || '正常' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-button link type="warning" size="small" @click="toggleStatus(row)">状态切换</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 新增/编辑 -->
    <el-dialog v-model="dialogVisible" :title="editingId ? `编辑车辆 ${editingId}` : '新增冷链车辆'" width="560px">
      <el-form label-width="90px">
        <el-form-item label="车牌号">
          <el-input v-model="form.plate" placeholder="如：川A·D82**（演示数据请使用虚拟车牌）" />
        </el-form-item>
        <el-form-item label="车型">
          <el-select v-model="form.model" style="width: 100%">
            <el-option v-for="m in ['小型冷藏车','中型冷藏车','中型冷冻车','大型冷链车','新能源冷链车','厢式货车']" :key="m" :label="m" :value="m" />
          </el-select>
        </el-form-item>
        <el-form-item label="载重(吨)">
          <el-input-number v-model="form.loadTon" :min="0.5" :max="30" :step="0.5" style="width: 100%" />
        </el-form-item>
        <el-form-item label="容积(m³)">
          <el-input-number v-model="form.volumeM3" :min="4" :max="60" style="width: 100%" />
        </el-form-item>
        <el-form-item label="温区范围">
          <el-select v-model="form.tempRange" style="width: 100%">
            <el-option v-for="t in ['0~8℃','-18~8℃','-25~-12℃','-25~12℃','常温']" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="能源类型">
          <el-radio-group v-model="form.energy">
            <el-radio-button value="柴油">柴油</el-radio-button>
            <el-radio-button value="新能源">新能源</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所属仓库">
          <el-select v-model="form.warehouseId" style="width: 100%">
            <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">{{ editingId ? '保存' : '新增' }}</el-button>
      </template>
    </el-dialog>

    <!-- 详情 -->
    <el-drawer v-model="detailVisible" :title="`车辆详情 · ${detail?.plate}`" size="440px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="编号 / 车牌">{{ detail.id }} · {{ detail.plate }}</el-descriptions-item>
          <el-descriptions-item label="车型 / 能源">{{ detail.model }} · {{ detail.energy }}</el-descriptions-item>
          <el-descriptions-item label="载重 / 容积">{{ detail.loadTon }}t / {{ detail.volumeM3 }}m³</el-descriptions-item>
          <el-descriptions-item label="温区范围">{{ detail.tempRange }}</el-descriptions-item>
          <el-descriptions-item label="所属仓库">{{ biz.whName(detail.warehouseId) }}</el-descriptions-item>
          <el-descriptions-item label="当前任务">{{ detail.currentTask }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusMeta[detail.status].label }}</el-descriptions-item>
          <el-descriptions-item label="维保备注">{{ detail.maintenanceNote || '正常' }}</el-descriptions-item>
          <el-descriptions-item label="绑定配送员">{{ biz.driverName(detail.driverId) }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">历史任务</h4>
        <el-table :data="detailTasks" size="small">
          <el-table-column prop="id" label="任务号" width="100" />
          <el-table-column prop="to" label="目的地" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="80" />
        </el-table>

        <h4 class="drawer-title">关联异常</h4>
        <el-table :data="detailExceptions" size="small">
          <el-table-column prop="id" label="事件" width="90" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="status" label="状态" width="80" />
        </el-table>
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

.stat b.is-warn { color: var(--accent-amber); }

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.f { width: 140px; }
.f--kw { width: 190px; }

.drawer-title {
  margin: 18px 0 12px;
  font-size: 14px;
  color: var(--text-title);
}
</style>
