/**
 * 智能选车 - 风险计算与运输方案生成工具
 */
import { safetyTips } from '@/mock'
import type {
  GoodsForm,
  Protection,
  RiskResult,
  Vehicle,
  VehicleKey,
  VehicleOrder
} from '@/types'
import { FRAGILITY_MAP } from '@/mock'

/** 单公里距离成本系数（小时） */
const ROUTE_HOUR_BY_DISTANCE: Record<string, number> = {
  成都市: { 重庆市: 5, 西安市: 9, 北京市: 26, 上海市: 28, 广州市: 30, 深圳市: 31, 杭州市: 26, 南京市: 24, 武汉市: 16, 青岛市: 22, 厦门市: 25, 长沙市: 17, 郑州市: 16, 苏州市: 27, 昆明市: 13, 拉萨市: 36, 哈尔滨市: 38 } as any
}

/** 估算里程数（km） */
const ROUTE_DISTANCE: Record<string, number> = {
  '成都市-重庆市': 290,
  '成都市-上海市': 1900,
  '成都市-北京市': 1800,
  '成都市-西安市': 740,
  '成都市-广州市': 1700,
  '成都市-深圳市': 1750,
  '成都市-杭州市': 1900,
  '成都市-南京市': 1800,
  '成都市-武汉市': 1200,
  '成都市-青岛市': 1900,
  '成都市-厦门市': 1900,
  '成都市-长沙市': 1300,
  '成都市-郑州市': 1300,
  '成都市-苏州市': 1900,
  '成都市-昆明市': 870,
  '成都市-拉萨市': 2100,
  '成都市-哈尔滨市': 2800
}

/** 估算两地之间的运输小时数 */
export const estimateHours = (from: string, to: string): number => {
  if (from === to) return 2
  const key = `${from}-${to}`
  if (ROUTE_DISTANCE[key]) {
    const km = ROUTE_DISTANCE[key]
    // 平均车速 60km/h 计算
    return Math.max(3, Math.round((km / 60) * 1.2))
  }
  // 跨省无记录：按 1200km 估算
  return 22
}

/** 计算体积（升） */
export const calcVolume = (g: GoodsForm): number => {
  const { length, width, height } = g.volume
  return Math.max(0, (length * width * height) / 1000)
}

/**
 * 智能匹配推荐车型
 * 规则：
 *  - 生鲜 → cold
 *  - 贵重/易碎/电子产品 → independent
 *  - 家具/大件 → oversized
 *  - 高重量（>=50kg）→ medium / oversized
 *  - 其他 → small
 *  - 安全模式：提升独立 / 防震 / 冷链优先级
 */
export const recommendVehicle = (
  g: GoodsForm,
  safeMode: boolean
): VehicleKey => {
  let recommend: VehicleKey = 'small'

  switch (g.cargoType) {
    case 'fresh':
      recommend = 'cold'
      break
    case 'valuable':
    case 'fragile':
      recommend = 'independent'
      break
    case 'electronics':
      recommend = g.fragility === 'normal' ? 'medium' : 'independent'
      break
    case 'appliance':
      recommend = g.weightKg >= 50 ? 'oversized' : 'medium'
      break
    case 'furniture':
    case 'oversized':
      recommend = 'oversized'
      break
    default:
      recommend = g.weightKg >= 50 ? 'medium' : 'small'
  }

  if (safeMode) {
    if (recommend === 'small') recommend = 'medium'
    if (recommend === 'medium' && g.fragility !== 'normal') recommend = 'independent'
  }

  return recommend
}

/**
 * 计算破损风险指数 0~100，越高越危险
 */
