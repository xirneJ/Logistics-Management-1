<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import PanelCard from '@/components/common/PanelCard.vue'
import StepIndicator from '@/components/selectcar/StepIndicator.vue'
import SafetyModeBar from '@/components/selectcar/SafetyModeBar.vue'
import GoodsForm from '@/components/selectcar/GoodsForm.vue'
import VehicleCard from '@/components/selectcar/VehicleCard.vue'
import VehicleDetailDialog from '@/components/selectcar/VehicleDetailDialog.vue'
import VehicleCompare from '@/components/selectcar/VehicleCompare.vue'
import RiskGauge from '@/components/selectcar/RiskGauge.vue'
import AiRecommend from '@/components/selectcar/AiRecommend.vue'
import SafetyScheme from '@/components/selectcar/SafetyScheme.vue'
import OrderConfirm from '@/components/selectcar/OrderConfirm.vue'
import { useTransportStore } from '@/stores/transport'
import { vehicleMap, vehicles } from '@/mock'
import {
  buildVehicleOrder,
  calcPrice,
  calcRisk,
  estimateHours,
  recommendVehicle
} from '@/utils/selectCar'
import type { VehicleKey } from '@/types'

const store = useTransportStore()
const router = useRouter()

const detailVehicle = ref<VehicleKey | null>(null)
const detailVisible = ref(false)
const compareVisible = ref(false)
const successVisible = ref(false)
const lastOrderCode = ref('')

const recommendedKey = computed<VehicleKey>(() => recommendVehicle(store.goods, store.safeMode))
const recommendedVehicle = computed(() => vehicleMap[recommendedKey.value])
const initialRisk = computed(() => calcRisk(store.goods, recommendedVehicle.value, store.safeMode))

/** 选择车型时实时风险 */
const selectedVehicle = computed(() => (store.selectedVehicleKey ? vehicleMap[store.selectedVehicleKey] : recommendedVehicle.value))
const currentRisk = computed(() => calcRisk(store.goods, selectedVehicle.value, store.safeMode))
const currentPrice = computed(() => calcPrice(store.goods, selectedVehicle.value, estimateHours(store.goods.from, store.goods.to)))

const allRisk = computed(() =>
  vehicles.map((v) => ({
    key: v.key,
    vehicle: v,
    risk: calcRisk(store.goods, v, store.safeMode)
  }))
)

watch(
  () => store.step,
  () => window.scrollTo({ top: 0, behavior: 'smooth' })
)

const onGoodsSubmit = () => {
  if (!store.goods.from || !store.goods.to) {
    ElMessage.warning('请先选择起止城市')
    return
  }
  if (store.goods.from === store.goods.to) {
    ElMessage.warning('起点与目的地不能相同')
    return
  }
  // 自动选择推荐车型
  if (!store.selectedVehicleKey) {
    store.selectVehicle(recommendedKey.value)
  }
  store.setStep(2)
}

const onPickRecommend = () => {
  store.selectVehicle(recommendedKey.value)
  ElMessage.success(`已选择推荐车型「${recommendedVehicle.value.name}」`)
}

const scrollToList = () => {
  if (typeof window !== 'undefined') window.scrollTo({ top: 380, behavior: 'smooth' })
}

const onSelectVehicle = (key: VehicleKey) => {
  store.selectVehicle(key)
  ElMessage.success(`已选择「${vehicleMap[key].name}」`)
  store.setStep(3)
}

const onDetailVehicle = (key: VehicleKey) => {
  detailVehicle.value = key
  detailVisible.value = true
}

const onDialogSelect = (key: VehicleKey) => {
  detailVisible.value = false
  onSelectVehicle(key)
}

const onCompareVehicle = (key: VehicleKey) => {
  store.toggleCompare(key)
  if (store.compareKeys.length >= 2 && !compareVisible.value) {
    compareVisible.value = true
  }
}

const onSubmitOrder = ({ saveAsPlan, planName }: { saveAsPlan: boolean; planName: string }) => {
  if (!store.selectedVehicleKey) {
    ElMessage.warning('请先选择车型')
    return
  }
  const order = buildVehicleOrder(store.goods, selectedVehicle.value, currentRisk.value, store.safeMode)
  store.addCreatedOrder(order)
  if (saveAsPlan) {
    store.savePlan({
      name: planName || `${store.goods.from}-${store.goods.to} ${vehicleMap[store.selectedVehicleKey].name}`,
      vehicleKey: store.selectedVehicleKey,
      cargoType: store.goods.cargoType,
      fragility: store.goods.fragility,
      weightKg: store.goods.weightKg,
      note: '由最近下单保存的常用方案'
    })
  }
  lastOrderCode.value = order.code
  successVisible.value = true
}

