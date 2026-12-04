<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import PanelCard from '@/components/common/PanelCard.vue'
import { useTransportStore } from '@/stores/transport'
import { CARGO_TYPE_MAP, FRAGILITY_MAP, PROTECTION_MAP } from '@/mock'
import { vehicleMap } from '@/mock'
import { calcRisk, estimateHours, calcPrice } from '@/utils/selectCar'
import type { TransportPlan } from '@/types'

const store = useTransportStore()
const router = useRouter()

const plans = computed(() => store.savedPlans)

const stats = computed(() => ({
  total: plans.value.length,
  used: plans.value.reduce((acc, p) => acc + p.useCount, 0),
  safe: plans.value.filter((p) => vehicleMap[p.vehicleKey].independentCabin).length,
  fresh: plans.value.filter((p) => vehicleMap[p.vehicleKey].refrigerated).length
}))

const usePlan = (plan: TransportPlan) => {
  store.incrementPlanUse(plan.id)
  store.goods = {
    cargoType: plan.cargoType,
    weightKg: plan.weightKg,
    volume: { length: 50, width: 40, height: 30 },
    fragility: plan.fragility,
    valueYuan: 3000,
    protection: ['shock', 'space'],
    from: '成都市',
    to: '重庆市'
  }
  store.selectVehicle(plan.vehicleKey)
  store.setStep(2)
  ElMessage.success(`已加载方案「${plan.name}」`)
  router.push('/select-car')
}

const removePlan = async (plan: TransportPlan) => {
  try {
    await ElMessageBox.confirm(`确认删除常用方案「${plan.name}」？`, '删除提示', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
    store.removePlan(plan.id)
    ElMessage.success('方案已删除')
  } catch {
    /* canceled */
  }
}

const previewRisk = (plan: TransportPlan) => {
  const v = vehicleMap[plan.vehicleKey]
  return calcRisk(
    {
      cargoType: plan.cargoType,
      weightKg: plan.weightKg,
      volume: { length: 50, width: 40, height: 30 },
      fragility: plan.fragility,
      valueYuan: 3000,
      protection: ['shock'],
      from: '成都市',
      to: '重庆市'
    },
    v,
    store.safeMode
  )
}

const previewPrice = (plan: TransportPlan) => {
  const v = vehicleMap[plan.vehicleKey]
  return calcPrice(
    {
      cargoType: plan.cargoType,
      weightKg: plan.weightKg,
      volume: { length: 50, width: 40, height: 30 },
      fragility: plan.fragility,
      valueYuan: 3000,
      protection: ['shock'],
      from: '成都市',
      to: '重庆市'
    },
    v,
    estimateHours('成都市', '重庆市')
  )
}
</script>

<template>
  <div class="page-wrap">
    <div class="page-head">
      <div>
        <h1 class="page-head__title">
          我的运输方案 <span>My Transport Plans</span>
        </h1>
        <p class="page-head__desc">保存常用方案，一键复用选车配置 · 减少重复填写，快速下单</p>
      </div>
      <div class="page-head__actions">
        <el-button round type="primary" @click="$router.push('/select-car')">
          <el-icon><Plus /></el-icon>
          <span style="margin-left: 6px">新增方案</span>
        </el-button>
      </div>
    </div>

    <div class="plan-stats">
      <div class="plan-stat">
        <span>已保存方案</span>
        <strong class="num-font">{{ stats.total }}</strong>
      </div>
      <div class="plan-stat">
        <span>累计使用</span>
        <strong class="num-font">{{ stats.used }}</strong>
      </div>
      <div class="plan-stat">
        <span>含独立货仓</span>
        <strong class="num-font">{{ stats.safe }}</strong>
      </div>
      <div class="plan-stat">
        <span>含冷链方案</span>
        <strong class="num-font">{{ stats.fresh }}</strong>
      </div>
    </div>

    <PanelCard title="常用方案列表" sub="已保存的可复用方案" height="auto">
      <div v-if="!plans.length" class="empty">
        <el-icon><Folder /></el-icon>
        暂无方案，去智能选车保存你的第一个方案吧
      </div>
      <div v-else class="plan-grid">
        <div v-for="plan in plans" :key="plan.id" class="plan-card" :style="{ '--g': vehicleMap[plan.vehicleKey].gradient }">
          <div class="plan-card__head">
            <span class="plan-card__icon" :style="{ background: vehicleMap[plan.vehicleKey].iconBg, color: vehicleMap[plan.vehicleKey].iconColor }">
              {{ vehicleMap[plan.vehicleKey].emoji }}
            </span>
            <div>
              <strong>{{ plan.name }}</strong>
              <span>已使用 <em class="num-font">{{ plan.useCount }}</em> 次 · {{ plan.createTime }}</span>
            </div>
          </div>
          <p class="plan-card__desc">{{ plan.note }}</p>
          <div class="plan-card__chips">
            <span class="chip">{{ CARGO_TYPE_MAP[plan.cargoType].emoji }} {{ CARGO_TYPE_MAP[plan.cargoType].label }}</span>
            <span class="chip">{{ FRAGILITY_MAP[plan.fragility].label }}</span>
            <span class="chip">{{ plan.weightKg }}kg</span>
            <span class="chip chip--v">{{ vehicleMap[plan.vehicleKey].name }}</span>
          </div>
          <div class="plan-card__meta">
            <div>
              <span>车型</span>
              <strong>{{ vehicleMap[plan.vehicleKey].name }}</strong>
            </div>
            <div>
              <span>示例路线</span>
              <strong>成都 → 重庆</strong>
            </div>
            <div>
              <span>预估价格</span>
              <strong class="num-font price">¥{{ previewPrice(plan) }}</strong>
            </div>
            <div>
              <span>风险等级</span>
              <strong :class="'risk--' + previewRisk(plan).level">
                {{ previewRisk(plan).level === 'low' ? '低' : previewRisk(plan).level === 'medium' ? '中' : '高' }}
              </strong>
            </div>
          </div>
          <div class="plan-card__actions">
            <el-button type="primary" round @click="usePlan(plan)">
              <el-icon><RefreshRight /></el-icon>
              <span style="margin-left: 4px">再次使用</span>
            </el-button>
            <el-button round @click="removePlan(plan)">
              <el-icon><Delete /></el-icon>
              <span style="margin-left: 4px">删除</span>
            </el-button>
          </div>
        </div>
      </div>
    </PanelCard>

    <PanelCard title="防护选项说明" sub="Transport Protection" height="auto">
      <div class="protect-row">
        <span v-for="(item, key) in PROTECTION_MAP" :key="key" class="protect-mini">
          <em>{{ item.emoji }}</em>
          <strong>{{ item.label }}</strong>
          <i>{{ item.desc }}</i>
        </span>
      </div>
    </PanelCard>
  </div>
</template>

<style scoped>
.plan-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.plan-stat {
  padding: 14px 18px;
  border-radius: 14px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xs);
}

