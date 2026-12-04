import type { CityOrder, StatItem } from '@/types'

/** 核心指标卡（首页驾驶舱） */
export const statCards: StatItem[] = [
  {
    key: 'today',
    label: '今日订单总量',
    value: 3568,
    unit: '单',
    compare: 12.6,
    icon: 'Tickets',
    gradient: 'linear-gradient(135deg, #8fc8d0 0%, #55a5b3 100%)',
    trend: [2100, 2380, 2560, 2410, 2790, 3020, 3180, 3568],
    tip: '较昨日同期增长 12.6%，高新区贡献最高'
  },
  {
    key: 'shipping',
    label: '配送中快件',
    value: 1268,
    unit: '件',
    compare: 6.4,
    icon: 'Van',
    gradient: 'linear-gradient(135deg, #c4e3e6 0%, #ff9a2b 100%)',
    trend: [980, 1040, 1120, 1085, 1180, 1210, 1245, 1268],
    tip: '共 86 名快递员在途配送，平均时速 28km/h'
  },
  {
    key: 'done',
    label: '已完成订单',
    value: 2180,
    unit: '件',
    compare: 9.1,
    icon: 'CircleCheck',
    gradient: 'linear-gradient(135deg, #7fd8a8 0%, #2fb37a 100%)',
    trend: [1420, 1560, 1690, 1780, 1880, 1990, 2090, 2180],
    tip: '准时签收率 98.2%，客户满意度 4.9 分'
  },
  {
    key: 'exception',
    label: '异常订单',
    value: 25,
    unit: '件',
    compare: -3.8,
    icon: 'WarningFilled',
    gradient: 'linear-gradient(135deg, #ffa58f 0%, #f4553d 100%)',
    trend: [46, 42, 39, 36, 34, 31, 28, 25],
    tip: '较昨日下降 3.8%，主要集中在大件派送场景'
  }
]

/** 配送趋势 - 24 小时 */
export const deliveryTrend = {
  axis: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
  pickup: [120, 86, 64, 158, 468, 682, 596, 742, 826, 704, 418, 236],
  delivering: [96, 72, 58, 142, 402, 618, 548, 692, 768, 648, 382, 214],
  signed: [88, 66, 52, 128, 356, 542, 486, 618, 702, 592, 348, 196]
}

/** 近 7 日完成量 */
export const weekTrend = {
  axis: ['09-05', '09-06', '09-07', '09-08', '09-09', '09-10', '09-11'],
  total: [2480, 2620, 2410, 2860, 3020, 3180, 3568],
  exception: [42, 38, 46, 34, 31, 29, 25]
}

/** 城市订单分布 */
export const cityOrders: CityOrder[] = [
  { name: '成都', value: 428, growth: 15.2 },
  { name: '北京', value: 386, growth: 8.4 },
  { name: '上海', value: 352, growth: 11.6 },
  { name: '广州', value: 318, growth: 6.8 },
  { name: '深圳', value: 296, growth: 13.4 },
  { name: '杭州', value: 255, growth: 9.2 },
  { name: '武汉', value: 218, growth: 5.6 },
  { name: '西安', value: 186, growth: 7.8 },
  { name: '重庆', value: 168, growth: 12.2 },
  { name: '南京', value: 142, growth: 4.6 }
]

/** 快递状态统计饼图 */
export const statusPie = [
  { name: '已签收', value: 2180, color: '#2fb37a' },
  { name: '运输中', value: 1268, color: '#55a5b3' },
  { name: '派送中', value: 386, color: '#ffb020' },
  { name: '待发货', value: 420, color: '#c4e3e6' },
  { name: '异常件', value: 25, color: '#f4553d' }
]

/** 实时物流动态 */
export const liveFeeds = [
  { time: '18:42', city: '成都', text: '顺丰 SF202609110001 抵达高新区配送站', type: 'station' },
  { time: '18:36', city: '北京', text: '京仓 BJ202609110238 完成装车发往天津', type: 'truck' },
  { time: '18:28', city: '上海', text: '快递员 李娜 完成 12 件同城派送', type: 'deliver' },
  { time: '18:15', city: '广州', text: '广州华南分拨中心新增 86 件待分拣', type: 'scan' },
  { time: '18:02', city: '深圳', text: '粤B·A8823 冷链车辆进入高速干线', type: 'truck' },
  { time: '17:48', city: '武汉', text: '华中转运中心完成日终盘点，准时率 99.1%', type: 'scan' },
  { time: '17:30', city: '西安', text: '异常件 XA202609110074 已重新指派快递员', type: 'warn' },
  { time: '17:12', city: '杭州', text: '杭州配送站签收率突破 98.6%', type: 'deliver' }
]

/** 全国干线运输车辆（用于车辆实时移动动画） */
export const fleetLines = [
  { code: '川A·6688', from: '成都', to: '重庆', load: 86, speed: 72, progress: 62 },
  { code: '京B·3021', from: '北京', to: '天津', load: 74, speed: 68, progress: 41 },
  { code: '沪C·7712', from: '上海', to: '杭州', load: 92, speed: 64, progress: 78 },
  { code: '粤A·9120', from: '广州', to: '深圳', load: 58, speed: 80, progress: 33 },
  { code: '鄂D·4455', from: '武汉', to: '长沙', load: 81, speed: 70, progress: 55 }
]
