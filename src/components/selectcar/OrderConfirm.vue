<script setup lang="ts">
import { computed, ref } from 'vue'
import { CARGO_TYPE_MAP, FRAGILITY_MAP, PROTECTION_MAP } from '@/mock'
import { estimateHours } from '@/utils/selectCar'
import type { GoodsForm, Vehicle } from '@/types'

const props = defineProps<{
  goods: GoodsForm
  vehicle: Vehicle
  price: number
  safeMode: boolean
  riskLevel: 'low' | 'medium' | 'high'
}>()

const emit = defineEmits<{
  (e: 'submit', payload: { saveAsPlan: boolean; planName: string }): void
  (e: 'prev'): void
}>()

const hours = computed(() => estimateHours(props.goods.from, props.goods.to))
const totalHours = computed(() => `${hours.value} 小时`)
const arriveTime = computed(() => {
  const d = new Date()
  d.setHours(d.getHours() + hours.value)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
})

const saveAsPlan = ref(true)
const planName = ref(`${props.goods.from}-${props.goods.to} ${CARGO_TYPE_MAP[props.goods.cargoType].label}`)

const submit = () => emit('submit', { saveAsPlan: saveAsPlan.value, planName: planName.value.trim() })
</script>

<template>
  <div class="order-confirm">
    <header class="order-confirm__head">
      <div>
        <h2>
          <el-icon><Tickets /></el-icon>
          货物信息
        </h2>
        <p>请再次核对货物信息，确认无误后下单</p>
      </div>
      <button class="order-confirm__back" type="button" @click="emit('prev')">
        <el-icon><Back /></el-icon>
        返回重新选车
      </button>
    </header>

    <section class="order-confirm__grid">
      <!-- 货物 -->
      <div class="card-block">
        <div class="card-block__head">
          <span class="card-block__icon card-block__icon--cargo">
            <el-icon><Box /></el-icon>
          </span>
          <strong>货物详情</strong>
        </div>
        <ul class="card-list">
          <li>
            <span>类型</span>
            <strong>{{ CARGO_TYPE_MAP[goods.cargoType].label }}</strong>
          </li>
          <li>
            <span>重量</span>
            <strong class="num-font">{{ goods.weightKg }} kg</strong>
          </li>
          <li>
            <span>体积</span>
            <strong class="num-font">{{ goods.volume.length }}×{{ goods.volume.width }}×{{ goods.volume.height }} cm</strong>
          </li>
          <li>
            <span>易碎程度</span>
            <strong :style="{ color: FRAGILITY_MAP[goods.fragility].color }">
              {{ FRAGILITY_MAP[goods.fragility].label }}
            </strong>
          </li>
          <li>
            <span>包裹价值</span>
            <strong class="num-font">¥{{ goods.valueYuan.toLocaleString() }}</strong>
          </li>
          <li v-if="goods.protection.length">
            <span>特殊保护</span>
            <strong>
              <em v-for="p in goods.protection" :key="p" :class="'prot prot--' + p">
                {{ PROTECTION_MAP[p].emoji }} {{ PROTECTION_MAP[p].label }}
              </em>
            </strong>
          </li>
        </ul>
      </div>

      <!-- 车型 -->
      <div class="card-block">
        <div class="card-block__head">
          <span class="card-block__icon card-block__icon--vehicle" :style="{ background: vehicle.gradient }">
            <span class="emoji">{{ vehicle.emoji }}</span>
          </span>
          <strong>选择车型</strong>
          <span class="card-block__badge" v-if="safeMode">🛡 安全模式</span>
        </div>
        <div class="vehicle-block">
          <h4>{{ vehicle.name }}</h4>
          <p>{{ vehicle.special }}</p>
          <div class="vehicle-block__metrics">
            <div>
              <span>载重</span>
              <strong class="num-font">{{ vehicle.loadTon }}<small> 吨</small></strong>
            </div>
            <div>
              <span>空间</span>
              <strong class="num-font">{{ vehicle.spaceM3 }}<small> m³</small></strong>
            </div>
            <div>
              <span>安全</span>
              <strong>{{ '★'.repeat(vehicle.safetyStars) }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- 路线 -->
      <div class="card-block card-block--route">
        <div class="card-block__head">
          <span class="card-block__icon card-block__icon--route">
            <el-icon><Position /></el-icon>
          </span>
          <strong>运输路线</strong>
        </div>
        <div class="route-line">
          <div class="route-line__node">
            <span class="dot dot--start"></span>
            <strong>{{ goods.from }}</strong>
            <i>起点</i>
          </div>
          <div class="route-line__bar">
            <i></i>
            <em class="route-line__truck">🚚</em>
          </div>
          <div class="route-line__node">
            <span class="dot dot--end"></span>
            <strong>{{ goods.to }}</strong>
            <i>预计 {{ arriveTime }} 到达</i>
          </div>
        </div>
        <div class="route-meta">
          <div>
            <span>运输时长</span>
            <strong class="num-font">{{ totalHours }}</strong>
          </div>
          <div>
            <span>运输费用</span>
            <strong class="num-font price">¥{{ price.toLocaleString() }}</strong>
          </div>
          <div>
            <span>破损风险</span>
            <strong :class="'risk--' + riskLevel">
              {{ riskLevel === 'low' ? '低风险' : riskLevel === 'medium' ? '中风险' : '高风险' }}
            </strong>
          </div>
        </div>
      </div>
    </section>

    <section class="order-confirm__safety">
      <h4>安全保障</h4>
      <div class="safety-grid">
        <span><el-icon><CircleCheckFilled /></el-icon>{{ vehicle.independentCabin ? '独立货仓' : '高强度悬挂' }}</span>
        <span><el-icon><CircleCheckFilled /></el-icon>{{ vehicle.shockLevel === 'high' ? '高强度防震' : '基础防震' }}</span>
        <span><el-icon><CircleCheckFilled /></el-icon>{{ vehicle.refrigerated ? '恒温冷链' : '专人配送' }}</span>
        <span><el-icon><CircleCheckFilled /></el-icon>运输轨迹实时追踪</span>
        <span><el-icon><CircleCheckFilled /></el-icon>智能调度最近车辆</span>
        <span><el-icon><CircleCheckFilled /></el-icon>{{ safeMode ? '优先派单安全方案' : '标准运输时效' }}</span>
      </div>
    </section>

    <section class="order-confirm__save">
      <el-checkbox v-model="saveAsPlan" size="large">
        保存为「常用方案」，方便下次一键复用
      </el-checkbox>
      <el-input
        v-if="saveAsPlan"
        v-model="planName"
        placeholder="方案名称"
        size="default"
        clearable
        style="margin-top: 10px; max-width: 360px"
      />
    </section>

    <footer class="order-confirm__actions">
      <el-button size="large" round @click="emit('prev')">返回车辆列表</el-button>
      <el-button type="primary" size="large" round @click="submit">
        <el-icon><Select /></el-icon>
        <span style="margin-left: 6px">确认车辆并下单</span>
      </el-button>
    </footer>
  </div>
</template>

<style scoped>
.order-confirm {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.order-confirm__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.order-confirm__head h2 {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  color: var(--text-title);
}

.order-confirm__head h2 .el-icon {
  color: var(--brand-primary);
}

.order-confirm__head p {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.order-confirm__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 99px;
  border: 1px solid var(--border-color);
  background: var(--bg-soft);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.24s ease;
}

.order-confirm__back:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary-dark);
}

