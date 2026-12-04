/**
 * 银犁冷链智脑 - 冷链业务实体类型定义（统一模拟数据模型）
 * 所有编号稳定，订单/批次/库存/任务/异常之间保持关联一致。
 */

/* ------------------------- 基础枚举 ------------------------- */
export type TempZone = 'cold' | 'frozen' | 'deep' | 'constant' | 'normal'

export const tempZoneLabel: Record<string, string> = {
  cold: '冷藏 0~4℃',
  frozen: '冷冻 -18℃',
  deep: '深冷 -25℃',
  constant: '恒温 10~15℃',
  normal: '常温'
}

export const tempZoneShort: Record<string, string> = {
  cold: '冷藏',
  frozen: '冷冻',
  deep: '深冷',
  constant: '恒温',
  normal: '常温'
}

/* ------------------------- 仓库 ------------------------- */
export interface Warehouse {
  id: string
  name: string
  city: string
  address: string
  capacityPallets: number
  usedPallets: number
  tempZones: TempZone[]
  docks: number
  manager: string
  phone: string
  util: number
  inboundPending: number
  outboundPending: number
  pickingProgress: number
  alerts: number
  nearExpiryBatches: number
  powerKwh: number
}

/* ------------------------- 客户 ------------------------- */
export interface Customer {
  id: string
  name: string
  contact: string
  phone: string
  serviceType: string
  cooperation: '合作中' | '暂停' | '洽谈中'
  level: 'A' | 'B' | 'C'
  address: string
  orderCount: number
}

/* ------------------------- 商品 ------------------------- */
export interface GoodsItem {
  id: string
  code: string
  name: string
  category: string
  unit: string
  tempZone: TempZone
  shelfDays: number
  valuePerKg: number
}

/* ------------------------- 订单 ------------------------- */
export type ColdOrderStatus =
  | '待审核' | '已审核' | '拣货中' | '待出库' | '运输中' | '已签收' | '已取消'

export interface ColdOrder {
  id: string
  customerId: string
  goodsId: string
  goodsName: string
  category: string
  weightKg: number
  volumeM3: number
  quantity: number
  unit: string
  tempZone: TempZone
  createTime: string
  appointTime: string
  warehouseId: string
  status: ColdOrderStatus
  deliveryStatus: '未分配' | '已排车' | '配送中' | '已送达'
  amount: number
  urgency: '普件' | '加急' | '当日达'
  remark: string
  batchIds: string[]
}

/* ------------------------- 库存 ------------------------- */
export type StockStatus = 'normal' | 'low' | 'near-expiry' | 'abnormal'

export interface StockRecord {
  id: string
  goodsId: string
  goodsName: string
  batchId: string
  warehouseId: string
  zone: string
  slot: string
  available: number
  locked: number
  unit: string
  tempZone: TempZone
  expireDate: string
  status: StockStatus
}

export interface StockChangeLog {
  id: string
  stockId: string
  goodsName: string
  delta: number
  reason: string
  operator: string
  time: string
}

/* ------------------------- 批次 ------------------------- */
export interface Batch {
  id: string
  goodsId: string
  goodsName: string
  inboundTime: string
  produceDate: string
  shelfLife: number
  warehouseId: string
  quantity: number
  tempZone: TempZone
  orderIds: string[]
  status: '在库' | '部分出库' | '已出库'
}

export interface BatchFlowNode {
  time: string
  title: string
  desc: string
}

/* ------------------------- 库位 ------------------------- */
export interface SlotInfo {
  code: string
  zone: string
  status: 'empty' | 'occupied' | 'near-expiry' | 'abnormal'
  goodsName?: string
  batchId?: string
  quantity?: number
  tempZone?: TempZone
}

/* ------------------------- 出入库作业 ------------------------- */
export type InboundStatus = '待到货' | '到货登记' | '入库确认' | '上架完成'
export type OutboundStatus = '待拣货' | '拣货中' | '复核完成' | '装车完成'

export interface WorkOrder {
  id: string
  type: 'inbound' | 'outbound'
  orderId: string
  goodsName: string
  weightKg: number
  operator: string
  appointTime: string
  status: string
  tempZone: TempZone
  warehouseId: string
}