const goTrack = () => {
  successVisible.value = false
  router.push(`/track?code=${lastOrderCode.value}`)
}

const continueCreating = () => {
  successVisible.value = false
  store.reset()
}

const goMyPlans = () => {
  successVisible.value = false
  router.push('/my-plans')
}

const resetAll = () => {
  store.reset()
  ElMessage.success('已重置，可重新填选')
}
</script>

<template>
  <div class="page-wrap select-car">
    <div class="page-head">
      <div>
        <h1 class="page-head__title">
          智能选车 <span>Safe Transport Selection</span>
        </h1>
        <p class="page-head__desc">
          根据货物类型、重量、易碎程度自主选择更合适的运输车辆 · AI 仅提供方案参考，最终由您自主决定
        </p>
      </div>
      <div class="page-head__actions">
        <el-button round @click="resetAll">
          <el-icon><RefreshLeft /></el-icon>
          <span style="margin-left: 6px">重置</span>
        </el-button>
        <el-button round type="warning" @click="$router.push('/my-plans')">
          <el-icon><Collection /></el-icon>
          <span style="margin-left: 6px">我的方案</span>
        </el-button>
      </div>
    </div>

    <StepIndicator :current="store.step" />

    <SafetyModeBar v-model="store.safeMode" />

    <!-- 步骤 1：货物信息 -->
    <transition name="step" mode="out-in">
      <PanelCard
        v-if="store.step === 1"
        key="step1"
        title="第一步 · 货物信息"
        sub="Cargo Information"
        height="auto"
      >
        <template #extra>
          <el-tag effect="light" type="warning" size="small">
            <el-icon><InfoFilled /></el-icon>
            信息越详细，AI 推荐越精准
          </el-tag>
        </template>
        <GoodsForm :model-value="store.goods" @update:model-value="store.setGoods" @submit="onGoodsSubmit" />
      </PanelCard>

      <!-- 步骤 2：选择车辆 -->
      <div v-else-if="store.step === 2" key="step2" class="step2">
        <AiRecommend
          :goods="store.goods"
          :recommend-vehicle="recommendedVehicle"
          :risk="initialRisk"
          @pick="onPickRecommend"
          @more="scrollToList"
        />

        <PanelCard title="第二步 · 选择运输车辆" sub="5 种车型可选 · 推荐车型已标 AI" height="auto">
          <template #extra>
            <div class="step2__toolbar">
              <el-button size="small" round plain @click="store.setStep(1)">
                <el-icon><Back /></el-icon>
                <span style="margin-left: 4px">返回修改货物</span>
              </el-button>
              <span class="step2__compare-tip" v-if="store.compareKeys.length">
                <el-icon><Operation /></el-icon>
                已选 {{ store.compareKeys.length }} / 3 辆对比
              </span>
              <el-button
                type="primary"
                size="small"
                :disabled="store.compareKeys.length < 2"
                @click="compareVisible = true"
              >
                <el-icon><Grid /></el-icon>
                <span style="margin-left: 4px">开始对比</span>
              </el-button>
            </div>
          </template>

          <div class="step2__grid">
            <VehicleCard
              v-for="v in vehicles"
              :key="v.key"
              :vehicle="v"
              :recommended="v.key === recommendedKey"
              :selected="store.selectedVehicleKey === v.key"
              :comparing="store.compareKeys.includes(v.key)"
              :safety-level="allRisk.find((r) => r.key === v.key)?.risk.level"
              @select="onSelectVehicle(v.key)"
              @detail="onDetailVehicle(v.key)"
              @compare="onCompareVehicle(v.key)"
            />
          </div>
        </PanelCard>

        <div class="step2__sidebar">
          <RiskGauge
            :score="currentRisk.score"
            :level="currentRisk.level"
            :reasons="currentRisk.reasons"
            :advice="currentRisk.advice"
            :vehicle="selectedVehicle"
          />
          <SafetyScheme :risk="currentRisk" />
        </div>
      </div>

      <!-- 步骤 3：确认下单 -->
      <PanelCard
        v-else
        key="step3"
        title="第三步 · 确认运输订单"
        sub="Confirm Transport"
        height="auto"
      >
        <OrderConfirm
          :goods="store.goods"
          :vehicle="selectedVehicle"
          :price="currentPrice"
          :safe-mode="store.safeMode"
          :risk-level="currentRisk.level"
          @prev="store.setStep(2)"
          @submit="onSubmitOrder"
        />
      </PanelCard>
    </transition>

    <!-- 车辆详情 -->
    <VehicleDetailDialog
      v-model:visible="detailVisible"
      :vehicle="detailVehicle ? vehicleMap[detailVehicle] : null"
      @select="onDialogSelect"
    />

    <!-- 对比抽屉 -->
    <VehicleCompare
      v-model:visible="compareVisible"
      :vehicle-keys="store.compareKeys"
      @select="onSelectVehicle($event)"
    />

    <!-- 下单成功弹窗 -->
    <el-dialog
      v-model="successVisible"
      width="520px"
      align-center
      :show-close="false"
    >
      <div class="success-dialog">
        <div class="success-dialog__rocket">🎉</div>
        <h2>下单成功</h2>
        <p>系统已为您安排最合适的运输车辆</p>
        <div class="success-dialog__info">
          <div>
            <span>订单号</span>
            <strong class="num-font">{{ lastOrderCode }}</strong>
          </div>
          <div>
            <span>运输车辆</span>
            <strong>{{ selectedVehicle.name }}</strong>
          </div>
          <div>
            <span>车牌号</span>
            <strong class="num-font">{{ store.createdOrders.find((o) => o.code === lastOrderCode)?.plate }}</strong>
          </div>
          <div>
            <span>运输状态</span>
            <strong class="ok">已下单 · 立即取件</strong>
          </div>
        </div>
        <div class="success-dialog__actions">
          <el-button size="large" round @click="continueCreating">
            <el-icon><Plus /></el-icon>
            <span style="margin-left: 4px">继续下单</span>
          </el-button>
          <el-button size="large" round @click="goMyPlans">
            <el-icon><Collection /></el-icon>
            <span style="margin-left: 4px">查看我的方案</span>
          </el-button>
          <el-button type="primary" size="large" round @click="goTrack">
            <el-icon><Position /></el-icon>
            <span style="margin-left: 4px">查看实时位置</span>
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-head__actions {
  display: flex;
  gap: 10px;
}

