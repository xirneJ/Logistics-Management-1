import type { MapNode, MapRoute } from '@/types'

/** 全国物流节点虚拟数据 */
export const mapNodes: MapNode[] = [
  {
    id: 'CD01',
    name: '成都智慧物流中心',
    type: 'center',
    status: 'busy',
    lng: 104.066,
    lat: 30.572,
    vehicles: 56,
    orders: 2380,
    load: 82,
    manager: '赵启明',
    phone: '028-8888****',
    area: '四川省成都市高新区'
  },
  {
    id: 'BJ01',
    name: '北京华北分拨中心',
    type: 'center',
    status: 'normal',
    lng: 116.407,
    lat: 39.904,
    vehicles: 62,
    orders: 2140,
    load: 71,
    manager: '王海涛',
    phone: '010-6666****',
    area: '北京市大兴区'
  },
  {
    id: 'SH01',
    name: '上海华东物流枢纽',
    type: 'center',
    status: 'normal',
    lng: 121.473,
    lat: 31.23,
    vehicles: 58,
    orders: 1965,
    load: 68,
    manager: '陈思远',
    phone: '021-5555****',
    area: '上海市青浦区'
  },
  {
    id: 'GZ01',
    name: '广州华南分拨中心',
    type: 'center',
    status: 'busy',
    lng: 113.264,
    lat: 23.129,
    vehicles: 49,
    orders: 1720,
    load: 88,
    manager: '李天宇',
    phone: '020-3333****',
    area: '广东省广州市白云区'
  },
  {
    id: 'WH01',
    name: '武汉华中转运中心',
    type: 'hub',
    status: 'normal',
    lng: 114.305,
    lat: 30.593,
    vehicles: 34,
    orders: 1180,
    load: 64,
    manager: '刘振国',
    phone: '027-2222****',
    area: '湖北省武汉市东西湖区'
  },
  {
    id: 'XA01',
    name: '西安西北物流中心',
    type: 'hub',
    status: 'warn',
    lng: 108.94,
    lat: 34.341,
    vehicles: 26,
    orders: 892,
    load: 93,
    manager: '孙立',
    phone: '029-9999****',
    area: '陕西省西安市国际港务区'
  },
  {
    id: 'SY01',
    name: '沈阳东北分拨中心',
    type: 'hub',
    status: 'normal',
    lng: 123.429,
    lat: 41.796,
    vehicles: 22,
    orders: 745,
    load: 58,
    manager: '郑宏',
    phone: '024-7777****',
    area: '辽宁省沈阳市浑南区'
  },
  {
    id: 'XJ01',
    name: '乌鲁木齐西部节点',
    type: 'hub',
    status: 'normal',
    lng: 87.617,
    lat: 43.792,
    vehicles: 14,
    orders: 386,
    load: 47,
    manager: '马俊',
    phone: '0991-444****',
    area: '新疆维吾尔自治区乌鲁木齐市'
  },
  {
    id: 'HZ01',
    name: '杭州智能配送站',
    type: 'station',
    status: 'normal',
    lng: 120.155,
    lat: 30.274,
    vehicles: 18,
    orders: 652,
    load: 61,
    manager: '顾晓东',
    phone: '0571-888****',
    area: '浙江省杭州市余杭区'
  },
  {
    id: 'SZ01',
    name: '深圳智能配送站',
    type: 'station',
    status: 'busy',
    lng: 114.058,
    lat: 22.543,
    vehicles: 21,
    orders: 838,
    load: 86,
    manager: '何俊杰',
    phone: '0755-666****',
    area: '广东省深圳市宝安区'
  },
  {
    id: 'CQ01',
    name: '重庆山城配送站',
    type: 'station',
    status: 'normal',
    lng: 106.551,
    lat: 29.563,
    vehicles: 16,
    orders: 574,
    load: 55,
    manager: '向文',
    phone: '023-1234****',
    area: '重庆市渝北区'
  },
  {
    id: 'KM01',
    name: '昆明西南配送站',
    type: 'station',
    status: 'warn',
    lng: 102.833,
    lat: 24.88,
    vehicles: 12,
    orders: 418,
    load: 90,
    manager: '杨绍云',
    phone: '0871-555****',
    area: '云南省昆明市官渡区'
  }
]

/** 干线运输路线（用于流光动画） */
export const mapRoutes: MapRoute[] = [
  { from: 'CD01', to: 'BJ01', vehicles: 6, load: 88 },
  { from: 'CD01', to: 'SH01', vehicles: 5, load: 79 },
  { from: 'CD01', to: 'GZ01', vehicles: 4, load: 92 },
  { from: 'CD01', to: 'XA01', vehicles: 3, load: 66 },
  { from: 'CD01', to: 'CQ01', vehicles: 3, load: 74 },
  { from: 'CD01', to: 'KM01', vehicles: 2, load: 58 },
  { from: 'BJ01', to: 'SY01', vehicles: 4, load: 71 },
  { from: 'SH01', to: 'HZ01', vehicles: 5, load: 83 },
  { from: 'GZ01', to: 'SZ01', vehicles: 6, load: 87 },
  { from: 'WH01', to: 'CD01', vehicles: 3, load: 62 },
  { from: 'XA01', to: 'XJ01', vehicles: 2, load: 44 },
  { from: 'BJ01', to: 'SH01', vehicles: 5, load: 76 }
]

/** 节点类型字典 */
export const NODE_TYPE_MAP = {
  center: { label: '区域物流中心', color: '#55a5b3', size: 16 },
  hub: { label: '干线转运枢纽', color: '#ffb020', size: 12 },
  station: { label: '城市配送站', color: '#2fb37a', size: 9 }
} as const

/** 节点状态字典 */
export const NODE_STATUS_MAP = {
  normal: { label: '运行正常', color: '#2fb37a' },
  busy: { label: '高负荷运转', color: '#ffb020' },
  warn: { label: '接近饱和', color: '#f4553d' }
} as const

/** 节点详情：按 id 索引 */
export const mapNodeMap: Record<string, MapNode> = mapNodes.reduce(
  (acc, node) => {
    acc[node.id] = node
    return acc
  },
  {} as Record<string, MapNode>
)
