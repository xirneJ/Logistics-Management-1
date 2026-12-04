/**
 * 智能选车 Pinia Store
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { defaultPlans } from '@/mock'
import type {
  GoodsForm,
  TransportPlan,
  VehicleKey,
  VehicleOrder
} from '@/types'

const initialGoods: GoodsForm = {
  cargoType: 'fragile',
  weightKg: 8,
  volume: { length: 60, width: 40, height: 40 },
  fragility: 'high',
  valueYuan: 5000,
  protection: ['shock', 'space'],
  from: '成都市',
  to: '重庆市'
}

export const useTransportStore = defineStore('transport', () => {
  /* ---------- 步骤状态 ---------- */
  const step = ref<1 | 2 | 3>(1)
  const setStep = (s: 1 | 2 | 3) => {
    step.value = s
  }

  /* ---------- 货物信息 ---------- */
  const goods = ref<GoodsForm>({ ...initialGoods, volume: { ...initialGoods.volume }, protection: [...initialGoods.protection] })
  const updateGoods = (patch: Partial<GoodsForm>) => {
    goods.value = { ...goods.value, ...patch }
  }
  const setGoods = (next: GoodsForm) => {
    goods.value = {
      ...next,
      volume: { ...next.volume },
      protection: [...next.protection]
    }
  }

  /* ---------- 车辆选择 ---------- */
  const selectedVehicleKey = ref<VehicleKey | null>(null)
  const selectVehicle = (key: VehicleKey) => {
    selectedVehicleKey.value = key
  }

  /* ---------- 对比 ---------- */
  const compareKeys = ref<VehicleKey[]>([])
  const toggleCompare = (key: VehicleKey) => {
    const idx = compareKeys.value.indexOf(key)
    if (idx >= 0) {
      compareKeys.value.splice(idx, 1)
    } else {
      if (compareKeys.value.length >= 3) {
        compareKeys.value.shift()
      }
      compareKeys.value.push(key)
    }
  }
  const clearCompare = () => (compareKeys.value = [])

  /* ---------- 安全模式 ---------- */
  const safeMode = ref(true)
  const toggleSafeMode = () => (safeMode.value = !safeMode.value)

  /* ---------- 已创建的订单（联动到查询） ---------- */
  const createdOrders = ref<VehicleOrder[]>([])
  const addCreatedOrder = (order: VehicleOrder) => {
    createdOrders.value.unshift(order)
    if (createdOrders.value.length > 8) createdOrders.value.pop()
  }

  /* ---------- 我的运输方案 ---------- */
  const savedPlans = ref<TransportPlan[]>(defaultPlans.map((p) => ({ ...p })))
  const savePlan = (plan: Omit<TransportPlan, 'id' | 'useCount' | 'createTime'>) => {
    savedPlans.value.unshift({
      ...plan,
      id: `plan-${Date.now()}`,
      useCount: 1,
      createTime: new Date().toLocaleString('zh-CN')
    })
  }
  const incrementPlanUse = (id: string) => {
    const target = savedPlans.value.find((p) => p.id === id)
    if (target) target.useCount += 1
  }
  const removePlan = (id: string) => {
    savedPlans.value = savedPlans.value.filter((p) => p.id !== id)
  }

  /* ---------- 衍生 ---------- */
  const filled = computed(() => {
    const g = goods.value
    return (
      !!g.cargoType &&
      g.weightKg > 0 &&
      g.volume.length > 0 &&
      g.volume.width > 0 &&
      g.volume.height > 0 &&
      !!g.from &&
      !!g.to
    )
  })

  const reset = () => {
    step.value = 1
    goods.value = {
      ...initialGoods,
      volume: { ...initialGoods.volume },
      protection: [...initialGoods.protection]
    }
    selectedVehicleKey.value = null
    compareKeys.value = []
  }

  return {
    step,
    setStep,
    goods,
    updateGoods,
    setGoods,
    selectedVehicleKey,
    selectVehicle,
    compareKeys,
    toggleCompare,
    clearCompare,
    safeMode,
    toggleSafeMode,
    createdOrders,
    addCreatedOrder,
    savedPlans,
    savePlan,
    incrementPlanUse,
    removePlan,
    filled,
    reset
  }
})