export const calcRisk = (
  g: GoodsForm,
  vehicle: Vehicle,
  safeMode: boolean
): RiskResult => {
  let score = 0
  const reasons: string[] = []

  // 易碎度分 (0~40)
  const fScore = FRAGILITY_MAP[g.fragility].score
  score += fScore * 10
  if (fScore >= 3) reasons.push(`易碎程度${FRAGILITY_MAP[g.fragility].label}，破损概率上升`)

  // 重量与车辆匹配 (-10~+15)
  const loadKg = g.weightKg
  if (loadKg > vehicle.loadTon * 1000) {
    score += 18
    reasons.push(`包裹重量超过车辆载重，存在超载风险`)
  } else if (loadKg < vehicle.loadTon * 200) {
    // 车辆空间过剩，运输效率偏低
    score += 2
  } else {
    score -= 8
    reasons.push('车辆载重与包裹重量匹配良好')
  }

  // 体积 (0~15)
  const volL = calcVolume(g)
  if (volL > vehicle.spaceM3 * 800) {
    score += 14
    reasons.push(`包裹体积超出车辆可用空间`)
  } else if (volL > vehicle.spaceM3 * 500) {
    score += 6
    reasons.push(`空间利用率较高，建议谨慎装载`)
  } else {
    score -= 4
  }

  // 车辆是否独立货仓
  if (vehicle.independentCabin) {
    score -= 10
  } else if (g.fragility !== 'normal' && g.cargoType !== 'fresh') {
    score += 8
    reasons.push(`当前车型为混装车厢，易碎品/高价值货物建议独立货仓`)
  }

  // 防震
  if (vehicle.shockLevel === 'high') {
    score -= 6
  } else if (g.fragility !== 'normal') {
    score += 4
  }

  // 生鲜没冷链
  if (g.cargoType === 'fresh' && !vehicle.refrigerated) {
    score += 18
    reasons.push('生鲜食品必须使用冷链运输车')
  }

  // 价值（高价值加分）
  if (g.valueYuan >= 10000) {
    score += 4
  }

  // 防护选项降低风险
  const protectMap: Record<Protection, number> = {
    shock: 6,
    moisture: 3,
    tilt: 3,
    temp: 4,
    space: 5,
    careful: 3
  }
  let protectReduce = 0
  g.protection.forEach((p) => (protectReduce += protectMap[p]))
  score -= protectReduce
  if (protectReduce > 0) reasons.push(`已选择 ${g.protection.length} 项特殊保护，风险降低`)

  // 安全模式额外加分（偏向独立）
  if (safeMode && !vehicle.independentCabin && g.fragility !== 'normal') {
    score += 8
    reasons.push('已开启安全运输模式，但当前车型仍为混装')
  }

  score = Math.max(2, Math.min(99, Math.round(score)))

  let level: RiskResult['level'] = 'low'
  if (score >= 35) level = 'high'
  else if (score >= 18) level = 'medium'

  let advice = ''
  if (level === 'low') {
    advice = '当前配置破损风险低，可放心发车。'
  } else if (level === 'medium') {
    advice = '建议增配防震泡沫或调整装载方式以降低风险。'
  } else {
    advice = '建议更换为独立仓储车或冷链车，避免混装与挤压。'
  }

  return { score, level, reasons, advice }
}

/**
 * 计算运输价格：基础价 + 重量 + 距离 + 车型系数
 */
export const calcPrice = (
  g: GoodsForm,
  vehicle: Vehicle,
  hours: number
): number => {
  const basePrice = vehicle.priceStart
  const weightFee = Math.round(g.weightKg * 6)
  const distanceFee = Math.round(hours * 18)
  const protectionFee = g.protection.length * 12
  return basePrice + weightFee + distanceFee + protectionFee
}

/**
 * 根据车辆订单生成车辆编号
 */
const PLATE_PREFIX = ['川A', '渝A', '京A', '沪A', '粤A', '浙A', '苏A', '鄂A']
export const genPlate = (): string => {
  const prefix = PLATE_PREFIX[Math.floor(Math.random() * PLATE_PREFIX.length)]
  const num = String(Math.floor(1000 + Math.random() * 8999))
  return `${prefix}${num}`
}

export const genOrderCode = (): string => {
  const d = new Date()
  const date = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const seq = String(Math.floor(1000 + Math.random() * 8999))
  return `SC${date}${seq}`
}

/** 构造联动到「快递实时查询」可用的订单对象 */
export const buildVehicleOrder = (
  goods: GoodsForm,
  vehicle: Vehicle,
  risk: RiskResult,
  safeMode: boolean
): VehicleOrder => {
  const hours = estimateHours(goods.from, goods.to)
  const price = calcPrice(goods, vehicle, hours)
  const code = genOrderCode()
  const plate = genPlate()
  return {
    id: code,
    code,
    vehicle,
    goods,
    risk,
    from: goods.from,
    to: goods.to,
    estimatedHours: hours,
    price,
    current: `${goods.from}物流中心（已取件）`,
    status: '运输中',
    progress: 12,
    createTime: new Date().toLocaleString('zh-CN'),
    safetyItems: safeMode ? ['🛡 安全模式', ...safetyTips.slice(0, 4)] : safetyTips,
    plate
  }
}