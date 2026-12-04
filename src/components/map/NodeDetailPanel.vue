<script setup lang="ts">
import { computed } from 'vue'
import type { MapNode } from '@/types'
import { NODE_STATUS_MAP, NODE_TYPE_MAP } from '@/mock'

const props = defineProps<{ node: MapNode | null }>()

const typeInfo = computed(() => (props.node ? NODE_TYPE_MAP[props.node.type] : NODE_TYPE_MAP.hub))
const statusInfo = computed(() => (props.node ? NODE_STATUS_MAP[props.node.status] : NODE_STATUS_MAP.normal))
</script>

<template>
  <div v-if="node" class="node-detail">
    <div class="node-detail__hero">
      <span class="node-detail__icon" :style="{ background: typeInfo.color }">
        <el-icon><OfficeBuilding /></el-icon>
      </span>
      <div>
        <h3>{{ node.name }}</h3>
        <p>{{ node.area }}</p>
      </div>
    </div>

    <div class="node-detail__tags">
      <span class="nd-tag" :style="{ color: typeInfo.color, background: `${typeInfo.color}1f` }">
        {{ typeInfo.label }}
      </span>
      <span class="nd-tag" :style="{ color: statusInfo.color, background: `${statusInfo.color}1f` }">
        <i class="tag-dot"></i>{{ statusInfo.label }}
      </span>
    </div>

    <div class="node-detail__stats">
      <div class="nd-stat">
        <span class="nd-stat__icon" style="background: linear-gradient(135deg, #8fc8d0, #55a5b3)">
          <el-icon><Van /></el-icon>
        </span>
        <div>
          <p>当前车辆</p>
          <strong class="num-font">{{ node.vehicles }} <small>辆</small></strong>
        </div>
      </div>
      <div class="nd-stat">
        <span class="nd-stat__icon" style="background: linear-gradient(135deg, #c4e3e6, #ff9a2b)">
          <el-icon><Box /></el-icon>
        </span>
        <div>
          <p>处理中订单</p>
          <strong class="num-font">{{ node.orders.toLocaleString() }} <small>件</small></strong>
        </div>
      </div>
    </div>

    <div class="node-detail__load">
      <div class="load-head">
        <span>节点负荷</span>
        <em class="num-font" :style="{ color: statusInfo.color }">{{ node.load }}%</em>
      </div>
      <div class="load-bar">
        <i
          :style="{
            width: `${node.load}%`,
            background:
              node.load > 85
                ? 'linear-gradient(90deg, #ffa58f, #f4553d)'
                : 'linear-gradient(90deg, #c4e3e6, #55a5b3)'
          }"
        ></i>
      </div>
      <p class="load-tip">
        <el-icon><InfoFilled /></el-icon>
        {{ node.load > 85 ? '负荷偏高，建议启动分流预案' : '运行平稳，可承接增量订单' }}
      </p>
    </div>

    <ul class="node-detail__list">
      <li>
        <span>节点编号</span>
        <strong class="num-font">{{ node.id }}</strong>
      </li>
      <li>
        <span>负责人</span>
        <strong>{{ node.manager }}</strong>
      </li>
      <li>
        <span>联系电话</span>
        <strong class="num-font">{{ node.phone }}</strong>
      </li>
      <li>
        <span>坐标位置</span>
        <strong class="num-font">{{ node.lng.toFixed(3) }}, {{ node.lat.toFixed(3) }}</strong>
      </li>
      <li>
        <span>今日吞吐</span>
        <strong class="num-font">{{ (node.orders * 2.6).toFixed(0) }} 件</strong>
      </li>
    </ul>

    <div class="node-detail__actions">
      <el-button type="primary" size="small">
        <el-icon><PhoneFilled /></el-icon>
        <span style="margin-left: 4px">联系节点</span>
      </el-button>
      <el-button size="small">
        <el-icon><DataLine /></el-icon>
        <span style="margin-left: 4px">调度分析</span>
      </el-button>
    </div>
  </div>

  <div v-else class="placeholder-tip">点击地图上的物流节点查看详细信息</div>
</template>

<style scoped>
.node-detail {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.node-detail__hero {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
}

.node-detail__icon {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 15px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 22px;
  box-shadow: 0 12px 24px rgba(85, 165, 179, 0.3);
}

.node-detail__hero h3 {
  font-size: 16px;
  color: var(--text-title);
}

.node-detail__hero p {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.node-detail__tags {
  display: flex;
  gap: 8px;
}

.nd-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 700;
}

.node-detail__stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.nd-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft-2);
  border: 1px solid var(--border-color-light);
  transition: transform 0.26s ease;
}

.nd-stat:hover {
  transform: translateY(-3px);
}

.nd-stat__icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 16px;
}

.nd-stat p {
  font-size: 11px;
  color: var(--text-muted);
}

.nd-stat strong {
  display: block;
  margin-top: 2px;
  font-size: 17px;
  color: var(--text-title);
}

.nd-stat small {
  font-size: 10.5px;
  color: var(--text-muted);
  font-weight: 500;
}

.load-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 7px;
}

.load-head em {
  font-style: normal;
  font-weight: 800;
  font-size: 14px;
}

.load-bar {
  height: 8px;
  border-radius: 99px;
  background: var(--border-color-light);
  overflow: hidden;
}

.load-bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  transition: width 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

.load-tip {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  font-size: 11px;
  color: var(--text-muted);
}

.node-detail__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.node-detail__list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed var(--border-color-light);
  font-size: 12px;
}

.node-detail__list li:last-child {
  border-bottom: none;
}

.node-detail__list span {
  color: var(--text-muted);
}

.node-detail__list strong {
  color: var(--text-primary);
}

.node-detail__actions {
  display: flex;
  gap: 8px;
}
</style>