/* ------------------------- 月台预约 ------------------------- */
export interface DockAppointment {
  id: string
  dockNo: string
  plate: string
  start: string // HH:mm
  durationH: number
  workType: '卸货入库' | '装车出库'
  status: '待到达' | '装卸中' | '已完成'
  customer: string
  waitMin: number
}

/* ------------------------- 车辆 ------------------------- */
export type FleetStatus = 'idle' | 'delivering' | 'maintenance' | 'abnormal'

export interface FleetVehicle {
  id: string
  plate: string
  model: string
  loadTon: number
  volumeM3: number
  tempRange: string
  energy: '柴油' | '新能源'
  status: FleetStatus
  warehouseId: string
  currentTask: string
  mileageKm: number
  driverId: string
  maintenanceNote: string
}

/* ------------------------- 配送员 ------------------------- */
export interface Driver {
  id: string
  name: string
  workNo: string
  phone: string
  area: string
  vehicleId: string
  todayCount: number
  finished: number
  status: '配送中' | '待命' | '休息'
  rating: number
}

/* ------------------------- 运输线路 ------------------------- */
export interface TransportRoute {
  id: string
  from: string
  via: string[]
  to: string
  distanceKm: number
  hours: number
  status: '畅通' | '缓行' | '施工'
  coldChain: boolean
}

/* ------------------------- 配送任务 ------------------------- */
export type TaskStatus = '待分配' | '待执行' | '配送中' | '已签收' | '已取消'

export interface DeliveryTask {
  id: string
  orderId: string
  vehicleId: string
  driverId: string
  from: string
  to: string
  eta: string
  status: TaskStatus
  tempZone: TempZone
  progress: number
  createTime: string
}

/* ------------------------- 温控记录 ------------------------- */
export interface TempPoint {
  time: string
  temp: number
  abnormal: boolean
}

export interface TempRecord {
  id: string
  targetType: 'order' | 'batch' | 'vehicle'
  targetId: string
  tempZone: TempZone
  min: number
  max: number
  points: TempPoint[]
  abnormalCount: number
}

/* ------------------------- 能源与设备 ------------------------- */
export interface EnergyDevice {
  id: string
  name: string
  type: '制冷机组' | '冷凝机组' | '冷风机' | '储能机组'
  warehouseId: string
  powerKw: number
  status: '运行中' | '待机' | '异常'
  runHours: number
  todayKwh: number
  cop: number
}

export interface EnergyTip {
  id: string
  title: string
  target: string
  reason: string
  advice: string
  benefit: string
  status: '待处理' | '已处理'
  time: string
}

/* ------------------------- 异常事件 ------------------------- */
export type ExceptionType =
  | '配送延迟' | '温控超限' | '库存差异' | '车辆故障'
  | '月台等待超时' | '订单信息异常' | '仓储作业异常' | '能源消耗异常'

export type HandleStep = '发现异常' | '风险评估' | '生成建议' | '人工确认' | '执行处理' | '记录结果'

export interface HandleLog {
  time: string
  step: HandleStep | '完成关闭'
  operator: string
  note: string
}

export interface ColdException {
  id: string
  type: ExceptionType
  level: 'high' | 'medium' | 'low'
  orderId?: string
  batchId?: string
  vehicleId?: string
  warehouseId?: string
  time: string
  status: '待处理' | '处理中' | '已关闭'
  owner: string
  desc: string
  suggestion: string
  logs: HandleLog[]
}

/* ------------------------- 客户服务 ------------------------- */
export interface PickupAppointment {
  id: string
  customerId: string
  warehouseId: string
  time: string
  goods: string
  quantity: number
  method: '自提' | '送货'
  status: '待确认' | '已确认' | '已完成' | '已取消'
}

export interface Receipt {
  id: string
  orderId: string
  taskId: string
  signTime: string
  signer: string
  status: '已签收' | '待签收' | '异常签收'
  tempOk: boolean
}

export interface ServiceRating {
  id: string
  orderId: string
  customerId: string
  score: number
  tags: string[]
  content: string
  time: string
}

/* ------------------------- 追溯报告 ------------------------- */
export interface TraceReport {
  batchId: string
  goodsName: string
  tempSummary: { min: number; max: number; avg: number; abnormalTimes: number }
  nodes: BatchFlowNode[]
  signStatus: string
}