.plan-stat span {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
}

.plan-stat strong {
  display: block;
  margin-top: 6px;
  font-size: 22px;
  font-weight: 800;
  color: var(--brand-primary-dark);
  letter-spacing: 1px;
}

.empty {
  padding: 40px;
  text-align: center;
  color: var(--text-muted);
}

.empty .el-icon {
  font-size: 32px;
  display: block;
  margin-bottom: 8px;
}

.plan-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.plan-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
  border-radius: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xs);
  overflow: hidden;
}

.plan-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--g);
}

.plan-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.plan-card__icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 22px;
  flex-shrink: 0;
}

.plan-card__head strong {
  display: block;
  font-size: 15px;
  color: var(--text-title);
}

.plan-card__head span {
  display: block;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.plan-card__desc {
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-secondary);
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--bg-soft);
}

.plan-card__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 11.5px;
  background: var(--bg-soft);
  color: var(--text-secondary);
  border: 1px dashed var(--border-color);
}

.chip--v {
  background: linear-gradient(135deg, rgba(40, 127, 145, 0.16), rgba(255, 217, 121, 0.12));
  color: var(--brand-primary-dark);
  border: none;
  font-weight: 700;
}

.plan-card__meta {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  padding: 8px 0;
  border-top: 1px dashed var(--border-color);
  border-bottom: 1px dashed var(--border-color);
}

.plan-card__meta div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 0 4px;
}

.plan-card__meta span {
  font-size: 10.5px;
  color: var(--text-muted);
}

.plan-card__meta strong {
  font-size: 12.5px;
  color: var(--text-title);
}

.plan-card__meta strong.price {
  color: #55a5b3;
  font-weight: 800;
}

.plan-card__meta strong.risk--low {
  color: #2fb37a;
}

.plan-card__meta strong.risk--medium {
  color: #c8631d;
}

.plan-card__meta strong.risk--high {
  color: #f4553d;
}

.plan-card__actions {
  display: flex;
  gap: 10px;
}

.plan-card__actions .el-button {
  flex: 1;
}

.protect-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.protect-mini {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--bg-soft);
  border: 1px solid var(--border-color);
}

.protect-mini em {
  font-style: normal;
  font-size: 22px;
}

.protect-mini strong {
  font-size: 13px;
  color: var(--text-title);
}

.protect-mini i {
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
}

@media (max-width: 1180px) {
  .plan-grid,
  .plan-stats {
    grid-template-columns: 1fr;
  }
  .protect-row {
    grid-template-columns: 1fr;
  }
}
</style>