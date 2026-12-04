/**
 * 银犁冷链智脑 - 业务数据仓（统一模拟数据 + localStorage 持久化）
 * 所有跨页面联动流程（订单履约/温控异常/智能选车/库存/能源/月台）在此闭环。
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  ColdOrder, StockRecord, ColdException, DockAppointment, DeliveryTask,
  WorkOrder, PickupAppointment, ServiceRating, Receipt, Batch, FleetVehicle,
  HandleStep, TempZone
} from '@/types/coldchain'
import * as seed from '@/data/coldchain'
import { tempZoneShort } from '@/types/coldchain'

const STORE_KEY = 'yl-coldchain-biz-v1'
const nowStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export const useBizStore = defineStore('biz', () => {
  /* ---------------- 基础数据 ---------------- */
  const warehouses = ref(seed.warehouses.map((w) => ({ ...w })))
  const customers = ref(seed.customers.map((c) => ({ ...c })))
  const goodsList = ref(seed.goodsList.map((g) => ({ ...g })))

  /* ---------------- 业务数据 ---------------- */
  const orders = ref<ColdOrder[]>(seed.coldOrders.map((o) => ({ ...o })))
  const stocks = ref<StockRecord[]>(seed.stocks.map((s) => ({ ...s })))
  const stockLogs = ref(seed.stocks.map((s, i) => ({
    id: `SL-${100 + i}`, stockId: s.id, goodsName: s.goodsName, delta: s.available,
    reason: '期初建账', operator: '系统', time: s.expireDate
  })))
  const batches = ref<Batch[]>(seed.batches.map((b) => ({ ...b })))
  const slots = ref(seed.slots.map((s) => ({ ...s })))
  const workOrders = ref<WorkOrder[]>(seed.workOrders.map((w) => ({ ...w })))
  const docks = ref<DockAppointment[]>(seed.dockAppointments.map((d) => ({ ...d })))
  const vehicles = ref<FleetVehicle[]>(seed.fleetVehicles.map((v) => ({ ...v })))
  const drivers = ref(seed.drivers.map((d) => ({ ...d })))
  const routes = ref(seed.transportRoutes.map((r) => ({ ...r })))
  const tasks = ref<DeliveryTask[]>(seed.deliveryTasks.map((t) => ({ ...t })))
  const tempRecords = ref(seed.tempRecords.map((t) => ({ ...t })))
  const energyDevices = ref(seed.energyDevices.map((e) => ({ ...e })))
  const energyTips = ref(seed.energyTips.map((e) => ({ ...e })))
  const exceptions = ref<ColdException[]>(seed.coldExceptions.map((e) => ({ ...e })))
  const pickups = ref<PickupAppointment[]>(seed.pickups.map((p) => ({ ...p })))
  const receipts = ref<Receipt[]>(seed.receipts.map((r) => ({ ...r })))
  const ratings = ref<ServiceRating[]>(seed.ratings.map((r) => ({ ...r })))

  /* ---------------- 持久化 ---------------- */
  const persist = () => {
    try {
      const data = {
        orders: orders.value, stocks: stocks.value, stockLogs: stockLogs.value,
        batches: batches.value, slots: slots.value, workOrders: workOrders.value,
        docks: docks.value, vehicles: vehicles.value, drivers: drivers.value,
        routes: routes.value, tasks: tasks.value, energyTips: energyTips.value,
        exceptions: exceptions.value, pickups: pickups.value, receipts: receipts.value,
        ratings: ratings.value, energyDevices: energyDevices.value
      }
      localStorage.setItem(STORE_KEY, JSON.stringify(data))
    } catch { /* 存储满时忽略 */ }
  }

  const restore = () => {
    try {
      const raw = localStorage.getItem(STORE_KEY)
      if (!raw) return
      const data = JSON.parse(raw)
      if (data.orders) orders.value = data.orders
      if (data.stocks) stocks.value = data.stocks
      if (data.stockLogs) stockLogs.value = data.stockLogs
      if (data.batches) batches.value = data.batches
      if (data.slots) slots.value = data.slots
      if (data.workOrders) workOrders.value = data.workOrders
      if (data.docks) docks.value = data.docks
      if (data.vehicles) vehicles.value = data.vehicles
      if (data.drivers) drivers.value = data.drivers
      if (data.routes) routes.value = data.routes
      if (data.tasks) tasks.value = data.tasks
      if (data.energyTips) energyTips.value = data.energyTips
      if (data.exceptions) exceptions.value = data.exceptions
      if (data.pickups) pickups.value = data.pickups
      if (data.receipts) receipts.value = data.receipts
      if (data.ratings) ratings.value = data.ratings
      if (data.energyDevices) energyDevices.value = data.energyDevices
    } catch { /* 解析失败回退种子数据 */ }
  }
  restore()

  const resetDemo = () => {
    localStorage.removeItem(STORE_KEY)
    location.reload()
  }

  /* ---------------- 名称映射 ---------------- */
  const whName = (id: string) => warehouses.value.find((w) => w.id === id)?.name ?? id
  const custName = (id: string) => customers.value.find((c) => c.id === id)?.name ?? id
  const vehicleOf = (id: string) => vehicles.value.find((v) => v.id === id)
  const driverName = (id: string) => drivers.value.find((d) => d.id === id)?.name ?? '—'

  /* ---------------- 序号生成 ---------------- */
  const nextId = (prefix: string, list: { id: string }[]) => {
    const nums = list.map((x) => Number(x.id.replace(/\D/g, '')) || 0)
    return `${prefix}${String(Math.max(...nums, 0) + 1).padStart(2, '0')}`
  }

  /* ================= 订单履约（流程 A） ================= */
  const createOrder = (payload: Partial<ColdOrder>) => {
    const id = `CO2610-${String(orders.value.length + 1).padStart(3, '0')}`
    const goods = goodsList.value.find((g) => g.id === payload.goodsId)
    const order: ColdOrder = {
      id, customerId: payload.customerId ?? 'CU-001', goodsId: payload.goodsId ?? 'G-001',
      goodsName: goods?.name ?? '未知商品', category: goods?.category ?? '—',
      weightKg: payload.weightKg ?? 100, volumeM3: payload.volumeM3 ?? 0.5,
      quantity: payload.quantity ?? payload.weightKg ?? 100, unit: goods?.unit ?? 'kg',
      tempZone: (payload.tempZone ?? goods?.tempZone ?? 'cold') as TempZone,
      createTime: nowStr(), appointTime: payload.appointTime ?? nowStr(),
      warehouseId: payload.warehouseId ?? '—', status: '待审核', deliveryStatus: '未分配',
      amount: Math.round((payload.weightKg ?? 100) * (goods?.valuePerKg ?? 20)),
      urgency: payload.urgency ?? '普件', remark: payload.remark ?? '', batchIds: []
    }
    orders.value.unshift(order)
    persist()
    return order
  }

  const approveOrder = (id: string) => {
    const o = orders.value.find((x) => x.id === id)
    if (o && o.status === '待审核') { o.status = '已审核'; persist() }
  }

  const updateOrder = (id: string, payload: Partial<ColdOrder>) => {
    const o = orders.value.find((x) => x.id === id)
    if (!o) return
    const goods = goodsList.value.find((g) => g.id === payload.goodsId)
    Object.assign(o, payload)
    if (goods) {
      o.goodsName = goods.name
      o.category = goods.category
      o.unit = goods.unit
      o.tempZone = goods.tempZone
      o.amount = Math.round((payload.weightKg ?? o.weightKg) * goods.valuePerKg)
    }
    persist()
  }

  const assignWarehouse = (id: string, warehouseId: string) => {
    const o = orders.value.find((x) => x.id === id)
    if (!o) return
    o.warehouseId = warehouseId
    if (o.status === '待审核' || o.status === '已审核') o.status = '拣货中'
    persist()
  }

  const createOutboundWork = (orderId: string) => {
    const o = orders.value.find((x) => x.id === orderId)
    if (!o || o.status !== '拣货中') return null
    const wo: WorkOrder = {
      id: nextId('CK2610-', workOrders.value.filter((w) => w.type === 'outbound')),
      type: 'outbound', orderId, goodsName: o.goodsName, weightKg: o.weightKg,
      operator: '拣货员·系统派单', appointTime: o.appointTime, status: '待拣货',
      tempZone: o.tempZone, warehouseId: o.warehouseId
    }
    workOrders.value.unshift(wo)
    o.status = '待出库'
    persist()
    return wo
  }

  const createTask = (payload: { orderId: string; vehicleId: string; driverId: string; routeId?: string }) => {
    const o = orders.value.find((x) => x.id === payload.orderId)
    const v = vehicles.value.find((x) => x.id === payload.vehicleId)
    if (!o || !v) return null
    const task: DeliveryTask = {
      id: nextId('TK2610-', tasks.value), orderId: o.id, vehicleId: v.id, driverId: payload.driverId,
      from: whName(o.warehouseId), to: custName(o.customerId),
      eta: o.appointTime, status: '待执行', tempZone: o.tempZone, progress: 0, createTime: nowStr()
    }
    tasks.value.unshift(task)
    v.status = 'delivering'
    v.currentTask = task.id
    const d = drivers.value.find((x) => x.id === payload.driverId)
    if (d) d.status = '配送中'
    o.deliveryStatus = '已排车'
    o.status = '运输中'
    persist()
    return task
  }

  const startTask = (id: string) => {
    const t = tasks.value.find((x) => x.id === id)
    if (!t || t.status !== '待执行') return
    t.status = '配送中'
    t.progress = 10
    const o = orders.value.find((x) => x.id === t.orderId)
    if (o) o.deliveryStatus = '配送中'
    persist()
  }

  const signTask = (id: string) => {
    const t = tasks.value.find((x) => x.id === id)
    if (!t) return
    t.status = '已签收'
    t.progress = 100
    const o = orders.value.find((x) => x.id === t.orderId)
    if (o) { o.status = '已签收'; o.deliveryStatus = '已送达' }
    const v = vehicles.value.find((x) => x.id === t.vehicleId)
    if (v) { v.status = 'idle'; v.currentTask = '—' }
    const d = drivers.value.find((x) => x.id === t.driverId)
    if (d) { d.status = '待命'; d.todayCount += 1; d.finished += 1 }
    const signer = o ? custName(o.customerId) : '客户'
    receipts.value.unshift({ id: nextId('RC-', receipts.value), orderId: t.orderId, taskId: t.id, signTime: nowStr(), signer: `${signer}·收货员`, status: '已签收', tempOk: true })
    persist()
  }

  const cancelTask = (id: string) => {
    const t = tasks.value.find((x) => x.id === id)
    if (!t || t.status === '已签收') return
    t.status = '已取消'
    const o = orders.value.find((x) => x.id === t.orderId)
    if (o && o.status === '运输中') { o.status = '待出库'; o.deliveryStatus = '未分配' }
    const v = vehicles.value.find((x) => x.id === t.vehicleId)
    if (v && v.status === 'delivering') { v.status = 'idle'; v.currentTask = '—' }
    persist()
  }

  const cancelOrder = (id: string) => {
    const o = orders.value.find((x) => x.id === id)
    if (o && ['待审核', '已审核', '拣货中', '待出库'].includes(o.status)) {
      o.status = '已取消'
      persist()
    }
  }

  /* ================= 出入库作业推进 ================= */
  const inboundSteps = ['待到货', '到货登记', '入库确认', '上架完成']
  const outboundSteps = ['待拣货', '拣货中', '复核完成', '装车完成']
  const advanceWork = (id: string) => {
    const w = workOrders.value.find((x) => x.id === id)
    if (!w) return
    const steps = w.type === 'inbound' ? inboundSteps : outboundSteps
    const idx = steps.indexOf(w.status)
    if (idx < 0 || idx >= steps.length - 1) return
    w.status = steps[idx + 1]
    // 入库上架完成：生成批次 + 库存
    if (w.type === 'inbound' && w.status === '上架完成') {
      const goods = goodsList.value.find((g) => g.name === w.goodsName)
      const batchId = nextId('B2610-', batches.value)
      const zone = w.tempZone === 'frozen' || w.tempZone === 'deep' ? '冷冻A区' : '冷藏A区'
      batches.value.unshift({
        id: batchId, goodsId: goods?.id ?? 'G-001', goodsName: w.goodsName,
        inboundTime: nowStr(), produceDate: nowStr().slice(0, 10),
        shelfLife: goods?.shelfDays ?? 7, warehouseId: w.warehouseId,
        quantity: w.weightKg, tempZone: w.tempZone, orderIds: [], status: '在库'
      })
      stocks.value.unshift({
        id: nextId('ST-', stocks.value), goodsId: goods?.id ?? 'G-001', goodsName: w.goodsName,
        batchId, warehouseId: w.warehouseId, zone, slot: `${zone.slice(0, 1)}-新-01`,
        available: w.weightKg, locked: 0, unit: goods?.unit ?? 'kg', tempZone: w.tempZone,
        expireDate: nowStr().slice(0, 10), status: 'normal'
      })
      const wh = warehouses.value.find((x) => x.id === w.warehouseId)
      if (wh) { wh.usedPallets += 2; wh.util = Number(((wh.usedPallets / wh.capacityPallets) * 100).toFixed(1)) }
    }
    // 出库装车完成：扣减库存
    if (w.type === 'outbound' && w.status === '装车完成') {
      const o = orders.value.find((x) => x.id === w.orderId)
      const st = stocks.value.find((s) => s.goodsName === w.goodsName && s.available > 0)
      if (st) {
        const cut = Math.min(st.available, w.weightKg)
        st.available -= cut
        stockLogs.value.unshift({ id: nextId('SL-', stockLogs.value), stockId: st.id, goodsName: st.goodsName, delta: -cut, reason: `出库装车 ${w.orderId}`, operator: w.operator, time: nowStr() })
        if (st.available <= 0) st.status = 'abnormal'
        else refreshStockStatus(st)
      }
      if (o) o.status = '待出库'
    }
    persist()
  }

  /* ================= 库存（流程 D） ================= */
  const adjustStock = (stockId: string, delta: number, reason: string) => {
    const s = stocks.value.find((x) => x.id === stockId)
    if (!s) return
    s.available = Math.max(0, s.available + delta)
    stockLogs.value.unshift({ id: nextId('SL-', stockLogs.value), stockId, goodsName: s.goodsName, delta, reason, operator: '当前用户', time: nowStr() })
    refreshStockStatus(s)
    persist()
  }
  const restock = (stockId: string) => {
    const s = stocks.value.find((x) => x.id === stockId)
    if (!s) return
    const add = Math.max(200, Math.round(s.locked * 0.5))
    s.available += add
    stockLogs.value.unshift({ id: nextId('SL-', stockLogs.value), stockId, goodsName: s.goodsName, delta: add, reason: '生成补货计划并到货入库', operator: '当前用户', time: nowStr() })
    refreshStockStatus(s)
    persist()
    return add
  }
  function refreshStockStatus(s: StockRecord) {
    const goods = goodsList.value.find((g) => g.id === s.goodsId)
    const lowLine = goods ? goods.shelfDays * 40 : 200
    if (s.available === 0) s.status = 'abnormal'
    else if (s.available < lowLine * 0.3) s.status = 'low'
    else s.status = 'normal'
  }

  /* ================= 月台（流程 F） ================= */
  const hasDockConflict = (dockNo: string, start: string, durationH: number) => {
    const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
    const s1 = toMin(start)
    const e1 = s1 + durationH * 60
    return docks.value.some(
      (d) => d.dockNo === dockNo && d.status !== '已完成' &&
        s1 < toMin(d.start) + d.durationH * 60 && e1 > toMin(d.start)
    )
  }
  const addDock = (payload: Omit<DockAppointment, 'id' | 'status' | 'waitMin'>) => {
    const d: DockAppointment = { ...payload, id: nextId('DP-', docks.value), status: '待到达', waitMin: 0 }
    docks.value.push(d)
    persist()
    return d
  }
  const arriveDock = (id: string) => {
    const d = docks.value.find((x) => x.id === id)
    if (d && d.status === '待到达') { d.status = '装卸中'; persist() }
  }
  const finishDock = (id: string) => {
    const d = docks.value.find((x) => x.id === id)
    if (d && d.status === '装卸中') {
      d.status = '已完成'
      if (d.workType === '装车出库') {
        const wo = workOrders.value.find((w) => w.type === 'outbound' && w.status === '复核完成')
        if (wo) advanceWork(wo.id)
      }
      persist()
    }
  }

  /* ================= 异常处理（流程 B / E） ================= */
  const findException = (id: string) => exceptions.value.find((e) => e.id === id)
  const logStep = (e: ColdException, step: HandleStep | '完成关闭', note: string, operator = '当前用户') => {
    e.logs.push({ time: nowStr(), step, operator, note })
  }
  const assignException = (id: string, owner: string) => {
    const e = findException(id)
    if (e) { e.owner = owner; if (e.status === '待处理') { e.status = '处理中'; logStep(e, '人工确认', `已指定责任人：${owner}`) } persist() }
  }
  const startException = (id: string) => {
    const e = findException(id)
    if (e && e.status === '待处理') { e.status = '处理中'; logStep(e, '人工确认', '确认按建议执行处理'); persist() }
  }
  const finishException = (id: string, result: string) => {
    const e = findException(id)
    if (!e) return
    e.status = '已关闭'
    logStep(e, '执行处理', result)
    logStep(e, '完成关闭', '事件处理完毕，已同步关联业务状态', '系统')
    // 联动：温控异常关闭后车辆恢复正常标记
    if (e.type === '能源消耗异常') {
      const tip = energyTips.value.find((t) => e.desc.includes(t.title.slice(0, 6)))
      if (tip) tip.status = '已处理'
    }
    persist()
  }
  const simulateTempAlarm = () => {
    // 演示：手动触发一次温控超限，生成异常事件（流程 B 入口）
    const target = tasks.value.find((t) => t.status === '配送中')
    if (!target) return null
    const id = nextId('EX-10', exceptions.value)
    const e: ColdException = {
      id, type: '温控超限', level: 'high', orderId: target.orderId, vehicleId: target.vehicleId,
      time: nowStr(), status: '待处理', owner: '—',
      desc: `${target.id} 运输途中车厢温度超限（模拟触发），目标温区 ${tempZoneShort[target.tempZone]}`,
      suggestion: '就近检查制冷机组，抽检货物中心温度，必要时转备用冷柜车',
      logs: [{ time: nowStr(), step: '发现异常', operator: '系统', note: '手动模拟触发温控告警' }]
    }
    exceptions.value.unshift(e)
    persist()
    return e
  }

  /* ================= 客户服务 ================= */
  const addPickup = (payload: Omit<PickupAppointment, 'id' | 'status'>) => {
    const p: PickupAppointment = { ...payload, id: nextId('PU-', pickups.value), status: '待确认' }
    pickups.value.unshift(p)
    persist()
    return p
  }
  const confirmPickup = (id: string) => {
    const p = pickups.value.find((x) => x.id === id)
    if (p) { p.status = '已确认'; persist() }
  }
  const completePickup = (id: string) => {
    const p = pickups.value.find((x) => x.id === id)
    if (p) { p.status = '已完成'; persist() }
  }
  const cancelPickup = (id: string) => {
    const p = pickups.value.find((x) => x.id === id)
    if (p) { p.status = '已取消'; persist() }
  }
  const addRating = (payload: { orderId: string; customerId: string; score: number; tags: string[]; content: string }) => {
    const r: ServiceRating = { ...payload, id: nextId('SR-', ratings.value), time: nowStr() }
    ratings.value.unshift(r)
    persist()
  }

  /* ================= 能源 ================= */
  const markTipDone = (id: string) => {
    const t = energyTips.value.find((x) => x.id === id)
    if (t) { t.status = '已处理'; persist() }
  }
  const toggleDeviceStatus = (id: string) => {
    const d = energyDevices.value.find((x) => x.id === id)
    if (d) {
      d.status = d.status === '异常' ? '运行中' : d.status === '运行中' ? '待机' : '异常'
      persist()
    }
  }

  /* ================= 车辆 ================= */
  const addVehicle = (payload: Omit<FleetVehicle, 'id' | 'mileageKm' | 'currentTask'>) => {
    const v: FleetVehicle = { ...payload, id: nextId('VH-', vehicles.value), mileageKm: 0, currentTask: '—' }
    vehicles.value.unshift(v)
    persist()
  }
  const updateVehicle = (id: string, payload: Partial<FleetVehicle>) => {
    const v = vehicles.value.find((x) => x.id === id)
    if (v) { Object.assign(v, payload); persist() }
  }

  /* ================= KPI（环比有历史支撑） ================= */
  const kpis = computed(() => {
    const h = seed.kpiHistory
    const last = (arr: number[]) => arr[arr.length - 1]
    const prev = (arr: number[]) => arr[arr.length - 2]
    const pct = (arr: number[]) => Number((((last(arr) - prev(arr)) / prev(arr)) * 100).toFixed(1))
    const todayOrders = orders.value.filter((o) => o.createTime.startsWith(nowStr().slice(0, 10))).length + last(h.orders7d)
    const onroad = vehicles.value.filter((v) => v.status === 'delivering').length
    const pendingEx = exceptions.value.filter((e) => e.status !== '已关闭').length
    return {
      orders: { value: todayOrders, compare: pct(h.orders7d), trend: h.orders7d },
      done: { value: last(h.done7d), compare: pct(h.done7d), trend: h.done7d },
      stock: { value: stocks.value.reduce((a, s) => a + s.available, 0), compare: pct(h.stock7d), trend: h.stock7d },
      util: { value: Number((warehouses.value.reduce((a, w) => a + w.usedPallets, 0) / warehouses.value.reduce((a, w) => a + w.capacityPallets, 0) * 100).toFixed(1)), compare: pct(h.util7d), trend: h.util7d },
      onroad: { value: onroad, compare: pct(h.onroad7d), trend: h.onroad7d },
      onTime: { value: last(h.onTime7d), compare: pct(h.onTime7d), trend: h.onTime7d },
      exceptions: { value: pendingEx, compare: pct(h.exception7d), trend: h.exception7d },
      energyPerOrder: { value: last(h.energyPerOrder7d), compare: pct(h.energyPerOrder7d), trend: h.energyPerOrder7d }
    }
  })

  /* ================= 全局搜索 ================= */
  interface SearchHit { type: string; id: string; title: string; desc: string; path: string }
  const searchAll = (kw: string): SearchHit[] => {
    if (!kw.trim()) return []
    const k = kw.trim().toLowerCase()
    const hits: SearchHit[] = []
    orders.value.filter((o) => o.id.toLowerCase().includes(k) || o.goodsName.includes(kw)).slice(0, 5)
      .forEach((o) => hits.push({ type: '订单', id: o.id, title: o.id, desc: `${o.goodsName} · ${o.status}`, path: '/order-center' }))
    batches.value.filter((b) => b.id.toLowerCase().includes(k)).slice(0, 5)
      .forEach((b) => hits.push({ type: '批次', id: b.id, title: b.id, desc: `${b.goodsName} · ${b.status}`, path: '/batch-manage' }))
    vehicles.value.filter((v) => v.id.toLowerCase().includes(k) || v.plate.includes(kw)).slice(0, 5)
      .forEach((v) => hits.push({ type: '车辆', id: v.id, title: `${v.id} ${v.plate}`, desc: `${v.model} · ${v.status}`, path: '/vehicle-manage' }))
    warehouses.value.filter((w) => w.name.includes(kw) || w.id.toLowerCase().includes(k)).slice(0, 5)
      .forEach((w) => hits.push({ type: '仓库', id: w.id, title: w.name, desc: `${w.city} · 利用率 ${w.util}%`, path: '/warehouse-analysis' }))
    exceptions.value.filter((e) => e.id.toLowerCase().includes(k)).slice(0, 5)
      .forEach((e) => hits.push({ type: '异常', id: e.id, title: e.id, desc: `${e.type} · ${e.status}`, path: '/exception-all' }))
    return hits
  }

  return {
    warehouses, customers, goodsList, orders, stocks, stockLogs, batches, slots,
    workOrders, docks, vehicles, drivers, routes, tasks, tempRecords,
    energyDevices, energyTips, exceptions, pickups, receipts, ratings,
    persist, resetDemo,
    whName, custName, vehicleOf, driverName,
    createOrder, approveOrder, updateOrder, assignWarehouse, createOutboundWork,
    createTask, startTask, signTask, cancelTask, cancelOrder,
    advanceWork, adjustStock, restock,
    hasDockConflict, addDock, arriveDock, finishDock,
    assignException, startException, finishException, simulateTempAlarm,
    addPickup, confirmPickup, completePickup, cancelPickup, addRating,
    markTipDone, toggleDeviceStatus, addVehicle, updateVehicle,
    kpis, searchAll
  }
})
