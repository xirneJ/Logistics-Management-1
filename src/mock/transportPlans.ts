/**
 * 用户保存的常用运输方案
 */
import type { TransportPlan } from '@/types'

export const defaultPlans: TransportPlan[] = [
  {
    id: 'plan-001',
    name: '电子产品运输',
    vehicleKey: 'independent',
    cargoType: 'electronics',
    fragility: 'high',
    weightKg: 8,
    useCount: 26,
    createTime: '2026-08-12 09:32',
    note: '笔记本电脑/相机常用方案，独立货仓 + 防震，零破损'
  },
  {
    id: 'plan-002',
    name: '普通快递',
    vehicleKey: 'small',
    cargoType: 'normal',
    fragility: 'normal',
    weightKg: 5,
    useCount: 142,
    createTime: '2026-07-05 11:18',
    note: '日常购物、小件常用，性价比高'
  },
  {
    id: 'plan-003',
    name: '生鲜运输',
    vehicleKey: 'cold',
    cargoType: 'fresh',
    fragility: 'high',
    weightKg: 10,
    useCount: 38,
    createTime: '2026-09-01 18:06',
    note: '川渝之间生鲜专线，全程 2℃~8℃ 恒温'
  }
]