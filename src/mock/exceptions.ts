import type { ExceptionLevel, ExceptionRecord, ExceptionStatus } from '@/types'

export const EXCEPTION_LEVEL_MAP: Record<ExceptionLevel, { label: string; color: string; type: 'danger' | 'warning' | 'info' }> = {
  high: { label: '高危', color: '#f4553d', type: 'danger' },
  medium: { label: '中风险', color: '#ffb020', type: 'warning' },
  low: { label: '低风险', color: '#4a8cf7', type: 'info' }
}

export const EXCEPTION_STATUS_MAP: Record<ExceptionStatus, { label: string; color: string }> = {
  pending: { label: '待处理', color: '#f4553d' },
  processing: { label: '处理中', color: '#ffb020' },
  resolved: { label: '已解决', color: '#2fb37a' }
}

export const exceptionTypes = ['延迟配送', '地址错误', '联系不上客户', '包裹损坏', '天气影响', '交通管制']

export const exceptions: ExceptionRecord[] = [
  {
    id: 'EX20260911001',
    type: '延迟配送',
    level: 'high',
    status: 'pending',
    orderId: 'ZL202609110004',
    customer: '刘洋',
    courier: '吴昊',
    location: '成都市温江区光华大道 88 号',
    time: '2026-09-11 16:02',
    desc: '生鲜冷链包裹因高速路段临时管制延误 3 小时，冷链温控仍在安全区间，需紧急改派。',
    suggestion: '建议切换成都绕城高速备选线路，并同步客户预计到达时间。',
    progress: 0
  },
  {
    id: 'EX20260911002',
    type: '地址错误',
    level: 'high',
    status: 'processing',
    orderId: 'ZL202609110010',
    customer: '郑爽',
    courier: '王强',
    location: '成都市锦江区东大街 120 号',
    time: '2026-09-11 16:30',
    desc: '收件地址门牌号缺失，快递员 2 次到达均无法确认具体楼栋，已致电客户核实中。',
    suggestion: '建议引导客户在 APP 内补充定位并重新生成派送任务。',
    progress: 55
  },
  {
    id: 'EX20260911003',
    type: '联系不上客户',
    level: 'medium',
    status: 'pending',
    orderId: 'ZL202609110005',
    customer: '陈晨',
    courier: '周敏',
    location: '成都市双流区空港国际城',
    time: '2026-09-11 17:10',
    desc: '高价值电子产品，客户电话连续 3 次未接通，按规则不可放置驿站。',
    suggestion: '建议启用短信 + APP 推送双通道通知，2 小时后安排二次派送。',
    progress: 0
  },
  {
    id: 'EX20260911004',
    type: '包裹损坏',
    level: 'high',
    status: 'pending',
    orderId: 'ZL202609110013',
    customer: '苏晴',
    courier: '李娜',
    location: '成都市武侯区桐梓林',
    time: '2026-09-11 17:26',
    desc: '美妆礼盒外包装角部挤压变形，内件待开箱核验，客户已在 APP 内发起理赔申请。',
    suggestion: '建议立即触发保险理赔流程，并安排同品补发优先出库。',
    progress: 0
  },
  {
    id: 'EX20260911005',
    type: '延迟配送',
    level: 'medium',
    status: 'processing',
    orderId: 'ZL202609110011',
    customer: '林晓',
    courier: '赵磊',
    location: '成都市新都区三河场',
    time: '2026-09-11 17:20',
    desc: '大件帐篷受暴雨天气影响，干线车辆降速行驶，预计延迟 1.5 小时送达。',
    suggestion: '建议提前推送气象延误说明，并向客户赠送时效补偿券。',
    progress: 40
  },
  {
    id: 'EX20260911006',
    type: '交通管制',
    level: 'low',
    status: 'pending',
    orderId: 'ZL202609110016',
    customer: '孟凡',
    courier: '周敏',
    location: '成都市双流区航空港',
    time: '2026-09-11 17:58',
    desc: '机场高速临时交通管制，配送车辆需绕行 8 公里，预计影响时效 25 分钟。',
    suggestion: '建议调度系统自动重算最短路径，无需人工干预。',
    progress: 0
  },
  {
    id: 'EX20260911007',
    type: '天气影响',
    level: 'low',
    status: 'resolved',
    orderId: 'ZL202609110009',
    customer: '吴昊',
    courier: '郑爽',
    location: '成都市龙泉驿区洛带古镇',
    time: '2026-09-11 13:12',
    desc: '短时雷阵雨导致派送暂停 20 分钟，已与客户沟通后完成送达。',
    suggestion: '已解决，客户认可处理结果。',
    progress: 100
  },
  {
    id: 'EX20260911008',
    type: '地址错误',
    level: 'medium',
    status: 'resolved',
    orderId: 'ZL202609110006',
    customer: '赵磊',
    courier: '李娜',
    location: '成都市武侯区科华北路',
    time: '2026-09-11 14:26',
    desc: '客户填写的楼栋号与实际不符，快递员现场核实后改派至正确地址。',
    suggestion: '已解决，同步更新客户默认地址簿。',
    progress: 100
  }
]
