/**
 * 银犁冷链智脑 - 统一模拟数据集（演示数据）
 * 说明：全部数据为演示用途虚拟生成，不含任何真实企业、人员与联系方式。
 * 日期以运行当天为锚点动态生成，保证演示时效性。
 */
import type {
  Warehouse, Customer, GoodsItem, ColdOrder, StockRecord, Batch, SlotInfo,
  WorkOrder, DockAppointment, FleetVehicle, Driver, TransportRoute, DeliveryTask,
  TempRecord, EnergyDevice, EnergyTip, ColdException, PickupAppointment, Receipt,
  ServiceRating, TempPoint, TempZone
} from '@/types/coldchain'

/* ------------------------- 日期工具 ------------------------- */
const now = new Date()
const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fmtMin = (d: Date) =>
  `${fmt(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
/** 相对今天偏移 offset 天、指定时刻 */
export const dayAt = (offset: number, hh = 9, mm = 0) => {
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  d.setHours(hh, mm, 0, 0)
  return fmtMin(d)
}
export const dateOnly = (offset: number) => {
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  return fmt(d)
}
/** 稳定伪随机（演示曲线生成） */
const rnd = (seed: number) => Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1

/* ------------------------- 仓库 ------------------------- */
export const warehouses: Warehouse[] = [
  { id: 'WH-CD01', name: '银犁冷链中心仓', city: '成都', address: '青白江区物流大道 88 号', capacityPallets: 12000, usedPallets: 10180, tempZones: ['cold', 'frozen', 'deep', 'constant'], docks: 12, manager: '周明远', phone: '028-8765****', util: 84.8, inboundPending: 6, outboundPending: 9, pickingProgress: 72, alerts: 2, nearExpiryBatches: 3, powerKwh: 18600 },
  { id: 'WH-CD02', name: '龙泉食材分拨仓', city: '成都', address: '龙泉驿区食品工业园 6 号', capacityPallets: 6800, usedPallets: 5030, tempZones: ['cold', 'frozen', 'normal'], docks: 8, manager: '陈雪', phone: '028-8521****', util: 74.0, inboundPending: 3, outboundPending: 5, pickingProgress: 64, alerts: 1, nearExpiryBatches: 5, powerKwh: 9800 },
  { id: 'WH-MY01', name: '绵阳冷链仓', city: '绵阳', address: '涪城区高新区仓储二路', capacityPallets: 4500, usedPallets: 3120, tempZones: ['cold', 'frozen'], docks: 6, manager: '刘志强', phone: '0816-233****', util: 69.3, inboundPending: 2, outboundPending: 3, pickingProgress: 81, alerts: 0, nearExpiryBatches: 2, powerKwh: 6200 },
  { id: 'WH-LZ01', name: '泸州港冷链仓', city: '泸州', address: '江阳区港口经济区 A-12', capacityPallets: 5200, usedPallets: 3320, tempZones: ['frozen', 'deep', 'cold'], docks: 6, manager: '赵青蓝', phone: '0830-360****', util: 63.8, inboundPending: 4, outboundPending: 2, pickingProgress: 55, alerts: 1, nearExpiryBatches: 1, powerKwh: 7400 },
  { id: 'WH-KM01', name: '昆明高原冷链仓', city: '昆明', address: '呈贡区物流片区 3 号库', capacityPallets: 5800, usedPallets: 4470, tempZones: ['cold', 'constant', 'frozen'], docks: 7, manager: '杨思远', phone: '0871-652****', util: 77.1, inboundPending: 2, outboundPending: 4, pickingProgress: 68, alerts: 1, nearExpiryBatches: 4, powerKwh: 8900 }
]

/* ------------------------- 商品 ------------------------- */
export const goodsList: GoodsItem[] = [
  { id: 'G-001', code: 'SP-RP01', name: '冷鲜猪后腿肉', category: '冷鲜肉', unit: 'kg', tempZone: 'cold', shelfDays: 7, valuePerKg: 32 },
  { id: 'G-002', code: 'SP-CK01', name: '冰鲜鸡胸肉', category: '禽类', unit: 'kg', tempZone: 'cold', shelfDays: 5, valuePerKg: 24 },
  { id: 'G-003', code: 'SP-SF01', name: '冰鲜三文鱼', category: '水产', unit: 'kg', tempZone: 'cold', shelfDays: 3, valuePerKg: 96 },
  { id: 'G-004', code: 'SP-RX01', name: '冻南美白虾仁', category: '水产', unit: 'kg', tempZone: 'frozen', shelfDays: 365, valuePerKg: 58 },
  { id: 'G-005', code: 'SP-NJ01', name: '内蒙古牛腱肉', category: '冷冻肉类', unit: 'kg', tempZone: 'frozen', shelfDays: 540, valuePerKg: 76 },
  { id: 'G-006', code: 'DP-SN01', name: '鲜牛乳(巴氏)', category: '乳制品', unit: '箱', tempZone: 'cold', shelfDays: 6, valuePerKg: 18 },
  { id: 'G-007', code: 'DP-YN01', name: '高原酸奶', category: '乳制品', unit: '箱', tempZone: 'cold', shelfDays: 21, valuePerKg: 22 },
  { id: 'G-008', code: 'SC-YC01', name: '云南高山叶菜', category: '蔬果', unit: '筐', tempZone: 'cold', shelfDays: 4, valuePerKg: 9 },
  { id: 'G-009', code: 'SP-DZ01', name: '卤香豆制品', category: '加工食品', unit: 'kg', tempZone: 'cold', shelfDays: 4, valuePerKg: 16 },
  { id: 'G-010', code: 'LJ-BQL01', name: '香草冰淇淋', category: '冷冻甜品', unit: '箱', tempZone: 'deep', shelfDays: 720, valuePerKg: 42 },
  { id: 'G-011', code: 'DP-SD01', name: '三全水饺(冻)', category: '冷冻面点', unit: '箱', tempZone: 'frozen', shelfDays: 365, valuePerKg: 20 },
  { id: 'G-012', code: 'GX-QL01', name: '青稞粗粮礼盒', category: '常温食品', unit: '箱', tempZone: 'normal', shelfDays: 270, valuePerKg: 15 }
]

/* ------------------------- 客户 ------------------------- */
export const customers: Customer[] = [
  { id: 'CU-001', name: '蜀鲜源生鲜连锁', contact: '王经理', phone: '138-****-2201', serviceType: '城市仓配+门店直送', cooperation: '合作中', level: 'A', address: '成都市武侯区', orderCount: 326 },
  { id: 'CU-002', name: '眉山蜀味坊食品', contact: '李主管', phone: '139-****-3345', serviceType: '原料冷链入仓', cooperation: '合作中', level: 'B', address: '眉山市东坡区', orderCount: 118 },
  { id: 'CU-003', name: '重庆火锅印象集团', contact: '张总', phone: '137-****-8890', serviceType: '干线冷链运输', cooperation: '合作中', level: 'A', address: '重庆市江北区', orderCount: 204 },
  { id: 'CU-004', name: '昆明花厨餐饮', contact: '赵店长', phone: '136-****-4567', serviceType: '多温区共配', cooperation: '合作中', level: 'B', address: '昆明市五华区', orderCount: 96 },
  { id: 'CU-005', name: '绵州豆制品厂', contact: '刘厂长', phone: '135-****-7789', serviceType: '成品入仓+分拨', cooperation: '合作中', level: 'B', address: '绵阳市涪城区', orderCount: 87 },
  { id: 'CU-006', name: '雪原乳业西南分部', contact: '陈经理', phone: '133-****-9902', serviceType: '乳制品仓配一体', cooperation: '合作中', level: 'A', address: '成都市新都区', orderCount: 265 },
  { id: 'CU-007', name: '贵州山珍优选', contact: '杨经理', phone: '132-****-6612', serviceType: '冷链运输(洽谈)', cooperation: '洽谈中', level: 'C', address: '贵阳市观山湖区', orderCount: 0 },
  { id: 'CU-008', name: '港联国际餐饮', contact: '黄总监', phone: '131-****-5508', serviceType: '进口冻品分销', cooperation: '暂停', level: 'C', address: '泸州市江阳区', orderCount: 12 }
]

/* ------------------------- 订单 ------------------------- */
export const coldOrders: ColdOrder[] = [
  { id: 'CO2610-001', customerId: 'CU-001', goodsId: 'G-001', goodsName: '冷鲜猪后腿肉', category: '冷鲜肉', weightKg: 1200, volumeM3: 3.2, quantity: 1200, unit: 'kg', tempZone: 'cold', createTime: dayAt(-2, 9, 20), appointTime: dayAt(0, 14, 0), warehouseId: 'WH-CD01', status: '运输中', deliveryStatus: '配送中', amount: 38400, urgency: '当日达', remark: '门店直送，需 0~4℃ 全程温控', batchIds: ['B2610-001'] },
  { id: 'CO2610-002', customerId: 'CU-003', goodsId: 'G-005', goodsName: '内蒙古牛腱肉', category: '冷冻肉类', weightKg: 3600, volumeM3: 6.8, quantity: 3600, unit: 'kg', tempZone: 'frozen', createTime: dayAt(-3, 10, 5), appointTime: dayAt(1, 8, 0), warehouseId: 'WH-LZ01', status: '运输中', deliveryStatus: '已排车', amount: 273600, urgency: '普件', remark: '干线运输经宜宾中转', batchIds: ['B2610-003'] },
  { id: 'CO2610-003', customerId: 'CU-002', goodsId: 'G-004', goodsName: '冻南美白虾仁', category: '水产', weightKg: 800, volumeM3: 2.1, quantity: 800, unit: 'kg', tempZone: 'frozen', createTime: dayAt(-1, 11, 40), appointTime: dayAt(0, 16, 30), warehouseId: 'WH-CD02', status: '待出库', deliveryStatus: '未分配', amount: 46400, urgency: '加急', remark: '客户自提，复核后放行', batchIds: ['B2610-004'] },
  { id: 'CO2610-004', customerId: 'CU-006', goodsId: 'G-006', goodsName: '鲜牛乳(巴氏)', category: '乳制品', weightKg: 2400, volumeM3: 4.5, quantity: 2400, unit: '箱', tempZone: 'cold', createTime: dayAt(-1, 14, 10), appointTime: dayAt(0, 7, 30), warehouseId: 'WH-CD01', status: '已签收', deliveryStatus: '已送达', amount: 43200, urgency: '当日达', remark: '晨配 06:00 发车，全程 2~4℃', batchIds: ['B2610-002'] },
  { id: 'CO2610-005', customerId: 'CU-004', goodsId: 'G-008', goodsName: '云南高山叶菜', category: '蔬果', weightKg: 600, volumeM3: 3.6, quantity: 600, unit: '筐', tempZone: 'cold', createTime: dayAt(0, 8, 15), appointTime: dayAt(1, 10, 0), warehouseId: 'WH-KM01', status: '拣货中', deliveryStatus: '未分配', amount: 5400, urgency: '普件', remark: '高原仓直发，注意预冷', batchIds: ['B2610-006'] },
  { id: 'CO2610-006', customerId: 'CU-001', goodsId: 'G-003', goodsName: '冰鲜三文鱼', category: '水产', weightKg: 150, volumeM3: 0.5, quantity: 150, unit: 'kg', tempZone: 'cold', createTime: dayAt(0, 9, 45), appointTime: dayAt(0, 17, 0), warehouseId: 'WH-CD01', status: '待审核', deliveryStatus: '未分配', amount: 14400, urgency: '加急', remark: '高价值货品，需独立温区', batchIds: [] },
  { id: 'CO2610-007', customerId: 'CU-005', goodsId: 'G-009', goodsName: '卤香豆制品', category: '加工食品', weightKg: 500, volumeM3: 1.8, quantity: 500, unit: 'kg', tempZone: 'cold', createTime: dayAt(0, 10, 20), appointTime: dayAt(1, 9, 0), warehouseId: 'WH-MY01', status: '已审核', deliveryStatus: '未分配', amount: 8000, urgency: '普件', remark: '出库后 4 小时内送达', batchIds: ['B2610-005'] },
  { id: 'CO2610-008', customerId: 'CU-003', goodsId: 'G-010', goodsName: '香草冰淇淋', category: '冷冻甜品', weightKg: 900, volumeM3: 2.4, quantity: 900, unit: 'kg', tempZone: 'deep', createTime: dayAt(-4, 15, 30), appointTime: dayAt(-1, 12, 0), warehouseId: 'WH-LZ01', status: '已签收', deliveryStatus: '已送达', amount: 37800, urgency: '普件', remark: '深冷 -25℃ 专车', batchIds: ['B2610-007'] },
  { id: 'CO2610-009', customerId: 'CU-004', goodsId: 'G-007', goodsName: '高原酸奶', category: '乳制品', weightKg: 700, volumeM3: 2.2, quantity: 700, unit: '箱', tempZone: 'cold', createTime: dayAt(0, 11, 5), appointTime: dayAt(2, 15, 0), warehouseId: 'WH-KM01', status: '待审核', deliveryStatus: '未分配', amount: 15400, urgency: '普件', remark: '搭配叶菜同车共配', batchIds: [] },
  { id: 'CO2610-010', customerId: 'CU-001', goodsId: 'G-011', goodsName: '三全水饺(冻)', category: '冷冻面点', weightKg: 1100, volumeM3: 2.9, quantity: 1100, unit: '箱', tempZone: 'frozen', createTime: dayAt(-1, 16, 40), appointTime: dayAt(0, 15, 0), warehouseId: 'WH-CD02', status: '运输中', deliveryStatus: '配送中', amount: 22000, urgency: '当日达', remark: '门店补货订单', batchIds: ['B2610-004'] },
  { id: 'CO2610-011', customerId: 'CU-008', goodsId: 'G-005', goodsName: '内蒙古牛腱肉', category: '冷冻肉类', weightKg: 500, volumeM3: 1.2, quantity: 500, unit: 'kg', tempZone: 'frozen', createTime: dayAt(-6, 9, 0), appointTime: dayAt(-3, 10, 0), warehouseId: 'WH-LZ01', status: '已取消', deliveryStatus: '未分配', amount: 38000, urgency: '普件', remark: '客户暂停合作，订单取消', batchIds: [] },
  { id: 'CO2610-012', customerId: 'CU-006', goodsId: 'G-006', goodsName: '鲜牛乳(巴氏)', category: '乳制品', weightKg: 2000, volumeM3: 3.8, quantity: 2000, unit: '箱', tempZone: 'cold', createTime: dayAt(-1, 13, 0), appointTime: dayAt(1, 7, 30), warehouseId: 'WH-CD01', status: '待出库', deliveryStatus: '未分配', amount: 36000, urgency: '当日达', remark: '明晨配送，装车前预冷 30 分钟', batchIds: ['B2610-002'] },
  { id: 'CO2610-013', customerId: 'CU-002', goodsId: 'G-001', goodsName: '冷鲜猪后腿肉', category: '冷鲜肉', weightKg: 850, volumeM3: 2.3, quantity: 850, unit: 'kg', tempZone: 'cold', createTime: dayAt(0, 8, 50), appointTime: dayAt(1, 11, 0), warehouseId: 'WH-CD02', status: '已审核', deliveryStatus: '未分配', amount: 27200, urgency: '加急', remark: '排酸肉，温控 0~2℃ 加严', batchIds: ['B2610-001'] },
  { id: 'CO2610-014', customerId: 'CU-005', goodsId: 'G-012', goodsName: '青稞粗粮礼盒', category: '常温食品', weightKg: 400, volumeM3: 1.6, quantity: 400, unit: '箱', tempZone: 'normal', createTime: dayAt(-2, 10, 30), appointTime: dayAt(0, 10, 0), warehouseId: 'WH-MY01', status: '已签收', deliveryStatus: '已送达', amount: 6000, urgency: '普件', remark: '常温区共配', batchIds: ['B2610-008'] }
]

/* ------------------------- 批次 ------------------------- */
export const batches: Batch[] = [
  { id: 'B2610-001', goodsId: 'G-001', goodsName: '冷鲜猪后腿肉', inboundTime: dayAt(-3, 8, 30), produceDate: dateOnly(-4), shelfLife: 7, warehouseId: 'WH-CD01', quantity: 2400, tempZone: 'cold', orderIds: ['CO2610-001', 'CO2610-013'], status: '部分出库' },
  { id: 'B2610-002', goodsId: 'G-006', goodsName: '鲜牛乳(巴氏)', inboundTime: dayAt(-1, 6, 40), produceDate: dateOnly(-1), shelfLife: 6, warehouseId: 'WH-CD01', quantity: 4600, tempZone: 'cold', orderIds: ['CO2610-004', 'CO2610-012'], status: '部分出库' },
  { id: 'B2610-003', goodsId: 'G-005', goodsName: '内蒙古牛腱肉', inboundTime: dayAt(-8, 9, 10), produceDate: dateOnly(-30), shelfLife: 540, warehouseId: 'WH-LZ01', quantity: 5200, tempZone: 'frozen', orderIds: ['CO2610-002'], status: '部分出库' },
  { id: 'B2610-004', goodsId: 'G-004', goodsName: '冻南美白虾仁', inboundTime: dayAt(-5, 14, 20), produceDate: dateOnly(-60), shelfLife: 365, warehouseId: 'WH-CD02', quantity: 1900, tempZone: 'frozen', orderIds: ['CO2610-003', 'CO2610-010'], status: '在库' },
  { id: 'B2610-005', goodsId: 'G-009', goodsName: '卤香豆制品', inboundTime: dayAt(-2, 10, 15), produceDate: dateOnly(-2), shelfLife: 4, warehouseId: 'WH-MY01', quantity: 500, tempZone: 'cold', orderIds: ['CO2610-007'], status: '在库' },
  { id: 'B2610-006', goodsId: 'G-008', goodsName: '云南高山叶菜', inboundTime: dayAt(-1, 7, 50), produceDate: dateOnly(-1), shelfLife: 4, warehouseId: 'WH-KM01', quantity: 600, tempZone: 'cold', orderIds: ['CO2610-005'], status: '在库' },
  { id: 'B2610-007', goodsId: 'G-010', goodsName: '香草冰淇淋', inboundTime: dayAt(-12, 11, 0), produceDate: dateOnly(-40), shelfLife: 720, warehouseId: 'WH-LZ01', quantity: 900, tempZone: 'deep', orderIds: ['CO2610-008'], status: '已出库' },
  { id: 'B2610-008', goodsId: 'G-012', goodsName: '青稞粗粮礼盒', inboundTime: dayAt(-6, 13, 30), produceDate: dateOnly(-20), shelfLife: 270, warehouseId: 'WH-MY01', quantity: 400, tempZone: 'normal', orderIds: ['CO2610-014'], status: '已出库' },
  { id: 'B2610-009', goodsId: 'G-003', goodsName: '冰鲜三文鱼', inboundTime: dayAt(0, 6, 20), produceDate: dateOnly(0), shelfLife: 3, warehouseId: 'WH-CD01', quantity: 260, tempZone: 'cold', orderIds: [], status: '在库' },
  { id: 'B2610-010', goodsId: 'G-007', goodsName: '高原酸奶', inboundTime: dayAt(-4, 15, 10), produceDate: dateOnly(-5), shelfLife: 21, warehouseId: 'WH-KM01', quantity: 1400, tempZone: 'cold', orderIds: ['CO2610-009'], status: '在库' }
]

/* ------------------------- 库存 ------------------------- */
export const stocks: StockRecord[] = [
  { id: 'ST-001', goodsId: 'G-001', goodsName: '冷鲜猪后腿肉', batchId: 'B2610-001', warehouseId: 'WH-CD01', zone: '冷藏A区', slot: 'A-01-03', available: 350, locked: 120, unit: 'kg', tempZone: 'cold', expireDate: dateOnly(3), status: 'normal' },
  { id: 'ST-002', goodsId: 'G-006', goodsName: '鲜牛乳(巴氏)', batchId: 'B2610-002', warehouseId: 'WH-CD01', zone: '冷藏B区', slot: 'B-02-01', available: 200, locked: 2000, unit: '箱', tempZone: 'cold', expireDate: dateOnly(5), status: 'low' },
  { id: 'ST-003', goodsId: 'G-005', goodsName: '内蒙古牛腱肉', batchId: 'B2610-003', warehouseId: 'WH-LZ01', zone: '冷冻C区', slot: 'C-05-02', available: 1600, locked: 3600, unit: 'kg', tempZone: 'frozen', expireDate: dateOnly(510), status: 'normal' },
  { id: 'ST-004', goodsId: 'G-004', goodsName: '冻南美白虾仁', batchId: 'B2610-004', warehouseId: 'WH-CD02', zone: '冷冻A区', slot: 'A-03-04', available: 1100, locked: 800, unit: 'kg', tempZone: 'frozen', expireDate: dateOnly(305), status: 'normal' },
  { id: 'ST-005', goodsId: 'G-009', goodsName: '卤香豆制品', batchId: 'B2610-005', warehouseId: 'WH-MY01', zone: '冷藏A区', slot: 'A-01-01', available: 500, locked: 0, unit: 'kg', tempZone: 'cold', expireDate: dateOnly(2), status: 'near-expiry' },
  { id: 'ST-006', goodsId: 'G-008', goodsName: '云南高山叶菜', batchId: 'B2610-006', warehouseId: 'WH-KM01', zone: '冷藏A区', slot: 'A-02-03', available: 600, locked: 0, unit: '筐', tempZone: 'cold', expireDate: dateOnly(3), status: 'near-expiry' },
  { id: 'ST-007', goodsId: 'G-010', goodsName: '香草冰淇淋', batchId: 'B2610-007', warehouseId: 'WH-LZ01', zone: '深冷A区', slot: 'D-01-02', available: 0, locked: 0, unit: 'kg', tempZone: 'deep', expireDate: dateOnly(680), status: 'abnormal' },
  { id: 'ST-008', goodsId: 'G-012', goodsName: '青稞粗粮礼盒', batchId: 'B2610-008', warehouseId: 'WH-MY01', zone: '常温A区', slot: 'N-01-05', available: 0, locked: 0, unit: '箱', tempZone: 'normal', expireDate: dateOnly(250), status: 'abnormal' },
  { id: 'ST-009', goodsId: 'G-003', goodsName: '冰鲜三文鱼', batchId: 'B2610-009', warehouseId: 'WH-CD01', zone: '冷藏C区', slot: 'C-01-02', available: 260, locked: 150, unit: 'kg', tempZone: 'cold', expireDate: dateOnly(3), status: 'normal' },
  { id: 'ST-010', goodsId: 'G-007', goodsName: '高原酸奶', batchId: 'B2610-010', warehouseId: 'WH-KM01', zone: '冷藏B区', slot: 'B-01-04', available: 1400, locked: 700, unit: '箱', tempZone: 'cold', expireDate: dateOnly(16), status: 'normal' },
  { id: 'ST-011', goodsId: 'G-002', goodsName: '冰鲜鸡胸肉', batchId: 'B2610-011', warehouseId: 'WH-CD02', zone: '冷藏A区', slot: 'A-01-06', available: 60, locked: 40, unit: 'kg', tempZone: 'cold', expireDate: dateOnly(2), status: 'low' },
  { id: 'ST-012', goodsId: 'G-011', goodsName: '三全水饺(冻)', batchId: 'B2610-012', warehouseId: 'WH-CD02', zone: '冷冻B区', slot: 'B-04-01', available: 800, locked: 1100, unit: '箱', tempZone: 'frozen', expireDate: dateOnly(300), status: 'normal' }
]
// 补充批次引用的库存批次
batches.push(
  { id: 'B2610-011', goodsId: 'G-002', goodsName: '冰鲜鸡胸肉', inboundTime: dayAt(-3, 9, 30), produceDate: dateOnly(-3), shelfLife: 5, warehouseId: 'WH-CD02', quantity: 100, tempZone: 'cold', orderIds: [], status: '在库' },
  { id: 'B2610-012', goodsId: 'G-011', goodsName: '三全水饺(冻)', inboundTime: dayAt(-7, 16, 0), produceDate: dateOnly(-45), shelfLife: 365, warehouseId: 'WH-CD02', quantity: 1900, tempZone: 'frozen', orderIds: ['CO2610-010'], status: '部分出库' }
)

/* ------------------------- 库位（程序化生成） ------------------------- */
export const slots: SlotInfo[] = (() => {
  const list: SlotInfo[] = []
  const zones = ['A', 'B', 'C']
  zones.forEach((z, zi) => {
    for (let r = 1; r <= 4; r++) {
      for (let c = 1; c <= 6; c++) {
        const code = `${z}-0${r}-0${c}`
        const seed = zi * 100 + r * 10 + c
        const p = rnd(seed)
        let s: SlotInfo = { code, zone: `${z}区`, status: 'empty' }
        if (p > 0.72) {
          const st = stocks[Math.floor(rnd(seed + 7) * stocks.length)]
          s = { code, zone: `${z}区`, status: 'occupied', goodsName: st.goodsName, batchId: st.batchId, quantity: Math.floor(rnd(seed + 3) * 400) + 50, tempZone: st.tempZone }
          if (rnd(seed + 11) > 0.82) s.status = 'near-expiry'
          if (rnd(seed + 13) > 0.94) s.status = 'abnormal'
        }
        list.push(s)
      }
    }
  })
  // 用真实库存覆盖前几个，保证联动
  const map: Array<[number, number]> = [[0, 0], [1, 2], [7, 4], [11, 8], [18, 10]]
  map.forEach(([si, li]) => {
    const st = stocks[si]
    if (!st || !list[li]) return
    list[li] = { code: list[li].code, zone: list[li].zone, status: st.status === 'abnormal' ? 'abnormal' : st.status === 'near-expiry' ? 'near-expiry' : 'occupied', goodsName: st.goodsName, batchId: st.batchId, quantity: st.available, tempZone: st.tempZone }
  })
  return list
})()

/* ------------------------- 出入库作业 ------------------------- */
export const workOrders: WorkOrder[] = [
  { id: 'RK2610-01', type: 'inbound', orderId: 'CO2610-006', goodsName: '冰鲜三文鱼', weightKg: 260, operator: '仓管员·吴倩', appointTime: dayAt(0, 8, 0), status: '上架完成', tempZone: 'cold', warehouseId: 'WH-CD01' },
  { id: 'RK2610-02', type: 'inbound', orderId: 'CO2610-009', goodsName: '高原酸奶', weightKg: 700, operator: '仓管员·李航', appointTime: dayAt(0, 13, 30), status: '入库确认', tempZone: 'cold', warehouseId: 'WH-KM01' },
  { id: 'RK2610-03', type: 'inbound', orderId: '—', goodsName: '冰鲜鸡胸肉', weightKg: 400, operator: '仓管员·王拓', appointTime: dayAt(0, 15, 0), status: '到货登记', tempZone: 'cold', warehouseId: 'WH-CD02' },
  { id: 'RK2610-04', type: 'inbound', orderId: '—', goodsName: '冻南美白虾仁', weightKg: 600, operator: '仓管员·陈曦', appointTime: dayAt(1, 9, 0), status: '待到货', tempZone: 'frozen', warehouseId: 'WH-CD02' },
  { id: 'RK2610-05', type: 'inbound', orderId: '—', goodsName: '内蒙古牛腱肉', weightKg: 1500, operator: '仓管员·周凯', appointTime: dayAt(1, 10, 30), status: '待到货', tempZone: 'frozen', warehouseId: 'WH-LZ01' },
  { id: 'CK2610-01', type: 'outbound', orderId: 'CO2610-003', goodsName: '冻南美白虾仁', weightKg: 800, operator: '拣货员·孙敏', appointTime: dayAt(0, 14, 0), status: '复核完成', tempZone: 'frozen', warehouseId: 'WH-CD02' },
  { id: 'CK2610-02', type: 'outbound', orderId: 'CO2610-012', goodsName: '鲜牛乳(巴氏)', weightKg: 2000, operator: '拣货员·郑小雨', appointTime: dayAt(1, 6, 0), status: '待拣货', tempZone: 'cold', warehouseId: 'WH-CD01' },
  { id: 'CK2610-03', type: 'outbound', orderId: 'CO2610-007', goodsName: '卤香豆制品', weightKg: 500, operator: '拣货员·何亮', appointTime: dayAt(1, 8, 0), status: '拣货中', tempZone: 'cold', warehouseId: 'WH-MY01' },
  { id: 'CK2610-04', type: 'outbound', orderId: 'CO2610-005', goodsName: '云南高山叶菜', weightKg: 600, operator: '拣货员·罗静', appointTime: dayAt(1, 9, 30), status: '待拣货', tempZone: 'cold', warehouseId: 'WH-KM01' },
  { id: 'CK2610-05', type: 'outbound', orderId: 'CO2610-013', goodsName: '冷鲜猪后腿肉', weightKg: 850, operator: '拣货员·孙敏', appointTime: dayAt(1, 10, 0), status: '待拣货', tempZone: 'cold', warehouseId: 'WH-CD02' }
]

/* ------------------------- 月台预约 ------------------------- */
export const dockAppointments: DockAppointment[] = [
  { id: 'DP-01', dockNo: '1号月台', plate: '川A·D82**', start: '08:00', durationH: 2, workType: '卸货入库', status: '已完成', customer: '雪原乳业西南分部', waitMin: 0 },
  { id: 'DP-02', dockNo: '1号月台', plate: '川A·F10**', start: '10:30', durationH: 1.5, workType: '装车出库', status: '装卸中', customer: '蜀鲜源生鲜连锁', waitMin: 12 },
  { id: 'DP-03', dockNo: '2号月台', plate: '川B·K55**', start: '09:00', durationH: 2, workType: '卸货入库', status: '装卸中', customer: '绵州豆制品厂', waitMin: 5 },
  { id: 'DP-04', dockNo: '2号月台', plate: '川E·M09**', start: '11:30', durationH: 2, workType: '装车出库', status: '待到达', customer: '重庆火锅印象集团', waitMin: 0 },
  { id: 'DP-05', dockNo: '3号月台', plate: '川A·D39**', start: '08:30', durationH: 1.5, workType: '装车出库', status: '已完成', customer: '蜀鲜源生鲜连锁', waitMin: 0 },
  { id: 'DP-06', dockNo: '3号月台', plate: '云A·T71**', start: '14:00', durationH: 2, workType: '卸货入库', status: '待到达', customer: '昆明花厨餐饮', waitMin: 0 },
  { id: 'DP-07', dockNo: '4号月台', plate: '川A·Z63**', start: '13:00', durationH: 1.5, workType: '装车出库', status: '待到达', customer: '眉山蜀味坊食品', waitMin: 0 },
  { id: 'DP-08', dockNo: '4号月台', plate: '川A·B28**', start: '15:30', durationH: 2, workType: '卸货入库', status: '待到达', customer: '雪原乳业西南分部', waitMin: 0 }
]

/* ------------------------- 车辆 ------------------------- */
export const fleetVehicles: FleetVehicle[] = [
  { id: 'VH-01', plate: '川A·D82**', model: '中型冷藏车', loadTon: 4.5, volumeM3: 18, tempRange: '-18~8℃', energy: '柴油', status: 'delivering', warehouseId: 'WH-CD01', currentTask: 'TK2610-001', mileageKm: 86, driverId: 'DR-01', maintenanceNote: '' },
  { id: 'VH-02', plate: '川A·F10**', model: '新能源冷链车', loadTon: 2.8, volumeM3: 12, tempRange: '-18~8℃', energy: '新能源', status: 'delivering', warehouseId: 'WH-CD01', currentTask: 'TK2610-002', mileageKm: 42, driverId: 'DR-02', maintenanceNote: '' },
  { id: 'VH-03', plate: '川E·M09**', model: '大型冷链车', loadTon: 15, volumeM3: 45, tempRange: '-25~12℃', energy: '柴油', status: 'delivering', warehouseId: 'WH-LZ01', currentTask: 'TK2610-003', mileageKm: 320, driverId: 'DR-03', maintenanceNote: '' },
  { id: 'VH-04', plate: '川A·D39**', model: '小型冷藏车', loadTon: 1.5, volumeM3: 8, tempRange: '0~8℃', energy: '新能源', status: 'idle', warehouseId: 'WH-CD01', currentTask: '—', mileageKm: 0, driverId: 'DR-04', maintenanceNote: '' },
  { id: 'VH-05', plate: '川B·K55**', model: '中型冷冻车', loadTon: 8, volumeM3: 28, tempRange: '-25~-12℃', energy: '柴油', status: 'idle', warehouseId: 'WH-MY01', currentTask: '—', mileageKm: 0, driverId: 'DR-05', maintenanceNote: '' },
  { id: 'VH-06', plate: '云A·T71**', model: '中型冷藏车', loadTon: 5, volumeM3: 20, tempRange: '-18~8℃', energy: '柴油', status: 'idle', warehouseId: 'WH-KM01', currentTask: '—', mileageKm: 0, driverId: 'DR-06', maintenanceNote: '' },
  { id: 'VH-07', plate: '川A·Z63**', model: '厢式货车', loadTon: 3, volumeM3: 15, tempRange: '常温', energy: '柴油', status: 'idle', warehouseId: 'WH-CD02', currentTask: '—', mileageKm: 0, driverId: '—', maintenanceNote: '' },
  { id: 'VH-08', plate: '川A·B28**', model: '中型冷藏车', loadTon: 4.5, volumeM3: 18, tempRange: '-18~8℃', energy: '柴油', status: 'maintenance', warehouseId: 'WH-CD02', currentTask: '—', mileageKm: 0, driverId: '—', maintenanceNote: '制冷机组年度保养，预计 10-14 完成' },
  { id: 'VH-09', plate: '川A·H45**', model: '大型冷链车', loadTon: 20, volumeM3: 52, tempRange: '-25~12℃', energy: '柴油', status: 'idle', warehouseId: 'WH-CD01', currentTask: '—', mileageKm: 0, driverId: '—', maintenanceNote: '' },
  { id: 'VH-10', plate: '川A·C77**', model: '新能源冷链车', loadTon: 2.5, volumeM3: 11, tempRange: '-18~8℃', energy: '新能源', status: 'abnormal', warehouseId: 'WH-CD01', currentTask: '—', mileageKm: 0, driverId: '—', maintenanceNote: '温控探头读数漂移，已报修（EX-1005）' }
]

/* ------------------------- 配送员 ------------------------- */
export const drivers: Driver[] = [
  { id: 'DR-01', name: '马俊', workNo: 'PS-021', phone: '158-****-6621', area: '成都主城区', vehicleId: 'VH-01', todayCount: 2, finished: 186, status: '配送中', rating: 4.9 },
  { id: 'DR-02', name: '李文博', workNo: 'PS-035', phone: '159-****-8834', area: '成都南片区', vehicleId: 'VH-02', todayCount: 1, finished: 132, status: '配送中', rating: 4.7 },
  { id: 'DR-03', name: '张宏伟', workNo: 'PS-008', phone: '137-****-2245', area: '成渝干线', vehicleId: 'VH-03', todayCount: 1, finished: 243, status: '配送中', rating: 4.8 },
  { id: 'DR-04', name: '刘洋', workNo: 'PS-042', phone: '136-****-5567', area: '成都东片区', vehicleId: 'VH-04', todayCount: 0, finished: 98, status: '待命', rating: 4.6 },
  { id: 'DR-05', name: '吴晓峰', workNo: 'PS-017', phone: '135-****-7788', area: '绵阳片区', vehicleId: 'VH-05', todayCount: 0, finished: 154, status: '待命', rating: 4.7 },
  { id: 'DR-06', name: '和志强', workNo: 'PS-051', phone: '134-****-9900', area: '昆明片区', vehicleId: 'VH-06', todayCount: 0, finished: 76, status: '休息', rating: 4.5 }
]

/* ------------------------- 运输线路 ------------------------- */
export const transportRoutes: TransportRoute[] = [
  { id: 'RT-01', from: '银犁冷链中心仓(成都)', via: ['简阳服务区'], to: '重庆火锅印象集团', distanceKm: 335, hours: 4.5, status: '畅通', coldChain: true },
  { id: 'RT-02', from: '银犁冷链中心仓(成都)', via: ['广汉', '德阳'], to: '绵阳冷链仓', distanceKm: 118, hours: 1.8, status: '缓行', coldChain: true },
  { id: 'RT-03', from: '银犁冷链中心仓(成都)', via: ['仁寿'], to: '眉山蜀味坊食品', distanceKm: 86, hours: 1.5, status: '畅通', coldChain: true },
  { id: 'RT-04', from: '银犁冷链中心仓(成都)', via: ['内江', '自贡'], to: '泸州港冷链仓', distanceKm: 268, hours: 3.6, status: '施工', coldChain: true },
  { id: 'RT-05', from: '银犁冷链中心仓(成都)', via: ['雅安服务区', '西昌'], to: '昆明高原冷链仓', distanceKm: 735, hours: 9.5, status: '畅通', coldChain: true },
  { id: 'RT-06', from: '龙泉食材分拨仓(成都)', via: ['成渝高速'], to: '蜀鲜源生鲜连锁(武侯)', distanceKm: 32, hours: 0.9, status: '缓行', coldChain: true }
]

/* ------------------------- 配送任务 ------------------------- */
export const deliveryTasks: DeliveryTask[] = [
  { id: 'TK2610-001', orderId: 'CO2610-001', vehicleId: 'VH-01', driverId: 'DR-01', from: '银犁冷链中心仓(成都)', to: '蜀鲜源生鲜连锁(武侯仓)', eta: dayAt(0, 15, 40), status: '配送中', tempZone: 'cold', progress: 62, createTime: dayAt(0, 9, 0) },
  { id: 'TK2610-002', orderId: 'CO2610-010', vehicleId: 'VH-02', driverId: 'DR-02', from: '龙泉食材分拨仓(成都)', to: '蜀鲜源生鲜连锁(锦江店)', eta: dayAt(0, 16, 20), status: '配送中', tempZone: 'frozen', progress: 45, createTime: dayAt(0, 10, 30) },
  { id: 'TK2610-003', orderId: 'CO2610-002', vehicleId: 'VH-03', driverId: 'DR-03', from: '泸州港冷链仓', to: '重庆火锅印象集团', eta: dayAt(1, 12, 30), status: '待执行', tempZone: 'frozen', progress: 0, createTime: dayAt(-1, 14, 0) },
  { id: 'TK2610-004', orderId: 'CO2610-003', vehicleId: '', driverId: '', from: '龙泉食材分拨仓(成都)', to: '眉山蜀味坊食品', eta: dayAt(0, 17, 30), status: '待分配', tempZone: 'frozen', progress: 0, createTime: dayAt(0, 11, 0) },
  { id: 'TK2610-005', orderId: 'CO2610-004', vehicleId: 'VH-04', driverId: 'DR-04', from: '银犁冷链中心仓(成都)', to: '雪原乳业西南分部', eta: dayAt(0, 8, 40), status: '已签收', tempZone: 'cold', progress: 100, createTime: dayAt(0, 6, 0) },
  { id: 'TK2610-006', orderId: 'CO2610-007', vehicleId: 'VH-05', driverId: 'DR-05', from: '绵阳冷链仓', to: '绵州豆制品厂', eta: dayAt(1, 12, 0), status: '待执行', tempZone: 'cold', progress: 0, createTime: dayAt(0, 12, 0) },
  { id: 'TK2610-007', orderId: 'CO2610-008', vehicleId: 'VH-09', driverId: 'DR-03', from: '泸州港冷链仓', to: '重庆火锅印象集团', eta: dayAt(-1, 16, 0), status: '已签收', tempZone: 'deep', progress: 100, createTime: dayAt(-1, 9, 0) },
  { id: 'TK2610-008', orderId: 'CO2610-014', vehicleId: 'VH-07', driverId: 'DR-05', from: '绵阳冷链仓', to: '绵州豆制品厂', eta: dayAt(0, 11, 0), status: '已签收', tempZone: 'normal', progress: 100, createTime: dayAt(0, 8, 0) }
]

/* ------------------------- 温控记录（曲线程序化生成） ------------------------- */
const genPoints = (seed: number, base: number, min: number, max: number, abnormalAt?: number): TempPoint[] => {
  const points: TempPoint[] = []
  for (let i = 0; i < 24; i++) {
    const t = `${String(6 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`
    let temp = base + (rnd(seed + i) - 0.5) * (max - min) * 0.35
    if (abnormalAt !== undefined && i >= abnormalAt && i < abnormalAt + 3) {
      temp = max + 1.8 + rnd(seed + i) * 1.5
    }
    points.push({ time: t, temp: Number(temp.toFixed(1)), abnormal: temp > max + 0.5 || temp < min - 0.5 })
  }
  return points
}

export const tempRecords: TempRecord[] = [
  { id: 'TR-001', targetType: 'order', targetId: 'CO2610-001', tempZone: 'cold', min: 0, max: 4, points: genPoints(11, 2.1, 0, 4, 14), abnormalCount: 3 },
  { id: 'TR-002', targetType: 'order', targetId: 'CO2610-004', tempZone: 'cold', min: 2, max: 4, points: genPoints(23, 3.0, 2, 4), abnormalCount: 0 },
  { id: 'TR-003', targetType: 'order', targetId: 'CO2610-002', tempZone: 'frozen', min: -18, max: -12, points: genPoints(31, -15, -18, -12, 8), abnormalCount: 3 },
  { id: 'TR-004', targetType: 'batch', targetId: 'B2610-005', tempZone: 'cold', min: 0, max: 4, points: genPoints(41, 2.5, 0, 4, 18), abnormalCount: 3 },
  { id: 'TR-005', targetType: 'vehicle', targetId: 'VH-02', tempZone: 'frozen', min: -18, max: -12, points: genPoints(53, -14.5, -18, -12), abnormalCount: 0 },
  { id: 'TR-006', targetType: 'vehicle', targetId: 'VH-03', tempZone: 'frozen', min: -18, max: -12, points: genPoints(59, -15.5, -18, -12, 6), abnormalCount: 3 }
]

/* ------------------------- 制冷设备 ------------------------- */
export const energyDevices: EnergyDevice[] = [
  { id: 'EQ-01', name: '中心仓1号制冷机组', type: '制冷机组', warehouseId: 'WH-CD01', powerKw: 120, status: '运行中', runHours: 16832, todayKwh: 2860, cop: 3.2 },
  { id: 'EQ-02', name: '中心仓2号制冷机组', type: '制冷机组', warehouseId: 'WH-CD01', powerKw: 120, status: '异常', runHours: 17210, todayKwh: 3420, cop: 2.4 },
  { id: 'EQ-03', name: '中心仓深冷冷凝机组', type: '冷凝机组', warehouseId: 'WH-CD01', powerKw: 90, status: '运行中', runHours: 9120, todayKwh: 1980, cop: 2.8 },
  { id: 'EQ-04', name: '龙泉仓1号冷风机', type: '冷风机', warehouseId: 'WH-CD02', powerKw: 45, status: '运行中', runHours: 8460, todayKwh: 980, cop: 3.5 },
  { id: 'EQ-05', name: '绵阳仓冷冻机组', type: '制冷机组', warehouseId: 'WH-MY01', powerKw: 75, status: '运行中', runHours: 6240, todayKwh: 1420, cop: 3.1 },
  { id: 'EQ-06', name: '泸州仓深冷机组', type: '制冷机组', warehouseId: 'WH-LZ01', powerKw: 85, status: '运行中', runHours: 7180, todayKwh: 1610, cop: 2.9 },
  { id: 'EQ-07', name: '昆明仓储能机组', type: '储能机组', warehouseId: 'WH-KM01', powerKw: 60, status: '待机', runHours: 2100, todayKwh: 320, cop: 3.8 },
  { id: 'EQ-08', name: '昆明仓1号冷风机', type: '冷风机', warehouseId: 'WH-KM01', powerKw: 40, status: '运行中', runHours: 5300, todayKwh: 860, cop: 3.4 }
]

/* ------------------------- 节能建议 ------------------------- */
export const energyTips: EnergyTip[] = [
  { id: 'ET-01', title: '中心仓2号制冷机组 COP 降至 2.4', target: 'WH-CD01 · EQ-02', reason: '冷凝器翅片积尘，换热效率下降，较同期能耗高 18%', advice: '安排 10-14 夜间停机清洗翅片并检测制冷剂压力', benefit: '预计月省电约 4200 kWh', status: '待处理', time: dayAt(0, 9, 10) },
  { id: 'ET-02', title: '冷藏B区夜间预冷时长偏长', target: 'WH-CD01 · 冷藏B区', reason: '凌晨 02:00-05:00 库温已达标，机组仍满负荷运行', advice: '启用分时预冷策略，将预冷窗口缩短 45 分钟', benefit: '预计月省电约 1600 kWh', status: '待处理', time: dayAt(-1, 10, 0) },
  { id: 'ET-03', title: '龙泉仓月台门封老化', target: 'WH-CD02 · 3号月台', reason: '装卸期间冷气流失，库温回升 1.8℃', advice: '更换充气式门封，减少装卸冷损', benefit: '预计月省电约 900 kWh', status: '待处理', time: dayAt(-2, 15, 20) },
  { id: 'ET-04', title: '光伏储能充放电策略优化', target: 'WH-CD01 · 储能系统', reason: '峰电时段放电不足，谷电充电已饱和', advice: '调整放电区间至 18:00-21:00 高峰段', benefit: '预计月降电费约 3200 元', status: '已处理', time: dayAt(-3, 11, 0) },
  { id: 'ET-05', title: '昆明仓冷风机轮换策略', target: 'WH-KM01 · 冷风机群', reason: '高原昼夜温差大，夜间可引入自然冷源', advice: '夜间 00:00-06:00 启用自然冷模式', benefit: '预计月省电约 2100 kWh', status: '已处理', time: dayAt(-5, 9, 40) }
]

/* ------------------------- 异常事件 ------------------------- */
export const coldExceptions: ColdException[] = [
  { id: 'EX-1001', type: '温控超限', level: 'high', orderId: 'CO2610-001', batchId: 'B2610-001', vehicleId: 'VH-01', time: dayAt(0, 13, 30), status: '处理中', owner: '温控值班·高蕾', desc: 'TK2610-001 运输途中车厢温度升至 6.8℃，超过冷藏上限 4℃', suggestion: '就近检查制冷机组，将货物转至备用冷柜车；评估批次质量后决定放行或拒收', logs: [
    { time: dayAt(0, 13, 30), step: '发现异常', operator: '系统', note: '温控平台自动告警' },
    { time: dayAt(0, 13, 45), step: '风险评估', operator: '温控值班·高蕾', note: '超温 2.8℃，持续约 40 分钟，风险等级高' },
    { time: dayAt(0, 14, 0), step: '生成建议', operator: 'AI 冷链智脑', note: '建议转备用冷柜车并抽检批次中心温度' }
  ] },
  { id: 'EX-1002', type: '配送延迟', level: 'medium', orderId: 'CO2610-002', vehicleId: 'VH-03', time: dayAt(0, 10, 20), status: '处理中', owner: '调度员·宋健', desc: 'RT-04 线路施工缓行，预计延误 90 分钟到达重庆', suggestion: '通知客户调整收货时间窗，司机改走内宜高速备选路线', logs: [
    { time: dayAt(0, 10, 20), step: '发现异常', operator: '系统', note: 'ETA 重新计算超时' },
    { time: dayAt(0, 10, 30), step: '生成建议', operator: 'AI 冷链智脑', note: '备选路线可缩短 25 分钟' },
    { time: dayAt(0, 10, 45), step: '人工确认', operator: '调度员·宋健', note: '已确认改道方案' }
  ] },
  { id: 'EX-1003', type: '库存差异', level: 'medium', batchId: 'B2610-007', warehouseId: 'WH-LZ01', time: dayAt(-1, 16, 10), status: '待处理', owner: '—', desc: '深冷A区盘点差异：香草冰淇淋账面 60 件，实盘 52 件', suggestion: '调取近 7 天出入库流水复核，核查月台装车记录', logs: [
    { time: dayAt(-1, 16, 10), step: '发现异常', operator: '仓管员·周凯', note: '例行盘点发现差异 8 件' },
    { time: dayAt(-1, 16, 30), step: '风险评估', operator: '系统', note: '差异率 13%，超出 2% 阈值' }
  ] },
  { id: 'EX-1004', type: '月台等待超时', level: 'low', warehouseId: 'WH-CD01', time: dayAt(0, 10, 50), status: '待处理', owner: '—', desc: '2号月台川B·K55** 等待装卸 55 分钟，超过 30 分钟阈值', suggestion: '调整 2号月台排班，优先处理生鲜类卸货', logs: [
    { time: dayAt(0, 10, 50), step: '发现异常', operator: '系统', note: '月台等待计时超阈值' }
  ] },
  { id: 'EX-1005', type: '车辆故障', level: 'medium', vehicleId: 'VH-10', time: dayAt(-1, 9, 0), status: '处理中', owner: '车管员·彭冲', desc: '新能源冷链车温控探头读数漂移 ±1.5℃，已停用待修', suggestion: '更换温控探头并做 24 小时校准观察，期间任务由 VH-04 顶替', logs: [
    { time: dayAt(-1, 9, 0), step: '发现异常', operator: '司机·刘洋', note: '出车前点检发现读数漂移' },
    { time: dayAt(-1, 9, 30), step: '人工确认', operator: '车管员·彭冲', note: '确认停用并报修' }
  ] },
  { id: 'EX-1006', type: '能源消耗异常', level: 'medium', warehouseId: 'WH-CD01', time: dayAt(0, 8, 30), status: '待处理', owner: '—', desc: '中心仓2号制冷机组单日能耗 3420 kWh，环比高 18%', suggestion: '清洗冷凝器翅片、检测制冷剂压力（关联节能建议 ET-01）', logs: [
    { time: dayAt(0, 8, 30), step: '发现异常', operator: '系统', note: '能耗看板环比告警' }
  ] },
  { id: 'EX-1007', type: '订单信息异常', level: 'low', orderId: 'CO2610-009', time: dayAt(0, 11, 20), status: '待处理', owner: '—', desc: '订单预约时间与仓库高峰时段冲突，且未指定收货联系人', suggestion: '联系客户补充收货人信息，建议预约调整至 14:00 后', logs: [
    { time: dayAt(0, 11, 20), step: '发现异常', operator: '系统', note: '订单审核规则未通过' }
  ] },
  { id: 'EX-1008', type: '仓储作业异常', level: 'low', warehouseId: 'WH-MY01', time: dayAt(0, 12, 10), status: '待处理', owner: '—', desc: 'CK2610-03 拣货任务超时 20 分钟未开始', suggestion: '核实在岗拣货员排班，必要时启用备用拣货员何亮 B 班', logs: [
    { time: dayAt(0, 12, 10), step: '发现异常', operator: '系统', note: '作业超时提醒' }
  ] },
  { id: 'EX-1009', type: '温控超限', level: 'low', batchId: 'B2610-005', warehouseId: 'WH-MY01', time: dayAt(0, 15, 0), status: '已关闭', owner: '温控值班·高蕾', desc: '冷藏A区库温短时升至 4.6℃，10 分钟内恢复', suggestion: '确认门封与除霜周期，无需转移货物', logs: [
    { time: dayAt(0, 15, 0), step: '发现异常', operator: '系统', note: '库温越限自动告警' },
    { time: dayAt(0, 15, 5), step: '风险评估', operator: '温控值班·高蕾', note: '短时波动，风险低' },
    { time: dayAt(0, 15, 20), step: '执行处理', operator: '仓管员·李航', note: '确认除霜周期导致，调整除霜时段' },
    { time: dayAt(0, 15, 40), step: '完成关闭', operator: '温控值班·高蕾', note: '库温连续 30 分钟达标，关闭事件' }
  ] },
  { id: 'EX-1010', type: '配送延迟', level: 'high', orderId: 'CO2610-007', vehicleId: 'VH-05', time: dayAt(0, 13, 0), status: '待处理', owner: '—', desc: '绵阳冷链仓出库延误，预计影响 3 家门店补货', suggestion: '优先完成 CK2610-03 复核装车，同步通知门店延后 1 小时收货', logs: [
    { time: dayAt(0, 13, 0), step: '发现异常', operator: '系统', note: '出库节点超时' }
  ] }
]

/* ------------------------- 客户服务 ------------------------- */
export const pickups: PickupAppointment[] = [
  { id: 'PU-01', customerId: 'CU-002', warehouseId: 'WH-CD02', time: dayAt(0, 15, 0), goods: '冻南美白虾仁', quantity: 800, method: '自提', status: '已确认' },
  { id: 'PU-02', customerId: 'CU-001', warehouseId: 'WH-CD01', time: dayAt(1, 9, 0), goods: '冰鲜三文鱼', quantity: 150, method: '送货', status: '待确认' },
  { id: 'PU-03', customerId: 'CU-005', warehouseId: 'WH-MY01', time: dayAt(1, 10, 30), goods: '卤香豆制品', quantity: 500, method: '自提', status: '待确认' },
  { id: 'PU-04', customerId: 'CU-006', warehouseId: 'WH-CD01', time: dayAt(0, 8, 0), goods: '鲜牛乳(巴氏)', quantity: 2400, method: '送货', status: '已完成' },
  { id: 'PU-05', customerId: 'CU-004', warehouseId: 'WH-KM01', time: dayAt(2, 14, 0), goods: '高原酸奶', quantity: 700, method: '送货', status: '待确认' },
  { id: 'PU-06', customerId: 'CU-008', warehouseId: 'WH-LZ01', time: dayAt(-2, 11, 0), goods: '内蒙古牛腱肉', quantity: 500, method: '自提', status: '已取消' }
]

export const receipts: Receipt[] = [
  { id: 'RC-001', orderId: 'CO2610-004', taskId: 'TK2610-005', signTime: dayAt(0, 8, 36), signer: '雪原乳业·前台', status: '已签收', tempOk: true },
  { id: 'RC-002', orderId: 'CO2610-008', taskId: 'TK2610-007', signTime: dayAt(-1, 15, 44), signer: '火锅印象·仓管组', status: '已签收', tempOk: true },
  { id: 'RC-003', orderId: 'CO2610-014', taskId: 'TK2610-008', signTime: dayAt(0, 10, 52), signer: '绵州豆制品·刘厂长', status: '已签收', tempOk: true },
  { id: 'RC-004', orderId: 'CO2610-001', taskId: 'TK2610-001', signTime: '', signer: '', status: '待签收', tempOk: true },
  { id: 'RC-005', orderId: 'CO2610-010', taskId: 'TK2610-002', signTime: '', signer: '', status: '待签收', tempOk: true },
  { id: 'RC-006', orderId: 'CO2610-002', taskId: 'TK2610-003', signTime: '', signer: '', status: '待签收', tempOk: false }
]

export const ratings: ServiceRating[] = [
  { id: 'SR-01', orderId: 'CO2610-004', customerId: 'CU-006', score: 5, tags: ['温控稳定', '配送准时'], content: '全程 2~4℃ 到货，签收单规范，非常满意。', time: dayAt(0, 9, 30) },
  { id: 'SR-02', orderId: 'CO2610-008', customerId: 'CU-003', score: 4, tags: ['服务专业'], content: '深冷专车温控到位，卸货稍慢。', time: dayAt(-1, 17, 0) },
  { id: 'SR-03', orderId: 'CO2610-014', customerId: 'CU-005', score: 5, tags: ['包装完好', '态度好'], content: '常温共配节约成本，配送员服务周到。', time: dayAt(0, 11, 30) },
  { id: 'SR-04', orderId: 'CO2610-001', customerId: 'CU-001', score: 4, tags: ['时效达标'], content: '门店直送准点，温度贴片显示正常。', time: dayAt(0, 12, 10) },
  { id: 'SR-05', orderId: 'CO2610-010', customerId: 'CU-001', score: 3, tags: ['迟到'], content: '补货晚到 20 分钟，希望优化排线。', time: dayAt(0, 13, 0) }
]

/* ------------------------- 能耗时间序列（演示） ------------------------- */
export const warehouseEnergySeries = warehouses.map((w, wi) => ({
  warehouseId: w.id,
  name: w.name,
  daily: Array.from({ length: 7 }, (_, i) => Math.round(w.powerKwh * (0.82 + rnd(wi * 7 + i) * 0.36)))
}))
export const solarSeries = Array.from({ length: 7 }, (_, i) => Math.round(2600 + rnd(90 + i) * 1400))
export const carbonSeries = Array.from({ length: 7 }, (_, i) => Number((7.2 + rnd(120 + i) * 2.4).toFixed(1)))

/* ------------------------- KPI 指标（环比有历史支撑） ------------------------- */
export const kpiHistory = {
  orders7d: [86, 92, 88, 95, 102, 98, 108],
  done7d: [78, 85, 82, 90, 96, 92, 101],
  stock7d: [28600, 28900, 28400, 29100, 29500, 29200, 30120],
  util7d: [76.2, 77.8, 76.9, 79.1, 80.4, 79.8, 82.6],
  onroad7d: [12, 14, 11, 15, 13, 16, 15],
  onTime7d: [91.2, 93.5, 90.8, 92.4, 94.1, 93.0, 94.6],
  exception7d: [9, 7, 11, 8, 6, 9, 7],
  energyPerOrder7d: [6.8, 6.6, 6.9, 6.4, 6.3, 6.5, 6.2]
}
