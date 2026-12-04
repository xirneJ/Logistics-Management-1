<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { PickupAppointment } from '@/types/coldchain'

const biz = useBizStore()

const statusTag: Record<string, string> = { '待确认': 'warning', '已确认': 'primary', '已完成': 'success', '已取消': 'info' }

const onConfirm = (id: string) => { biz.confirmPickup(id); ElMessage.success('预约已确认，已为客户保留月台时段') }
const onComplete = (id: string) => { biz.completePickup(id); ElMessage.success('提货已完成，出库状态已更新') }
const onCancel = (id: string) => {
  ElMessageBox.confirm('确认取消该提货预约？', '取消预约', { type: 'warning' })
    .then(() => { biz.cancelPickup(id); ElMessage.success('预约已取消') })
    .catch(() => {})
}

/* 新增预约 */
const dialogVisible = ref(false)
const form = reactive({ customerId: '', warehouseId: '', time: '', goods: '', quantity: 100, method: '自提' })

const hasTimeConflict = computed(() =>
  form.warehouseId && form.time
    ? biz.pickups.some((p) => p.warehouseId === form.warehouseId && p.status !== '已取消' && p.status !== '已完成' && p.time === form.time)
    : false
)

const openCreate = () => {
  Object.assign(form, { customerId: '', warehouseId: '', time: '', goods: '', quantity: 100, method: '自提' })
  dialogVisible.value = true
}

const submit = () => {
  if (!form.customerId || !form.warehouseId || !form.time || !form.goods) return ElMessage.warning('请完整填写预约信息')
  if (hasTimeConflict.value) return ElMessage.error('该仓库此时段已有预约，建议更换时间')
  biz.addPickup({ ...form } as Omit<PickupAppointment, 'id' | 'status'>)
  ElMessage.success('提货预约已创建，等待仓库确认')
  dialogVisible.value = false
}

const stats = computed(() => [
  { label: '预约总数', value: biz.pickups.length },
  { label: '待确认', value: biz.pickups.filter((p) => p.status === '待确认').length },
  { label: '已确认', value: biz.pickups.filter((p) => p.status === '已确认').length },
  { label: '本月完成', value: biz.pickups.filter((p) => p.status === '已完成').length }
])
</script>

<template>
  <div class="page">
    <PageHero title="预约提货" desc="客户提货预约管理：新增、确认、完成与冲突提示（模拟数据）">
      <template #actions>
        <el-button type="primary" :icon="'Plus'" @click="openCreate">新增预约</el-button>
      </template>
    </PageHero>

    <section class="stats">
      <div v-for="s in stats" :key="s.label" class="panel stat">
        <i>{{ s.label }}</i><b>{{ s.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <el-table :data="biz.pickups" size="small">
        <el-table-column prop="id" label="预约号" width="85" />
        <el-table-column label="客户" width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.custName(row.customerId) }}</template>
        </el-table-column>
        <el-table-column label="仓库" width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column prop="time" label="预约时间" width="150" />
        <el-table-column prop="goods" label="货物" min-width="120" show-overflow-tooltip />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="method" label="提货方式" width="90" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === '待确认'" link type="primary" size="small" @click="onConfirm(row.id)">确认</el-button>
            <el-button v-if="row.status === '已确认'" link type="success" size="small" @click="onComplete(row.id)">完成提货</el-button>
            <el-button v-if="['待确认','已确认'].includes(row.status)" link type="danger" size="small" @click="onCancel(row.id)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="dialogVisible" title="新增提货预约" width="500px">
      <el-form label-width="90px">
        <el-form-item label="客户">
          <el-select v-model="form.customerId" placeholder="选择客户" style="width: 100%">
            <el-option v-for="c in biz.customers.filter((x) => x.cooperation === '合作中')" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="form.warehouseId" placeholder="选择仓库" style="width: 100%">
            <el-option v-for="w in biz.warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="预约时间">
          <el-date-picker v-model="form.time" type="datetime" placeholder="选择提货时间" style="width: 100%" value-format="YYYY-MM-DD HH:mm" />
        </el-form-item>
        <el-form-item label="货物">
          <el-select v-model="form.goods" placeholder="选择商品" style="width: 100%">
            <el-option v-for="g in biz.goodsList" :key="g.id" :label="g.name" :value="g.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="form.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="提货方式">
          <el-radio-group v-model="form.method">
            <el-radio-button value="自提">客户自提</el-radio-button>
            <el-radio-button value="送货">仓库送货</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-alert v-if="hasTimeConflict" title="冲突提示：该仓库此时间已有其他预约，建议更换时段" type="error" :closable="false" show-icon />
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="hasTimeConflict" @click="submit">创建预约</el-button>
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
</style>