.select-car {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 110px;
}

.step2 {
  display: grid;
  grid-template-columns: 1fr 360px;
  grid-template-areas:
    'ai sidebar'
    'list sidebar';
  gap: 14px;
}

.step2 > :deep(.panel-card):first-of-type {
  grid-area: list;
}

.step2__sidebar {
  grid-area: sidebar;
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: sticky;
  top: 12px;
  align-self: start;
}

.step2__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.step2__toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.step2__compare-tip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: #2c6cd4;
}

.step-enter-active,
.step-leave-active {
  transition: opacity 0.36s ease, transform 0.36s ease;
}

.step-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.step-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* 成功弹窗 */
.success-dialog {
  padding: 8px 6px;
  text-align: center;
}

.success-dialog__rocket {
  font-size: 56px;
  margin-bottom: 8px;
  animation: bounce 1.2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.success-dialog h2 {
  font-size: 22px;
  color: var(--text-title);
  letter-spacing: 1px;
}

.success-dialog > p {
  margin-top: 6px;
  font-size: 13px;
  color: var(--text-muted);
}

.success-dialog__info {
  margin: 18px 0;
  padding: 16px 18px;
  border-radius: 14px;
  background: var(--bg-soft);
  border: 1px dashed var(--border-color);
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 18px;
  text-align: left;
}

.success-dialog__info > div span {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
}

.success-dialog__info > div strong {
  display: block;
  margin-top: 4px;
  font-size: 14px;
  color: var(--text-title);
}

.success-dialog__info > div strong.ok {
  color: #2fb37a;
}

.success-dialog__actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 6px;
}

@media (max-width: 1280px) {
  .step2 {
    grid-template-columns: 1fr;
    grid-template-areas:
      'ai'
      'list'
      'sidebar';
  }
  .step2__grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 720px) {
  .step2__grid {
    grid-template-columns: 1fr;
  }
}
</style>