.order-confirm__grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1.4fr;
  gap: 14px;
}

.card-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border-radius: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xs);
}

.card-block__head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-block__head strong {
  font-size: 14px;
  color: var(--text-title);
}

.card-block__icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  font-size: 14px;
  color: #fff;
  background: var(--brand-gradient);
  box-shadow: 0 6px 14px rgba(40, 127, 145, 0.3);
}

.card-block__icon--cargo {
  background: linear-gradient(135deg, #c4e3e6, #55a5b3);
}

.card-block__icon--route {
  background: linear-gradient(135deg, #4a8cf7, #2c6cd4);
}

.card-block__icon--vehicle .emoji {
  font-size: 17px;
}

.card-block__badge {
  margin-left: auto;
  padding: 2px 9px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 700;
  color: #1f9b66;
  background: rgba(47, 179, 122, 0.18);
  border: 1px solid rgba(47, 179, 122, 0.4);
}

.card-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.card-list li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--border-color-light);
  font-size: 12.5px;
}

.card-list li:last-child {
  border-bottom: none;
}

.card-list li span {
  color: var(--text-muted);
}

.card-list li strong {
  font-weight: 600;
  color: var(--text-primary);
  text-align: right;
}

.prot {
  display: inline-block;
  margin: 2px 4px 2px 0;
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 11px;
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
  font-weight: 600;
  font-style: normal;
}

