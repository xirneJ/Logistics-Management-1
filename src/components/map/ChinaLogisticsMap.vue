<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import type { EChartsOption } from 'echarts'
import { useECharts } from '@/composables/useECharts'
import { mapNodes, mapRoutes, NODE_TYPE_MAP } from '@/mock'
import { ensureChinaMap } from '@/utils/chinaMap'
import { cssVar, hexToRgba } from '@/utils/theme'
import type { MapNode } from '@/types'

const emit = defineEmits<{ (e: 'select', node: MapNode): void }>()

const el = ref<HTMLDivElement>()
const ready = ref(false)
const mapMode = ref<'geo' | 'grid'>('geo')
const showRoutes = ref(true)
const showVehicles = ref(true)

const nodeMap = mapNodes.reduce(
  (acc, node) => {
    acc[node.name] = node
    return acc
  },
  {} as Record<string, MapNode>
)

/** 中国经纬度包围盒（降级网格模式使用） */
const BBOX = { lngMin: 73, lngMax: 136, latMin: 17, latMax: 54 }

function buildOption(): EChartsOption {
  if (!ready.value) return {}

  const text = cssVar('--text-secondary', '#8a7159')
  const title = cssVar('--text-title', '#2f2116')
  const panel = cssVar('--bg-card-solid', '#ffffff')
  const dark = document.documentElement.classList.contains('dark')

  const nodeColors: Record<string, string> = {
    center: NODE_TYPE_MAP.center.color,
    hub: NODE_TYPE_MAP.hub.color,
    station: NODE_TYPE_MAP.station.color
  }

  const geoCoord = (name: string) => {
    const node = nodeMap[name]
    return node ? [node.lng, node.lat] : [104.066, 30.572]
  }

  const nodeSeriesData = mapNodes.map((node) => ({
    name: node.name,
    value: [node.lng, node.lat, node.orders],
    symbolSize: node.type === 'center' ? 18 : node.type === 'hub' ? 14 : 11,
    itemStyle: {
      color: nodeColors[node.type],
      shadowBlur: 16,
      shadowColor: nodeColors[node.type]
    }
  }))

  const lineData = mapRoutes.map((route) => {
    const from = nodeMapByKey(route.from)
    const to = nodeMapByKey(route.to)
    return {
      coords: [
        [from.lng, from.lat],
        [to.lng, to.lat]
      ],
      value: route.vehicles
    }
  })

  function nodeMapByKey(id: string) {
    return mapNodes.find((item) => item.id === id) ?? mapNodes[0]
  }

  const vehicleData = mapRoutes.flatMap((route, index) => {
    const from = nodeMapByKey(route.from)
    const to = nodeMapByKey(route.to)
    return [0.32, 0.68].map((ratio, i) => ({
      name: `干线车辆 ${index + 1}-${i + 1}`,
      value: [
        from.lng + (to.lng - from.lng) * ratio,
        from.lat + (to.lat - from.lat) * ratio,
        1
      ]
    }))
  })

  const coordinateSystem = mapMode.value === 'geo' ? ('geo' as const) : ('cartesian2d' as const)

  const base: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: panel,
      borderColor: hexToRgba('#55a5b3', 0.35),
      textStyle: { color: title, fontSize: 12 },
      extraCssText: 'border-radius:12px;box-shadow:0 12px 30px rgba(206,126,54,.25);',
      formatter: (params: any) => {
        const node = nodeMap[params.name]
        if (node) {
          return `<b>${node.name}</b><br/>当前车辆：${node.vehicles} 辆<br/>处理中订单：${node.orders} 件<br/>节点负荷：${node.load}%`
        }
        return params.name
      }
    },
    series: []
  }

  if (mapMode.value === 'geo') {
    base.geo = {
      map: 'china',
      roam: true,
      zoom: 1.18,
      top: '6%',
      bottom: '4%',
      label: { show: false },
      itemStyle: {
        areaColor: dark ? '#3a2a1e' : '#f8e2c5',
        borderColor: dark ? '#7a5334' : '#e8b98c',
        borderWidth: 1,
        shadowColor: 'rgba(40,127,145,.35)',
        shadowBlur: 18
      },
      emphasis: {
        label: { show: true, color: dark ? '#fff3e3' : '#4a382a', fontSize: 11, fontWeight: 600 },
        itemStyle: {
          areaColor: dark ? '#5c3d24' : '#ffdcae',
          borderColor: '#55a5b3',
          borderWidth: 1.6
        }
      },
      select: { itemStyle: { areaColor: '#ffcf9b' }, label: { show: false } }
    }
  } else {
    base.grid = { left: 20, right: 20, top: 20, bottom: 20 }
    base.xAxis = {
      type: 'value',
      min: BBOX.lngMin,
      max: BBOX.lngMax,
      show: false
    }
    base.yAxis = {
      type: 'value',
      min: BBOX.latMin,
      max: BBOX.latMax,
      show: false
    }
  }

  const series: any[] = []

  if (showRoutes.value) {
    series.push({
      type: 'lines',
      coordinateSystem,
      polyline: false,
      zlevel: 2,
      effect: {
        show: true,
        period: 4.5,
        trailLength: 0.55,
        symbol: 'arrow',
        symbolSize: 7,
        color: '#c4e3e6'
      },
      lineStyle: {
        color: hexToRgba('#55a5b3', 0.5),
        width: 1.6,
        curveness: 0.22,
        shadowBlur: 8,
        shadowColor: hexToRgba('#55a5b3', 0.6)
      },
      data: lineData
    })
  }

  if (showVehicles.value) {
    series.push({
      type: 'scatter',
      coordinateSystem,
      zlevel: 3,
      symbol: 'diamond',
      symbolSize: 9,
      itemStyle: {
        color: '#fff3e3',
        borderColor: '#55a5b3',
        borderWidth: 2,
        shadowBlur: 10,
        shadowColor: '#55a5b3'
      },
      data: vehicleData
    })
  }

  series.push({
    type: 'effectScatter',
    coordinateSystem,
    zlevel: 4,
    rippleEffect: { brushType: 'stroke', scale: 3.2, period: 4 },
    label: {
      show: true,
      position: 'right',
      formatter: '{b}',
      color: text,
      fontSize: 10.5,
      fontWeight: 500
    },
    emphasis: { label: { show: true, color: title, fontWeight: 700 } },
    data: nodeSeriesData
  })

  base.series = series
  return base
}

