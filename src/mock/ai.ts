import type { PeakRisk, PredictItem, RouteAdvice } from '@/types'

/** 预计配送时间预测 */
export const predictItems: PredictItem[] = [
  { orderId: 'ZL202609110005', route: '成都高新区 → 双流空港国际城', eta: '20:00', confidence: 96, risk: 8 },
  { orderId: 'ZL202609110007', route: '成都高新区 → 高新区写字楼 C 座', eta: '18:30', confidence: 94, risk: 12 },
  { orderId: 'ZL202609110011', route: '成都成华区 → 新都三河场', eta: '21:15', confidence: 88, risk: 34 },
  { orderId: 'ZL202609110013', route: '成都武侯区 → 武侯桐梓林', eta: '19:30', confidence: 92, risk: 18 },
  { orderId: 'ZL202609110016', route: '成都双流 → 航空港', eta: '20:45', confidence: 85, risk: 41 }
]

/** 路线优化建议 */
export const routeAdvices: RouteAdvice[] = [
  {
    id: 'RA01',
    title: '凤鸣路 - 天府五街 备选线路',
    content: '当前主线路在 18:00-19:00 拥堵指数 7.8，切换备选线路可绕开 4 个红灯路口。',
    gain: '单程节省 12 分钟',
    level: 'high',
    icon: 'Guide'
  },
  {
    id: 'RA02',
    title: '高新区驿站合并投递',
    content: '检测到 14 件快件目的地相距不足 300 米，建议合并为一趟投递任务。',
    gain: '减少 2 趟往返',
    level: 'high',
    icon: 'Connection'
  },
  {
    id: 'RA03',
    title: '大件配送双人协作',
    content: '金牛区今日有 6 件 20kg 以上大件，建议 15:00 前完成双人编组。',
    gain: '破损率下降 38%',
    level: 'medium',
    icon: 'Box'
  },
  {
    id: 'RA04',
    title: '错峰发车',
    content: '成渝高速 08:00-09:30 属于出城高峰，建议干线车辆提前至 07:20 发车。',
    gain: '时效提升 9.4%',
    level: 'medium',
    icon: 'AlarmClock'
  }
]

/** 高峰期风险提醒 */
export const peakRisks: PeakRisk[] = [
  {
    id: 'PR01',
    title: '晚高峰运力紧张',
    timeRange: '17:30 - 19:30',
    level: 'high',
    desc: '高新区预计订单量将达 620 件，当前在途运力仅可承载 540 件。',
    suggestion: '建议临时调度 12 名机动快递员支援高新区。'
  },
  {
    id: 'PR02',
    title: '暴雨天气预警',
    timeRange: '20:00 - 23:00',
    level: 'high',
    desc: '成都西部将出现短时强降雨，派送时效预计下降 22%。',
    suggestion: '建议提前推送延误说明并启用室内驿站暂存方案。'
  },
  {
    id: 'PR03',
    title: '分拨中心接近饱和',
    timeRange: '今日全天',
    level: 'medium',
    desc: '广州华南分拨中心当前负荷 88%，连续 3 小时高于 80% 警戒线。',
    suggestion: '建议分流 180 件至佛山二级分拨中心。'
  },
  {
    id: 'PR04',
    title: '西安节点负荷预警',
    timeRange: '明日 06:00 - 12:00',
    level: 'medium',
    desc: '西安西北物流中心负荷 93%，明日早班预计进一步升高。',
    suggestion: '建议增派 2 条干线班次，缓解到件积压。'
  }
]

/** AI 综合评分 */
export const aiScore = {
  total: 92.6,
  dimensions: [
    { name: '时效达成', value: 95 },
    { name: '运力利用', value: 88 },
    { name: '异常控制', value: 91 },
    { name: '客户满意', value: 96 },
    { name: '成本效率', value: 89 }
  ]
}