.vehicle-block h4 {
  font-size: 16px;
  color: var(--text-title);
}

.vehicle-block p {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.vehicle-block__metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.vehicle-block__metrics div {
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bg-soft);
}

.vehicle-block__metrics span {
  display: block;
  font-size: 10.5px;
  color: var(--text-muted);
}

.vehicle-block__metrics strong {
  display: block;
  margin-top: 3px;
  font-size: 13px;
  color: var(--text-title);
}

.vehicle-block__metrics strong small {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

.route-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 4px;
}

.route-line__node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.route-line__node .dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 0 0 1px var(--border-color);
}

.dot--start {
  background: #2fb37a;
}

.dot--end {
  background: #f4553d;
}

.route-line__node strong {
  font-size: 13px;
  color: var(--text-title);
}

.route-line__node i {
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
}

.route-line__bar {
  flex: 1;
  position: relative;
  height: 6px;
  border-radius: 99px;
  background: linear-gradient(90deg, #2fb37a, #c4e3e6, #f4553d);
}

.route-line__bar i {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #2fb37a, #c4e3e6);
  border-radius: 99px;
}

/* 卡车垂直居中骑在道路上，避免与城市文字重叠 */
.route-line__truck {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 17px;
  line-height: 1;
  filter: drop-shadow(0 3px 5px rgba(40, 127, 145, 0.4));
  animation: truckShake 1.6s ease-in-out infinite;
}

@keyframes truckShake {
  0%, 100% { transform: translate(-50%, -50%) translateY(0); }
  50% { transform: translate(-50%, -50%) translateY(-2px); }
}

.route-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.route-meta div {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-soft);
  text-align: center;
}

.route-meta span {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
}

.route-meta strong {
  display: block;
  margin-top: 3px;
  font-size: 16px;
  color: var(--text-title);
}

.route-meta strong.price {
  color: #55a5b3;
  font-weight: 800;
}

.route-meta strong.risk--low {
  color: #2fb37a;
}

.route-meta strong.risk--medium {
  color: #c8631d;
}

.route-meta strong.risk--high {
  color: #f4553d;
}

.order-confirm__safety {
  padding: 16px 18px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(47, 179, 122, 0.12), rgba(255, 217, 121, 0.08));
  border: 1px solid rgba(47, 179, 122, 0.3);
}

.order-confirm__safety h4 {
  font-size: 13px;
  color: var(--text-title);
  margin-bottom: 10px;
}

.safety-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.safety-grid span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.safety-grid span .el-icon {
  color: #2fb37a;
}

.order-confirm__save {
  padding: 12px 16px;
  border-radius: 12px;
  background: var(--bg-soft);
  border: 1px dashed var(--border-color);
}

.order-confirm__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.order-confirm__actions .el-button {
  padding: 0 28px;
  height: 44px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
}
</style>