import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import AppLayout from '@/components/layout/AppLayout.vue'

/** 二级菜单项 */
export interface MenuChild {
  path: string
  title: string
  view?: string
  badgeKey?: 'tempAbnormal' | 'pendingException'
}

/** 一级菜单组 */
export interface MenuGroup {
  key: string
  title: string
  icon: string
  children: MenuChild[]
}

/** 银犁冷链智脑 · 九大业务模块导航 */
export const menuGroups: MenuGroup[] = [
  {
    key: 'cockpit', title: '经营驾驶舱', icon: 'DataBoard',
    children: [
      { path: '/dashboard', title: '运营总览' },
      { path: '/warehouse-analysis', title: '仓储运营分析' },
      { path: '/transport-analysis', title: '运输履约分析' },
      { path: '/green-analysis', title: '绿色运营分析' }
    ]
  },
  {
    key: 'orderwh', title: '订单与仓储', icon: 'Box',
    children: [
      { path: '/order-center', title: '订单中心', badgeKey: 'pendingException' },
      { path: '/inventory-center', title: '库存中心' },
      { path: '/batch-manage', title: '批次管理' },
      { path: '/slot-manage', title: '库位管理' },
      { path: '/inbound-work', title: '入库作业' },
      { path: '/outbound-work', title: '出库作业' },
      { path: '/dock-appointment', title: '月台预约' }
    ]
  },
  {
    key: 'dispatch', title: '调度与配送', icon: 'Van',
    children: [
      { path: '/dispatch-overview', title: '调度总览' },
      { path: '/vehicle-manage', title: '车辆管理' },
      { path: '/delivery-task', title: '配送任务' },
      { path: '/driver-manage', title: '配送员管理' },
      { path: '/transport-route', title: '运输线路' },
      { path: '/select-car', title: '智能选车', badgeKey: 'tempAbnormal' },
      { path: '/my-plans', title: '我的运输方案' }
    ]
  },
  {
    key: 'trace', title: '冷链追溯', icon: 'Cpu',
    children: [
      { path: '/order-track', title: '订单追踪' },
      { path: '/batch-trace', title: '批次追溯' },
      { path: '/temp-monitor', title: '温控监测', badgeKey: 'tempAbnormal' },
      { path: '/trace-report', title: '追溯报告' }
    ]
  },
  {
    key: 'energy', title: '能源与碳管理', icon: 'Lightning',
    children: [
      { path: '/energy-overview', title: '能源总览' },
      { path: '/warehouse-energy', title: '仓库能耗' },
      { path: '/cooling-device', title: '制冷设备' },
      { path: '/solar-storage', title: '光伏与储能' },
      { path: '/carbon-estimate', title: '碳排估算' },
      { path: '/energy-tips', title: '节能建议' }
    ]
  },
  {
    key: 'exception', title: '异常事件中心', icon: 'WarningFilled',
    children: [
      { path: '/exception-all', title: '全部异常', badgeKey: 'pendingException' },
      { path: '/exception-temp', title: '温控异常' },
      { path: '/exception-transport', title: '运输异常' },
      { path: '/exception-stock', title: '库存异常' },
      { path: '/exception-device', title: '设备异常' },
      { path: '/exception-energy', title: '能源异常' },
      { path: '/exception-records', title: '处理记录' }
    ]
  },
  {
    key: 'service', title: '客户服务', icon: 'Service',
    children: [
      { path: '/customer-profile', title: '客户档案' },
      { path: '/pickup-appointment', title: '预约提货' },
      { path: '/customer-order', title: '客户订单' },
      { path: '/e-receipt', title: '电子回单' },
      { path: '/fee-estimate', title: '费用估算' },
      { path: '/service-rating', title: '服务评价' }
    ]
  },
  {
    key: 'ai', title: '智能决策中心', icon: 'MagicStick',
    children: [
      { path: '/ai-brain', title: 'AI 冷链智脑' },
      { path: '/dispatch-advice', title: '调度方案建议' },
      { path: '/stock-alert', title: '库存预警分析' },
      { path: '/risk-analysis', title: '风险分析' },
      { path: '/operation-report', title: '运营报表' }
    ]
  },
  {
    key: 'system', title: '系统管理', icon: 'Setting',
    children: [
      { path: '/sys-user', title: '用户与角色' },
      { path: '/sys-warehouse', title: '仓库基础信息' },
      { path: '/sys-vehicle', title: '车型配置' },
      { path: '/sys-tempzone', title: '温区规则' },
      { path: '/sys-params', title: '系统参数' },
      { path: '/sys-demo', title: '数据演示设置' }
    ]
  }
]

