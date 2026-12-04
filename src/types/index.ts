/**
 * 智联物流管理平台 - 全局类型定义
 */

/* ------------------------- 订单 ------------------------- */
export type OrderStatus = 'pending' | 'shipping' | 'delivered' | 'exception'

export interface OrderRecord {
  id: string
  customer: string
  phone: string
  goods: string
  goodsCount: number
  amount: number
  weight: string
  status: OrderStatus
  courier: string
  courierId: string
  from: string
  to: string
  createTime: string
  updateTime: string
  eta: string
  remark: string
}

/* ------------------------- 快递员 ------------------------- */
export type CourierStatus = 'delivering' | 'idle' | 'rest' | 'offline'

export interface Courier {
  id: string
  name: string
  phone: string
  phoneMask: string
  avatarBg: string
  area: string
  status: CourierStatus
  todayCount: number
  finished: number
  finishRate: number
  rating: number
  vehicle: string
  joinedAt: string
  lng: number
  lat: number
  routeFrom: string
  routeTo: string
  note: string
}

/* ------------------------- 快递查询 ------------------------- */
export interface TrackNode {
  time: string
  title: string
  desc: string
  done: boolean
  icon: 'scan' | 'truck' | 'station' | 'deliver' | 'sign'
}

export interface TrackInfo {
  code: string
  company: string
  status: string
  statusKey: OrderStatus
  current: string
  eta: string
  sender: string
  receiver: string
  weight: string
  progress: number
  nodes: TrackNode[]
}

/* ------------------------- 地图节点 ------------------------- */
export type NodeType = 'center' | 'hub' | 'station'
export type NodeStatus = 'normal' | 'busy' | 'warn'

export interface MapNode {
  id: string
  name: string
  type: NodeType
  status: NodeStatus
  lng: number
  lat: number
  vehicles: number
  orders: number
  load: number
  manager: string
  phone: string
  area: string
}

export interface MapRoute {
  from: string
  to: string
  vehicles: number
  load: number
}

/* ------------------------- 异常管理 ------------------------- */
export type ExceptionLevel = 'high' | 'medium' | 'low'
export type ExceptionStatus = 'pending' | 'processing' | 'resolved'

export interface ExceptionRecord {
  id: string
  type: string
  level: ExceptionLevel
  status: ExceptionStatus
  orderId: string
  customer: string
  courier: string
  location: string
  time: string
  desc: string
  suggestion: string
  progress: number
}

/* ------------------------- AI 智能预测 ------------------------- */
export interface PredictItem {
  orderId: string
  route: string
  eta: string
  confidence: number
  risk: number
}

export interface RouteAdvice {
  id: string
  title: string
  content: string
  gain: string
  level: 'high' | 'medium' | 'low'
  icon: string
}

export interface PeakRisk {
  id: string
  title: string
  timeRange: string
  level: 'high' | 'medium' | 'low'
  desc: string
  suggestion: string
}

/* ------------------------- 消息通知 ------------------------- */
export interface NoticeItem {
  id: string
  title: string
  desc: string
  time: string
  type: 'info' | 'warn' | 'error' | 'success'
  read: boolean
}

/* ------------------------- 客服助手 ------------------------- */
export interface ChatMessage {
  id: string
  role: 'user' | 'bot'
  content: string
  time: string
  suggestions?: string[]
  typing?: boolean
}

export interface AssistantRule {
  keywords: string[]
  answer: string
  suggestions: string[]
}

/* ------------------------- 通用 ------------------------- */
export interface StatItem {
  key: string
  label: string
  value: number
  unit: string
  compare: number
  icon: string
  gradient: string
  trend: number[]
  tip: string
}

export interface CityOrder {
  name: string
  value: number
  growth: number
}

/* ------------------------- 智能选车 ------------------------- */
export type CargoType =
  | 'normal'
  | 'fragile'
  | 'electronics'
  | 'appliance'
  | 'fresh'
  | 'furniture'
  | 'oversized'
  | 'valuable'
  | 'other'

export type Fragility = 'normal' | 'low' | 'mid' | 'high' | 'extreme'

export type Protection = 'shock' | 'moisture' | 'tilt' | 'temp' | 'space' | 'careful'

export interface GoodsForm {
  cargoType: CargoType
  weightKg: number
  volume: { length: number; width: number; height: number }
  fragility: Fragility
  valueYuan: number
  protection: Protection[]
  from: string
  to: string
}

export type VehicleKey = 'small' | 'medium' | 'independent' | 'cold' | 'oversized'

export interface Vehicle {
  key: VehicleKey
  name: string
  emoji: string
  suitFor: string[]
  loadTon: number
  spaceM3: number
  safetyStars: number
  priceStart: number
  shockLevel: 'mid' | 'high'
  independentCabin: boolean
  refrigerated: boolean
  tempRange?: string
  special: string
  description: string
  gradient: string
  badge?: string
  badgeColor?: string
  iconColor: string
  iconBg: string
}

export type RiskLevel = 'low' | 'medium' | 'high'

export interface RiskResult {
  score: number
  level: RiskLevel
  reasons: string[]
  advice: string
  recommendKey?: VehicleKey
}

export interface TransportPlan {
  id: string
  name: string
  vehicleKey: VehicleKey
  cargoType: CargoType
  fragility: Fragility
  weightKg: number
  useCount: number
  createTime: string
  note: string
}

export interface VehicleOrder {
  id: string
  code: string
  vehicle: Vehicle
  goods: GoodsForm
  risk: RiskResult
  from: string
  to: string
  estimatedHours: number
  price: number
  current: string
  status: '已下单' | '待取件' | '运输中' | '已到达'
  progress: number
  createTime: string
  safetyItems: string[]
  plate: string
}
