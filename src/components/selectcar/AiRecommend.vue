<script setup lang="ts">
import { computed } from 'vue'
import { CARGO_TYPE_MAP, FRAGILITY_MAP } from '@/mock'
import { vehicleMap } from '@/mock'
import type { GoodsForm, RiskResult, Vehicle } from '@/types'

const props = defineProps<{
  goods: GoodsForm
  recommendVehicle: Vehicle
  risk: RiskResult
}>()

const emit = defineEmits<{
  (e: 'pick'): void
  (e: 'more'): void
}>()

const summary = computed(() => {
  const fragility = FRAGILITY_MAP[props.goods.fragility].label
  const valueText =
    props.goods.valueYuan >= 10000
      ? '高价值'
      : props.goods.valueYuan >= 1000
        ? '中价值'
        : '普通价值'
  return `${valueText} · ${fragility}货物`
})

const tips = [
  '独立货仓',
  '减少混装碰撞',
  '空间充足',
  '支持防震运输',
  '适合高价值易碎品'
]

const reasonExtra = computed(() => {
  const list = [...tips]
  if (props.recommendVehicle.refrigerated) list.push('恒温冷链运输')
  if (props.recommendVehicle.spaceM3 >= 25) list.push('空间充足，可堆叠')
  if (props.recommendVehicle.shockLevel === 'high') list.push('高强度减震悬挂')
  return list.slice(0, 5)
})
</script>

<template>
  <div class="ai-recommend">
    <div class="ai-recommend__head">
      <span class="ai-recommend__tag">
        <el-icon><MagicStick /></el-icon>
        AI 运输分析
      </span>
      <h3>您的货物属于 <em>{{ summary }}</em></h3>
      <p>系统已根据您的货物特点、重量、体积与运输距离，从 5 种车型中推荐最优方案</p>
    </div>

    <div class="ai-recommend__main">
      <div class="ai-recommend__pick" :style="{ background: recommendVehicle.gradient }">
        <span class="ai-recommend__emoji">{{ recommendVehicle.emoji }}</span>
        <div>
          <span>推荐车型</span>
          <strong>{{ recommendVehicle.name }}</strong>
          <i>安全指数 {{ '★'.repeat(recommendVehicle.safetyStars) }}{{ '☆'.repeat(5 - recommendVehicle.safetyStars) }}</i>
        </div>
      </div>

      <div class="ai-recommend__reasons">
        <h4>推荐理由</h4>
        <ul>
          <li v-for="(item, i) in reasonExtra" :key="i">
            <el-icon><CircleCheckFilled /></el-icon>
            {{ item }}
          </li>
        </ul>
      </div>
    </div>

    <div class="ai-recommend__meta">
      <div class="meta-cell">
        <span>货物</span>
        <strong>{{ CARGO_TYPE_MAP[goods.cargoType].label }} · {{ goods.weightKg }}kg</strong>
      </div>
      <div class="meta-cell">
        <span>路线</span>
        <strong>{{ goods.from }} → {{ goods.to }}</strong>
      </div>
      <div class="meta-cell">
        <span>预计风险</span>
        <strong :class="['risk', 'risk--' + risk.level]">
          {{ risk.level === 'low' ? '低风险' : risk.level === 'medium' ? '中风险' : '高风险' }}
        </strong>
      </div>
    </div>

    <div class="ai-recommend__actions">
      <el-button type="primary" size="large" round @click="emit('pick')">
        <el-icon><Select /></el-icon>
        <span style="margin-left: 6px">选择推荐车辆</span>
      </el-button>
      <el-button size="large" round @click="emit('more')">
        <el-icon><Grid /></el-icon>
        <span style="margin-left: 6px">查看其他车型</span>
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.ai-recommend {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px 24px;
  border-radius: 18px;
  background:
    linear-gradient(var(--bg-card), var(--bg-card)) padding-box,
    linear-gradient(135deg, #55a5b3, #ff4d6d) border-box;
  border: 1.5px solid transparent;
  box-shadow: 0 18px 38px rgba(85, 165, 179, 0.18);
  overflow: hidden;
}

.ai-recommend::after {
  content: '';
  position: absolute;
  top: -30%;
  right: -10%;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(40, 127, 145, 0.18), transparent 70%);
  pointer-events: none;
}

.ai-recommend__head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
  z-index: 1;
}

.ai-recommend__tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  align-self: flex-start;
  padding: 4px 11px;
  border-radius: 99px;
  background: linear-gradient(135deg, #55a5b3, #ff4d6d);
  color: #fff;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 1px;
}

.ai-recommend__head h3 {
  font-size: 18px;
  color: var(--text-title);
  letter-spacing: 0.4px;
}

.ai-recommend__head h3 em {
  font-style: normal;
  background: linear-gradient(135deg, #55a5b3, #ff4d6d);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.ai-recommend__head p {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.ai-recommend__main {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.ai-recommend__pick {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 14px;
  color: #fff;
  box-shadow: 0 12px 28px rgba(85, 165, 179, 0.3);
}

.ai-recommend__pick span {
  font-size: 40px;
}

.ai-recommend__pick span:first-child {
  margin-right: 6px;
}

.ai-recommend__pick > div > span {
  font-size: 11px;
  letter-spacing: 1px;
  opacity: 0.9;
}

.ai-recommend__pick strong {
  display: block;
  margin-top: 2px;
  font-size: 17px;
  font-weight: 800;
}

.ai-recommend__pick i {
  display: block;
  margin-top: 4px;
  font-style: normal;
  font-size: 13px;
  letter-spacing: 2px;
  color: #ffe9d2;
}

.ai-recommend__reasons h4 {
  font-size: 13px;
  color: var(--text-title);
  margin-bottom: 8px;
}

.ai-recommend__reasons ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px 14px;
}

.ai-recommend__reasons li {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.ai-recommend__reasons li .el-icon {
  color: #2fb37a;
  flex-shrink: 0;
}

.ai-recommend__meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  position: relative;
  z-index: 1;
}

.meta-cell {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-soft);
  border: 1px dashed var(--border-color);
}

.meta-cell span {
  display: block;
  font-size: 10.5px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.meta-cell strong {
  font-size: 13px;
  color: var(--text-title);
}

.meta-cell strong.risk--low {
  color: #2fb37a;
}

.meta-cell strong.risk--medium {
  color: #c8631d;
}

.meta-cell strong.risk--high {
  color: #f4553d;
}

.ai-recommend__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}
</style>