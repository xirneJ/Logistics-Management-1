<script setup lang="ts">
import { computed } from 'vue'
import type { Vehicle, VehicleKey } from '@/types'
import { vehicleMap } from '@/mock'

const props = defineProps<{
  vehicleKeys: VehicleKey[]
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'select', key: VehicleKey): void
}>()

const items = computed<Vehicle[]>(() => props.vehicleKeys.map((k) => vehicleMap[k]).filter(Boolean))

const close = () => emit('update:visible', false)

const maxPrice = computed(() => Math.max(...items.value.map((v) => v.priceStart), 1))
const maxSpace = computed(() => Math.max(...items.value.map((v) => v.spaceM3), 1))
const maxLoad = computed(() => Math.max(...items.value.map((v) => v.loadTon), 1))

const pct = (val: number, max: number) => Math.round((val / max) * 100)

const shockText = (v: Vehicle) => (v.shockLevel === 'high' ? '高' : '中')
</script>

<template>
  <el-drawer
    :model-value="visible"
    direction="rtl"
    size="860px"
    :with-header="false"
    :modal-class="'compare-modal'"
    @update:model-value="(v: boolean) => emit('update:visible', v)"
  >
    <div class="compare">
      <header class="compare__head">
        <div>
          <h2>车辆对比 <span>Vehicle Compare</span></h2>
          <p>同时对比 {{ items.length }} 种车辆的关键指标，直观选择更合适的车型</p>
        </div>
        <button class="compare__close" type="button" @click="close">
          <el-icon><Close /></el-icon>
        </button>
      </header>

      <div v-if="!items.length" class="compare__empty">
        <el-icon><InfoFilled /></el-icon>
        暂未选择对比车辆，请在车辆卡片中点击「加入对比」。
      </div>

      <div v-else class="compare__grid" :style="{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }">
        <div v-for="item in items" :key="item.key" class="compare__col">
          <div class="compare__hero" :style="{ background: item.gradient }">
            <span class="compare__emoji">{{ item.emoji }}</span>
            <strong>{{ item.name }}</strong>
            <p>{{ item.special }}</p>
          </div>

          <ul class="compare__list">
            <li>
              <span>载重</span>
              <strong class="num-font">{{ item.loadTon }} 吨</strong>
              <div class="bar">
                <i :style="{ width: pct(item.loadTon, maxLoad) + '%', background: item.gradient }"></i>
              </div>
            </li>
            <li>
              <span>空间</span>
              <strong class="num-font">{{ item.spaceM3 }} m³</strong>
              <div class="bar">
                <i :style="{ width: pct(item.spaceM3, maxSpace) + '%', background: item.gradient }"></i>
              </div>
            </li>
            <li>
              <span>安全指数</span>
              <strong class="num-font">{{ '★'.repeat(item.safetyStars) }}{{ '☆'.repeat(5 - item.safetyStars) }}</strong>
              <div class="bar">
                <i :style="{ width: item.safetyStars * 20 + '%', background: item.gradient }"></i>
              </div>
            </li>
            <li>
              <span>防震能力</span>
              <strong>{{ shockText(item) }}</strong>
              <div class="bar">
                <i :style="{ width: (item.shockLevel === 'high' ? 92 : 60) + '%', background: item.gradient }"></i>
              </div>
            </li>
            <li>
              <span>独立货仓</span>
              <strong :class="item.independentCabin ? 'ok' : 'no'">
                {{ item.independentCabin ? '✓ 是' : '× 否' }}
              </strong>
            </li>
            <li>
              <span>恒温冷链</span>
              <strong :class="item.refrigerated ? 'ok' : 'no'">
                {{ item.refrigerated ? '✓ 是' : '× 否' }}
              </strong>
            </li>
            <li>
              <span>易碎品</span>
              <strong :class="item.independentCabin ? 'ok' : item.key === 'medium' ? 'mid' : 'no'">
                {{ item.independentCabin ? '推荐' : item.key === 'medium' ? '一般' : '一般' }}
              </strong>
            </li>
            <li>
              <span>运输价格</span>
              <strong class="num-font price">¥{{ item.priceStart }} 起</strong>
              <div class="bar">
                <i
                  :style="{
                    width: pct(item.priceStart, maxPrice) + '%',
                    background: `linear-gradient(90deg, #c4e3e6, #55a5b3)`
                  }"
                ></i>
              </div>
            </li>
          </ul>

          <button class="compare__btn" type="button" @click="emit('select', item.key)">
            <el-icon><Select /></el-icon>
            选择此车辆
          </button>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<style scoped>
.compare {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 22px 24px;
  height: 100%;
  background: var(--bg-page);
}

.compare__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.compare__head h2 {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: 0.5px;
}

.compare__head h2 span {
  margin-left: 8px;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 2px;
  color: var(--text-muted);
}

.compare__head p {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.compare__close {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  color: var(--text-secondary);
  cursor: pointer;
  display: grid;
  place-items: center;
  font-size: 16px;
  transition: all 0.24s ease;
  font-family: inherit;
}

.compare__close:hover {
  background: var(--brand-gradient);
  color: #fff;
  border-color: transparent;
}

.compare__empty {
  flex: 1;
  display: grid;
  place-items: center;
  font-size: 14px;
  color: var(--text-muted);
  gap: 8px;
}

.compare__empty .el-icon {
  font-size: 22px;
  margin-right: 6px;
}

.compare__grid {
  display: grid;
  gap: 14px;
  flex: 1;
  min-height: 0;
}

.compare__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xs);
}

.compare__hero {
  padding: 16px 14px;
  border-radius: 14px;
  color: #fff;
  box-shadow: 0 10px 24px rgba(40, 127, 145, 0.24);
}

.compare__emoji {
  font-size: 30px;
}

.compare__hero strong {
  display: block;
  margin-top: 6px;
  font-size: 14px;
  font-weight: 700;
}

.compare__hero p {
  margin-top: 3px;
  font-size: 11px;
  opacity: 0.85;
}

.compare__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.compare__list li {
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bg-soft);
  font-size: 12px;
}

.compare__list li span {
  display: block;
  font-size: 10.5px;
  color: var(--text-muted);
  margin-bottom: 2px;
}

.compare__list li strong {
  font-size: 13px;
  color: var(--text-title);
}

.compare__list li strong.ok {
  color: #2fb37a;
}

.compare__list li strong.no {
  color: #f4553d;
}

.compare__list li strong.mid {
  color: #c8631d;
}

.compare__list li strong.price {
  color: #55a5b3;
  font-size: 14px;
  font-weight: 800;
}

.bar {
  position: relative;
  height: 5px;
  border-radius: 99px;
  background: rgba(40, 127, 145, 0.14);
  overflow: hidden;
  margin-top: 5px;
}

.bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  transition: width 0.6s ease;
}

.compare__btn {
  margin-top: auto;
  height: 40px;
  border: none;
  border-radius: 12px;
  background: var(--brand-gradient);
  color: #fff;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: inherit;
  font-size: 13px;
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.32);
  transition: all 0.24s ease;
}

.compare__btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 26px rgba(85, 165, 179, 0.4);
}
</style>