/**
 * 智能选车模块模拟数据
 */
import type { CargoType, Fragility, Protection, Vehicle, VehicleKey } from '@/types'

/** 货物类型展示 */
export const CARGO_TYPE_MAP: Record<
  CargoType,
  { label: string; emoji: string; color: string; tag: string }
> = {
  normal: { label: '普通包裹', emoji: '📦', color: '#7d8aa1', tag: 'info' },
  fragile: { label: '易碎品', emoji: '🍷', color: '#f4553d', tag: 'danger' },
  electronics: { label: '电子产品', emoji: '💻', color: '#4a8cf7', tag: 'primary' },
  appliance: { label: '家用电器', emoji: '🧊', color: '#55a5b3', tag: 'warning' },
  fresh: { label: '生鲜食品', emoji: '🍱', color: '#2fb37a', tag: 'success' },
  furniture: { label: '家具', emoji: '🛋️', color: '#a06633', tag: 'warning' },
  oversized: { label: '大件货物', emoji: '🏗️', color: '#5b3a1f', tag: 'info' },
  valuable: { label: '贵重物品', emoji: '💎', color: '#e8a230', tag: 'warning' },
  other: { label: '其他', emoji: '🎁', color: '#7d8aa1', tag: 'info' }
}

/** 易碎程度 */
export const FRAGILITY_MAP: Record<Fragility, { label: string; score: number; color: string }> = {
  normal: { label: '普通', score: 0, color: '#2fb37a' },
  low: { label: '低风险', score: 1, color: '#4a8cf7' },
  mid: { label: '中风险', score: 2, color: '#ffb020' },
  high: { label: '高风险', score: 3, color: '#55a5b3' },
  extreme: { label: '极易碎', score: 4, color: '#f4553d' }
}

/** 特殊保护 */
export const PROTECTION_MAP: Record<Protection, { label: string; emoji: string; desc: string }> = {
  shock: { label: '防震', emoji: '🛡️', desc: '包裹具备减震缓冲能力' },
  moisture: { label: '防潮', emoji: '💧', desc: '使用防水防潮包装材料' },
  tilt: { label: '防倾倒', emoji: '⛔️', desc: '禁止倾斜、倒置装载' },
  temp: { label: '保温', emoji: '🌡️', desc: '保持恒定温度运输' },
  space: { label: '独立空间', emoji: '🧱', desc: '独立隔间减少混装碰撞' },
  careful: { label: '轻拿轻放', emoji: '🤲', desc: '人工轻拿轻放装载' }
}

/** 虚拟起终点城市 */
export const cityOptions = [
  '成都市',
  '重庆市',
  '北京市',
  '上海市',
  '广州市',
  '深圳市',
  '杭州市',
  '南京市',
  '武汉市',
  '西安市',
  '青岛市',
  '厦门市',
  '长沙市',
  '郑州市',
  '苏州市',
  '昆明市',
  '拉萨市',
  '哈尔滨市'
]

/** 重量选项 */
export const weightOptions = [
  { label: '0.5 kg', value: 0.5 },
  { label: '1 kg', value: 1 },
  { label: '5 kg', value: 5 },
  { label: '10 kg', value: 10 },
  { label: '20 kg', value: 20 },
  { label: '50 kg+', value: 60 }
]

/** 价值选项 */
export const valueOptions = [
  { label: '≤ 500 元', value: 500 },
  { label: '1 000 元', value: 1000 },
  { label: '5 000 元', value: 5000 },
  { label: '10 000 元', value: 10000 },
  { label: '50 000 元+', value: 50000 }
]

