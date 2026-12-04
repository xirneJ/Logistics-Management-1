<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const route = useRoute()
const biz = useBizStore()

const isInbound = computed(() => route.meta.workType === 'inbound')
const workTypeText = computed(() => (isInbound.value ? '入库作业' : '出库作业'))

const steps = computed(() => (isInbound.value ? ['待到货', '到货登记', '入库确认', '上架完成'] : ['待拣货', '拣货中', '复核完成', '装车完成']))

const list = computed(() => biz.workOrders.filter((w) => w.type === (isInbound.value ? 'inbound' : 'outbound')))

const stepTag: Record<string, string> = {
  '待到货': 'info', '到货登记': 'warning', '入库确认': 'primary', '上架完成': 'success',
  '待拣货': 'info', '拣货中': 'primary', '复核完成': 'warning', '装车完成': 'success'
}

const nextStepText = (status: string) => {
  const arr = steps.value
  const idx = arr.indexOf(status)
  return idx >= 0 && idx < arr.length - 1 ? arr[idx + 1] : ''
}

const onAdvance = (id: string, status: string) => {
  if (!nextStepText(status)) return ElMessage.info('该作业单已完成全部流程')
  biz.advanceWork(id)
  ElMessage.success(`已推进至「${nextStepText(status)}」，关联订单与库存状态已同步`)
}

/* 状态推进的业务提示 */
const stepTip: Record<string, string> = {
  '到货登记': '核对车牌与预约信息，登记到货时间',
  '入库确认': '抽检中心温度与外包装，确认合格后入库',
  '上架完成': '系统将自动生成批次与库存记录',
  '拣货中': '按拣货单从库位取货，先进先出',
  '复核完成': '二次核对品类、数量与温区标签',
  '装车完成': '系统将扣减库存并同步订单待出库状态'
}
</script>

<template>
  <div class="page">
    <PageHero :title="workTypeText" :desc="`${workTypeText}单管理：到货登记 → 作业确认 → 上架/装车全流程（模拟数据）`" />

    <!-- 流程提示 -->
    <section class="panel steps-bar">
      <template v-for="(s, i) in steps" :key="s">
        <div class="steps-bar__item">
          <span class="steps-bar__idx">{{ i + 1 }}</span>
          <b>{{ s }}</b>
        </div>
        <el-icon v-if="i < steps.length - 1" class="steps-bar__arrow"><ArrowRight /></el-icon>
      </template>
    </section>

    <section class="panel block">
      <el-table :data="list" size="small">
        <el-table-column prop="id" label="作业单号" width="110" fixed />
        <el-table-column prop="orderId" label="关联订单" width="110" />
        <el-table-column prop="goodsName" label="货物信息" width="130" show-overflow-tooltip />
        <el-table-column prop="weightKg" label="重量(kg)" width="90" />
        <el-table-column label="温区" width="95">
          <template #default="{ row }">{{ tempZoneLabel[row.tempZone] }}</template>
        </el-table-column>
        <el-table-column prop="operator" label="作业人员" width="120" />
        <el-table-column prop="appointTime" label="预约时间" width="150" />
        <el-table-column label="仓库" width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ biz.whName(row.warehouseId) }}</template>
        </el-table-column>
        <el-table-column label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="stepTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-tooltip v-if="nextStepText(row.status)" :content="stepTip[nextStepText(row.status)] ?? ''" placement="top">
              <el-button link type="primary" size="small" @click="onAdvance(row.id, row.status)">
                {{ isInbound ? '办理' : '推进' }}：{{ nextStepText(row.status) }}
              </el-button>
            </el-tooltip>
            <el-tag v-else size="small" type="success" effect="plain">已完成</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!list.length" description="暂无作业单" />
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

.steps-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 16px 20px;
}

.steps-bar__item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.steps-bar__idx {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: var(--brand-gradient);
}

.steps-bar__item b {
  font-size: 13.5px;
  color: var(--text-title);
}

.steps-bar__arrow {
  color: var(--brand-primary);
}
</style>