/** 视图组件映射表 */
const viewMap: Record<string, () => Promise<unknown>> = {
  '/dashboard': () => import('@/views/DashboardView.vue'),
  '/warehouse-analysis': () => import('@/views/dashboard/WarehouseAnalysis.vue'),
  '/transport-analysis': () => import('@/views/dashboard/TransportAnalysis.vue'),
  '/green-analysis': () => import('@/views/dashboard/GreenAnalysis.vue'),
  '/order-center': () => import('@/views/warehouse/OrderCenterView.vue'),
  '/inventory-center': () => import('@/views/warehouse/InventoryView.vue'),
  '/batch-manage': () => import('@/views/warehouse/BatchManageView.vue'),
  '/slot-manage': () => import('@/views/warehouse/SlotManageView.vue'),
  '/inbound-work': () => import('@/views/warehouse/WorkOrderView.vue'),
  '/outbound-work': () => import('@/views/warehouse/WorkOrderView.vue'),
  '/dock-appointment': () => import('@/views/warehouse/DockView.vue'),
  '/dispatch-overview': () => import('@/views/LogisticsMapView.vue'),
  '/vehicle-manage': () => import('@/views/dispatch/VehicleManageView.vue'),
  '/delivery-task': () => import('@/views/dispatch/TaskView.vue'),
  '/driver-manage': () => import('@/views/CourierView.vue'),
  '/transport-route': () => import('@/views/dispatch/RouteView.vue'),
  '/select-car': () => import('@/views/SelectCarView.vue'),
  '/my-plans': () => import('@/views/MyPlansView.vue'),
  '/order-track': () => import('@/views/TrackQueryView.vue'),
  '/batch-trace': () => import('@/views/trace/BatchTraceView.vue'),
  '/temp-monitor': () => import('@/views/trace/TempMonitorView.vue'),
  '/trace-report': () => import('@/views/trace/TraceReportView.vue'),
  '/energy-overview': () => import('@/views/energy/EnergyOverview.vue'),
  '/warehouse-energy': () => import('@/views/energy/WarehouseEnergy.vue'),
  '/cooling-device': () => import('@/views/energy/CoolingDeviceView.vue'),
  '/solar-storage': () => import('@/views/energy/SolarStorageView.vue'),
  '/carbon-estimate': () => import('@/views/energy/CarbonEstimateView.vue'),
  '/energy-tips': () => import('@/views/energy/EnergyTipsView.vue'),
  '/exception-all': () => import('@/views/ExceptionView.vue'),
  '/exception-temp': () => import('@/views/ExceptionView.vue'),
  '/exception-transport': () => import('@/views/ExceptionView.vue'),
  '/exception-stock': () => import('@/views/ExceptionView.vue'),
  '/exception-device': () => import('@/views/ExceptionView.vue'),
  '/exception-energy': () => import('@/views/ExceptionView.vue'),
  '/exception-records': () => import('@/views/exception/ExceptionRecordsView.vue'),
  '/customer-profile': () => import('@/views/service/CustomerProfileView.vue'),
  '/pickup-appointment': () => import('@/views/service/PickupView.vue'),
  '/customer-order': () => import('@/views/service/CustomerOrderView.vue'),
  '/e-receipt': () => import('@/views/service/ReceiptView.vue'),
  '/fee-estimate': () => import('@/views/service/FeeView.vue'),
  '/service-rating': () => import('@/views/service/RatingView.vue'),
  '/ai-brain': () => import('@/views/ai/AiBrainView.vue'),
  '/dispatch-advice': () => import('@/views/ai/DispatchAdviceView.vue'),
  '/stock-alert': () => import('@/views/ai/StockAlertView.vue'),
  '/risk-analysis': () => import('@/views/ai/RiskAnalysisView.vue'),
  '/operation-report': () => import('@/views/ai/OperationReportView.vue'),
  '/sys-user': () => import('@/views/system/SysUserView.vue'),
  '/sys-warehouse': () => import('@/views/system/SysWarehouseView.vue'),
  '/sys-vehicle': () => import('@/views/system/SysVehicleView.vue'),
  '/sys-tempzone': () => import('@/views/system/SysTempZoneView.vue'),
  '/sys-params': () => import('@/views/system/SysParamsView.vue'),
  '/sys-demo': () => import('@/views/system/SysDemoView.vue')
}

/** 异常子页类型映射（共用 ExceptionView，按 meta 过滤） */
export const exceptionTypeMap: Record<string, string[]> = {
  '/exception-temp': ['温控超限'],
  '/exception-transport': ['配送延迟', '车辆故障'],
  '/exception-stock': ['库存差异', '订单信息异常', '仓储作业异常'],
  '/exception-device': ['车辆故障'],
  '/exception-energy': ['能源消耗异常']
}

const appRoutes: RouteRecordRaw[] = []
menuGroups.forEach((group) => {
  group.children.forEach((child) => {
    appRoutes.push({
      path: child.path,
      name: child.path.replace(/\//g, '').replace(/-/g, '_'),
      component: viewMap[child.path] as never,
      meta: {
        title: child.title,
        group: group.title,
        workType: child.path === '/inbound-work' ? 'inbound' : child.path === '/outbound-work' ? 'outbound' : undefined,
        exTypes: exceptionTypeMap[child.path]
      }
    })
  })
})

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard' },
  { path: '/', component: AppLayout, children: appRoutes },
  {
    path: '/big-screen',
    name: 'bigScreen',
    component: () => import('@/views/BigScreenView.vue'),
    meta: { title: '数字大屏可视化', fullScreen: true }
  },
  // 旧路径兼容跳转
  { path: '/track', redirect: '/order-track' },
  { path: '/order', redirect: '/order-center' },
  { path: '/map', redirect: '/dispatch-overview' },
  { path: '/courier', redirect: '/driver-manage' },
  { path: '/exception', redirect: '/exception-all' },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.afterEach((to) => {
  const title = (to.meta?.title as string) || '银犁冷链智脑'
  document.title = `${title} | 银犁冷链智脑一体化数字物流管理平台`
})

/** 空闲时预取全部懒加载页面模块，消除首次点击菜单的下载等待 */
export function prefetchViews() {
  const run = () => {
    const loads = [...Object.values(viewMap), () => import('@/views/BigScreenView.vue')]
    let i = 0
    const step = () => {
      // 分批预取，避免同时发起几十个请求阻塞首屏
      for (let n = 0; n < 4 && i < loads.length; n++, i++) loads[i]()
      if (i < loads.length) setTimeout(step, 120)
    }
    step()
  }
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(run, { timeout: 4000 })
  } else {
    setTimeout(run, 1200)
  }
}

export default router