const { chart, render } = useECharts(el, buildOption)

watch([showRoutes, showVehicles], () => {
  if (ready.value) render()
})

onMounted(async () => {
  const ok = await ensureChinaMap()
  mapMode.value = ok ? 'geo' : 'grid'
  ready.value = true
  render()

  window.setTimeout(() => {
    chart.value?.on('click', (params: any) => {
      const node = nodeMap[params.name]
      if (node) emit('select', node)
    })
  }, 60)
})

defineExpose({ render, mapMode, showRoutes, showVehicles })
</script>

<template>
  <div class="cn-map">
    <div ref="el" class="cn-map__chart"></div>

    <transition name="route-fade">
      <div v-if="mapMode === 'grid'" class="cn-map__tip">
        <el-icon><WarningFilled /></el-icon>
        未能加载在线地图数据，已切换为像素坐标网格模式（节点与流光路线依然可用）
      </div>
    </transition>

    <div class="cn-map__legend">
      <span><i style="background: #55a5b3"></i>区域物流中心</span>
      <span><i style="background: #c4e3e6"></i>干线枢纽</span>
      <span><i style="background: #2fb37a"></i>城市配送站</span>
      <span><i class="diamond"></i>在途车辆</span>
      <span><i class="flow"></i>流光路线</span>
    </div>
  </div>
</template>

<style scoped>
.cn-map {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 420px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--map-bg);
}

.cn-map__chart {
  width: 100%;
  height: 100%;
}

.cn-map__tip {
  position: absolute;
  left: 50%;
  top: 10px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 99px;
  font-size: 11.5px;
  color: #a15f1c;
  background: rgba(255, 236, 210, 0.92);
  border: 1px solid rgba(255, 168, 92, 0.6);
  white-space: nowrap;
}

.cn-map__legend {
  position: absolute;
  left: 14px;
  bottom: 12px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 7px 14px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid var(--border-color);
  font-size: 11px;
  color: var(--text-secondary);
  backdrop-filter: blur(8px);
}

html.dark .cn-map__legend {
  background: rgba(38, 27, 20, 0.86);
}

.cn-map__legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.cn-map__legend i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.cn-map__legend .diamond {
  border-radius: 2px;
  background: #fff3e3;
  border: 2px solid #55a5b3;
  width: 8px;
  height: 8px;
  transform: rotate(45deg);
}

.cn-map__legend .flow {
  width: 18px;
  height: 3px;
  border-radius: 99px;
  background: linear-gradient(90deg, #55a5b3, #c4e3e6);
}
</style>
