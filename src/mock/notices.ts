import type { NoticeItem } from '@/types'

export const notices: NoticeItem[] = [
  {
    id: 'N01',
    title: '异常件紧急提醒',
    desc: '成都温江区 ZL202609110004 生鲜冷链延误超过 2 小时，请立即处理。',
    time: '2 分钟前',
    type: 'error',
    read: false
  },
  {
    id: 'N02',
    title: '高峰期运力预警',
    desc: '高新区 17:30-19:30 预计运力缺口 80 件，建议提前调度。',
    time: '12 分钟前',
    type: 'warn',
    read: false
  },
  {
    id: 'N03',
    title: '客户催单',
    desc: '客户 苏晴 对订单 ZL202609110013 包装损坏问题发起催办。',
    time: '26 分钟前',
    type: 'warn',
    read: false
  },
  {
    id: 'N04',
    title: '签收率达标',
    desc: '今日高新区配送站签收率 98.6%，超目标 1.6 个百分点。',
    time: '1 小时前',
    type: 'success',
    read: true
  },
  {
    id: 'N05',
    title: '干线车辆调度完成',
    desc: '已向重庆方向新增 3 台干线车辆，预计缓解 240 件积压。',
    time: '2 小时前',
    type: 'info',
    read: true
  }
]