/** 5 种虚拟车型 */
export const vehicles: Vehicle[] = [
  {
    key: 'small',
    name: '小型厢式货车',
    emoji: '🚚',
    suitFor: ['小件包裹', '普通快递', '短距离配送'],
    loadTon: 1.5,
    spaceM3: 8,
    safetyStars: 4,
    priceStart: 180,
    shockLevel: 'mid',
    independentCabin: false,
    refrigerated: false,
    special: '机动灵活，适合城市末端配送',
    description: '车身小巧灵活，可以方便地进入小区、写字楼完成末端取派。',
    gradient: 'linear-gradient(135deg, #c4e3e6 0%, #ff9a2b 100%)',
    iconColor: '#55a5b3',
    iconBg: 'rgba(40, 127, 145, 0.18)'
  },
  {
    key: 'medium',
    name: '中型厢式货车',
    emoji: '🚛',
    suitFor: ['大量普通快递', '电子产品', '家电', '中型货物'],
    loadTon: 5,
    spaceM3: 25,
    safetyStars: 5,
    priceStart: 360,
    shockLevel: 'high',
    independentCabin: false,
    refrigerated: false,
    special: '空间充足，适合中长干线',
    description: '5 吨级标准干线货车，标配气囊减震悬挂、ABS 防抱死，是大宗货物主力车型。',
    gradient: 'linear-gradient(135deg, #8fc8d0 0%, #55a5b3 60%, #ff5a1f 100%)',
    iconColor: '#fff',
    iconBg: 'linear-gradient(135deg, #8fc8d0, #55a5b3)'
  },
  {
    key: 'independent',
    name: '独立仓储运输车',
    emoji: '📦',
    suitFor: ['贵重物品', '易碎品', '精密仪器', '高价值电子产品'],
    loadTon: 3,
    spaceM3: 18,
    safetyStars: 5,
    priceStart: 520,
    shockLevel: 'high',
    independentCabin: true,
    refrigerated: false,
    special: '独立货仓，减少与其他货物混装',
    description: '全车采用隔间式独立货仓，每个仓位独立固定，全程无混装、零碰撞，适合高价值易碎品。',
    gradient: 'linear-gradient(135deg, #55a5b3 0%, #ff4d6d 100%)',
    iconColor: '#fff',
    iconBg: 'linear-gradient(135deg, #55a5b3, #ff4d6d)',
    badge: '易碎品推荐',
    badgeColor: 'linear-gradient(135deg, #ff4d6d, #f4553d)'
  },
  {
    key: 'cold',
    name: '冷链运输车',
    emoji: '❄️',
    suitFor: ['生鲜', '食品', '药品', '温度敏感货物'],
    loadTon: 4,
    spaceM3: 22,
    safetyStars: 5,
    priceStart: 680,
    shockLevel: 'high',
    independentCabin: true,
    refrigerated: true,
    tempRange: '2℃ ~ 8℃',
    special: '全程恒温，可远程温度监测',
    description: '配备独立冷机与温度监控，温差 ±1℃，支持-25℃ 冷冻与 0~8℃ 冷藏模式切换。',
    gradient: 'linear-gradient(135deg, #5fb4ff 0%, #4a8cf7 100%)',
    iconColor: '#fff',
    iconBg: 'linear-gradient(135deg, #5fb4ff, #4a8cf7)',
    badge: '生鲜推荐',
    badgeColor: 'linear-gradient(135deg, #4a8cf7, #2c6cd4)'
  },
  {
    key: 'oversized',
    name: '大件运输车',
    emoji: '🚛',
    suitFor: ['家具', '大型设备', '工业设备', '超大件货物'],
    loadTon: 10,
    spaceM3: 45,
    safetyStars: 4,
    priceStart: 900,
    shockLevel: 'mid',
    independentCabin: false,
    refrigerated: false,
    special: '加长货箱，专为大件设计',
    description: '12 米加长平板厢式车，配 4 道加强型绑带与液压尾板，最大载重 10 吨。',
    gradient: 'linear-gradient(135deg, #b06b2b 0%, #5b3a1f 100%)',
    iconColor: '#fff',
    iconBg: 'linear-gradient(135deg, #b06b2b, #5b3a1f)'
  }
]

export const vehicleMap: Record<VehicleKey, Vehicle> = vehicles.reduce(
  (acc, item) => ({ ...acc, [item.key]: item }),
  {} as Record<VehicleKey, Vehicle>
)

/** 通用安全建议文案 */
export const safetyTips = [
  '包裹之间预留 5cm 以上安全间距',
  '使用防震泡沫、气柱袋进行减震固定',
  '避免重物压在易碎品或电子设备上方',
  '运输过程中减少急刹车与剧烈颠簸',
  '装车时保持货物竖立稳定，标签朝外'
]