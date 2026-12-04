import type { TrackInfo } from '@/types'

/** 支持的查询单号（模拟数据库） */
export const trackDatabase: Record<string, TrackInfo> = {
  SF202609110001: {
    code: 'SF202609110001',
    company: '顺丰速运',
    status: '运输中',
    statusKey: 'shipping',
    current: '四川省成都市高新区物流中心',
    eta: '2026-09-12 下午',
    sender: '广州市白云区智慧产业园 3 号仓',
    receiver: '成都市高新区天府大道 1000 号 **** 室',
    weight: '4.6kg',
    progress: 78,
    nodes: [
      { time: '18:00', title: '快递员正在派送', desc: '配送员 陈晨（186****2222）正在为您派送，请保持电话畅通', done: true, icon: 'deliver' },
      { time: '16:20', title: '抵达成都高新区配送站', desc: '快件已到达【成都高新区配送站】，分拣完成，等待装车', done: true, icon: 'station' },
      { time: '12:30', title: '进入运输车辆', desc: '快件已装车，由 川A·T1156 承运，沿成渝高速干线运输', done: true, icon: 'truck' },
      { time: '09:00', title: '成都分拨中心完成扫描', desc: '快件已到达【成都分拨中心】，已完成到件扫描', done: true, icon: 'scan' },
      { time: '昨日 22:40', title: '广州华南分拨中心发出', desc: '快件已离开【广州华南分拨中心】，发往成都', done: true, icon: 'truck' },
      { time: '昨日 20:15', title: '顺丰速运已揽收', desc: '快递员已上门揽收，快件信息已录入系统', done: true, icon: 'scan' }
    ]
  },
  ZL202609110007: {
    code: 'ZL202609110007',
    company: '智联同城达',
    status: '派送中',
    statusKey: 'shipping',
    current: '四川省成都市高新区写字楼 C 座配送点',
    eta: '2026-09-11 18:30',
    sender: '成都高新区写字楼 A 座 1802',
    receiver: '成都高新区写字楼 C 座 2301',
    weight: '0.6kg',
    progress: 92,
    nodes: [
      { time: '17:40', title: '快递员正在派送', desc: '配送员 张伟（138****8888）距离您约 1.2 公里', done: true, icon: 'deliver' },
      { time: '16:50', title: '同城配送站已出库', desc: '快件已完成出库扫描，进入 2 小时达专线', done: true, icon: 'station' },
      { time: '14:05', title: '完成揽收扫描', desc: '快件已揽收，正在前往同城集散点', done: true, icon: 'scan' },
      { time: '13:10', title: '下单成功', desc: '订单已创建，等待快递员上门取件', done: true, icon: 'scan' }
    ]
  },
  ZL202609110002: {
    code: 'ZL202609110002',
    company: '智联速运',
    status: '已签收',
    statusKey: 'delivered',
    current: '成都市成华区建设路 39 号',
    eta: '2026-09-11 15:48 已签收',
    sender: '成都成华区前置仓',
    receiver: '成都市成华区建设路 39 号',
    weight: '6.2kg',
    progress: 100,
    nodes: [
      { time: '15:48', title: '已签收', desc: '感谢使用智联速运，签收人：李女士（本人）', done: true, icon: 'sign' },
      { time: '15:20', title: '快递员正在派送', desc: '配送员 赵磊（135****4444）已联系客户', done: true, icon: 'deliver' },
      { time: '13:35', title: '抵达成华区配送站', desc: '快件已到达【成华区配送站】', done: true, icon: 'station' },
      { time: '11:10', title: '进入运输车辆', desc: '快件已装车转运', done: true, icon: 'truck' },
      { time: '08:30', title: '前置仓完成出库', desc: '快件已完成打包出库扫描', done: true, icon: 'scan' }
    ]
  }
}

export const trackCompanies = ['智联速运', '顺丰速运', '京仓速递', '圆通速递', '中通快递', '韵达快递', 'EMS 邮政']

/** 默认展示单号 */
export const DEFAULT_TRACK_CODE = 'SF202609110001'

/** 未命中数据库时生成的通用轨迹 */
export function buildFallbackTrack(code: string, company: string): TrackInfo {
  return {
    code,
    company,
    status: '运输中',
    statusKey: 'shipping',
    current: '四川省成都市高新区物流中心',
    eta: '2026-09-12 下午',
    sender: '广州市白云区智慧产业园 3 号仓',
    receiver: '成都市高新区天府大道 1000 号 **** 室',
    weight: '3.2kg',
    progress: 66,
    nodes: [
      { time: '18:00', title: '快递员正在派送', desc: '配送员正在为您派送，请保持电话畅通', done: true, icon: 'deliver' },
      { time: '16:20', title: '抵达成都高新区配送站', desc: '快件已到达【成都高新区配送站】', done: true, icon: 'station' },
      { time: '12:30', title: '进入运输车辆', desc: '快件已装车，沿干线运输', done: true, icon: 'truck' },
      { time: '09:00', title: '成都分拨中心完成扫描', desc: '快件已完成到件扫描', done: true, icon: 'scan' },
      { time: '--:--', title: '待揽收', desc: '等待快递员上门揽收', done: false, icon: 'scan' }
    ]
  }
}
