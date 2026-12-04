import * as echarts from 'echarts'

/**
 * 加载中国地图 GeoJSON（用于智能物流地图）
 * 优先使用本地内置地图，失败后回退远程数据源；全部失败时返回 false，
 * 页面会自动降级为“科技网格地图”模式。
 */
const REMOTE_SOURCES = [
  'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json',
  'https://cdn.jsdelivr.net/npm/echarts@4.9.0/map/json/china.json'
]

let loadState: 'idle' | 'loading' | 'done' | 'failed' = 'idle'
let loadingPromise: Promise<boolean> | null = null

async function fetchGeoJson(url: string): Promise<any> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 6000)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    window.clearTimeout(timer)
  }
}

export function ensureChinaMap(): Promise<boolean> {
  if (loadState === 'done') return Promise.resolve(true)
  if (loadingPromise) return loadingPromise

  loadingPromise = (async () => {
    loadState = 'loading'
    for (const url of REMOTE_SOURCES) {
      try {
        const geoJson = await fetchGeoJson(url)
        if (geoJson && (geoJson.features || geoJson.type === 'FeatureCollection')) {
          echarts.registerMap('china', geoJson)
          loadState = 'done'
          return true
        }
      } catch {
        // 尝试下一个数据源
      }
    }
    loadState = 'failed'
    return false
  })()

  return loadingPromise
}

export const isChinaMapReady = () => loadState === 'done'
