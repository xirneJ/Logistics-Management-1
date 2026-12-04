<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { mapNodes, mapRoutes, NODE_STATUS_MAP, NODE_TYPE_MAP } from '@/mock'
import type { MapNode } from '@/types'
import PanelCard from '@/components/common/PanelCard.vue'
import ChinaLogisticsMap from '@/components/map/ChinaLogisticsMap.vue'
import NodeDetailPanel from '@/components/map/NodeDetailPanel.vue'

const activeNode = ref<MapNode | null>(mapNodes[0])
const showRoutes = ref(true)
const showVehicles = ref(true)
const mapRef = ref<InstanceType<typeof ChinaLogisticsMap>>()

const onSelect = (node: MapNode) => {
  activeNode.value = node
}

const syncToggle = () => {
  if (!mapRef.value) return
  mapRef.value.showRoutes = showRoutes.value
  mapRef.value.showVehicles = showVehicles.value
}

const totalVehicles = computed(() => mapNodes.reduce((sum, node) => sum + node.vehicles, 0))
const totalOrders = computed(() => mapNodes.reduce((sum, node) => sum + node.orders, 0))

/** 模拟实时波动 */
const liveVehicles = ref(totalVehicles.value)
const liveOrders = ref(totalOrders.value)
const liveTimer = window.setInterval(() => {
  liveVehicles.value = Math.max(200, liveVehicles.value + Math.round((Math.random() - 0.5) * 8))
  liveOrders.value = Math.max(8000, liveOrders.value + Math.round((Math.random() - 0.42) * 90))
}, 3200)

onMounted(() => syncToggle())
onUnmounted(() => window.clearInterval(liveTimer))
</script>

<template>
  <div class="page-wrap">
    <div class="page-head">
      <div>
        <h1 class="page-head__title">
          智能物流地图 <span>Logistics Map</span>
        </h1>
        <p class="page-head__desc">全国物流节点、配送中心、运输车辆与快递员位置实时可视化监控</p>
      </div>
      <div class="map-switch">
        <el-switch v-model="showRoutes" active-text="流光路线" @change="syncToggle" />
        <el-switch v-model="showVehicles" active-text="在途车辆" @change="syncToggle" />
      </div>
    </div>

    <el-row :gutter="18">
      <el-col :xs="24" :lg="17" class="mb-18">
        <PanelCard title="全国物流网络态势" sub="暖色科技地图 · 点击节点查看详情" height="592px">
          <template #extra>
            <span class="live-badge">
              <i></i>
              实时刷新
            </span>
          </template>
          <div class="map-slot">
            <ChinaLogisticsMap ref="mapRef" @select="onSelect" />
          </div>
        </PanelCard>
      </el-col>

      <el-col :xs="24" :lg="7" class="mb-18">
        <PanelCard title="节点实时详情" sub="Node Insight" height="592px">
          <NodeDetailPanel :node="activeNode" />
        </PanelCard>
      </el-col>
    </el-row>

    <PanelCard title="全国运力总览" sub="实时汇总" :hoverable="false">
      <div class="overview-bar">
        <div class="ov-item">
          <span class="ov-item__icon" style="background: linear-gradient(135deg, #8fc8d0, #55a5b3)">
            <el-icon><OfficeBuilding /></el-icon>
          </span>
          <div>
            <p>物流节点总数</p>
            <strong class="num-font">{{ mapNodes.length }} <small>个</small></strong>
          </div>
        </div>
        <div class="ov-item">
          <span class="ov-item__icon" style="background: linear-gradient(135deg, #c4e3e6, #ff9a2b)">
            <el-icon><Van /></el-icon>
          </span>
          <div>
            <p>在途车辆</p>
            <strong class="num-font">{{ liveVehicles }} <small>辆</small></strong>
          </div>
        </div>
        <div class="ov-item">
          <span class="ov-item__icon" style="background: linear-gradient(135deg, #7fd8a8, #2fb37a)">
            <el-icon><Box /></el-icon>
          </span>
          <div>
            <p>处理中订单</p>
            <strong class="num-font">{{ liveOrders.toLocaleString() }} <small>件</small></strong>
          </div>
        </div>
        <div class="ov-item">
          <span class="ov-item__icon" style="background: linear-gradient(135deg, #ffa58f, #f4553d)">
            <el-icon><Connection /></el-icon>
          </span>
          <div>
            <p>干线线路</p>
            <strong class="num-font">{{ mapRoutes.length }} <small>条</small></strong>
          </div>
        </div>
      </div>
    </PanelCard>

    <PanelCard title="物流节点列表" sub="点击卡片可在上方地图中定位查看" class="mt-14">
      <div class="node-grid">
        <button
          v-for="node in mapNodes"
          :key="node.id"
          class="node-chip"
          :class="{ 'is-active': activeNode?.id === node.id }"
          @click="onSelect(node)"
        >
          <span class="node-chip__dot" :style="{ background: NODE_TYPE_MAP[node.type].color }"></span>
          <div class="node-chip__body">
            <strong>{{ node.name }}</strong>
            <p>
              {{ NODE_TYPE_MAP[node.type].label }} · {{ node.vehicles }} 辆车 · {{ node.orders }} 件
            </p>
          </div>
          <span class="node-chip__status" :style="{ color: NODE_STATUS_MAP[node.status].color }">
            {{ node.load }}%
          </span>
        </button>
      </div>
    </PanelCard>
  </div>
</template>

<style scoped>
.map-switch {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xs);
}

.map-slot {
  height: 516px;
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 11px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 600;
  color: #2fb37a;
  background: rgba(47, 179, 122, 0.12);
}

.live-badge i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #2fb37a;
  animation: dotPulse 1.8s infinite;
}

@keyframes dotPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(47, 179, 122, 0.6);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(47, 179, 122, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(47, 179, 122, 0);
  }
}

.overview-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.ov-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 15px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  transition: transform 0.28s ease, box-shadow 0.28s ease;
}

.ov-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.ov-item__icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 13px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 19px;
}

.ov-item p {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.ov-item strong {
  display: block;
  margin-top: 3px;
  font-size: 20px;
  font-weight: 800;
  color: var(--text-title);
}

.ov-item small {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

.node-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1400px) {
  .node-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .overview-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.node-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.node-chip:hover {
  transform: translateY(-4px);
  border-color: rgba(40, 127, 145, 0.5);
  box-shadow: var(--shadow-md);
}

.node-chip.is-active {
  border-color: transparent;
  background: var(--brand-gradient);
  box-shadow: 0 14px 28px rgba(85, 165, 179, 0.3);
}

.node-chip__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 10px currentColor;
}

.node-chip__body {
  flex: 1;
  min-width: 0;
}

.node-chip__body strong {
  display: block;
  font-size: 12.5px;
  color: var(--text-title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-chip__body p {
  margin-top: 3px;
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-chip__status {
  font-size: 14px;
  font-weight: 800;
  flex-shrink: 0;
}

.node-chip.is-active .node-chip__body strong,
.node-chip.is-active .node-chip__body p,
.node-chip.is-active .node-chip__status {
  color: #fff;
}
</style>
