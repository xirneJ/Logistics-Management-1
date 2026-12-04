<script setup lang="ts">
import type { Vehicle, VehicleKey } from '@/types'

const props = defineProps<{
  vehicle: Vehicle | null
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'select', key: VehicleKey): void
}>()

const close = () => emit('update:visible', false)
</script>

<template>
  <el-dialog
    :model-value="visible"
    width="640px"
    :show-close="false"
    align-center
    @update:model-value="(v: boolean) => emit('update:visible', v)"
  >
    <template v-if="vehicle">
      <div class="detail" :style="{ '--g': vehicle.gradient }">
        <button class="detail__close" type="button" @click="close">
          <el-icon><Close /></el-icon>
        </button>

        <div class="detail__hero" :style="{ background: vehicle.gradient }">
          <span class="detail__emoji">{{ vehicle.emoji }}</span>
          <div>
            <h3>{{ vehicle.name }}</h3>
            <p>{{ vehicle.special }}</p>
          </div>
        </div>

        <p class="detail__desc">{{ vehicle.description }}</p>

        <div class="detail__grid">
          <div class="detail__cell">
            <span>最大载重</span>
            <strong class="num-font">{{ vehicle.loadTon }}<small> 吨</small></strong>
          </div>
          <div class="detail__cell">
            <span>装载空间</span>
            <strong class="num-font">{{ vehicle.spaceM3 }}<small> m³</small></strong>
          </div>
          <div class="detail__cell">
            <span>安全等级</span>
            <strong class="num-font">{{ '★'.repeat(vehicle.safetyStars) }}{{ '☆'.repeat(5 - vehicle.safetyStars) }}</strong>
          </div>
          <div class="detail__cell">
            <span>起运价格</span>
            <strong class="num-font price">¥{{ vehicle.priceStart }}<small> 起</small></strong>
          </div>
          <div v-if="vehicle.tempRange" class="detail__cell">
            <span>温度区间</span>
            <strong class="num-font">{{ vehicle.tempRange }}</strong>
          </div>
          <div class="detail__cell">
            <span>防震能力</span>
            <strong>{{ vehicle.shockLevel === 'high' ? '★★★★☆ 高' : '★★★☆☆ 中' }}</strong>
          </div>
          <div class="detail__cell">
            <span>独立货仓</span>
            <strong :class="vehicle.independentCabin ? 'ok' : 'no'">
              {{ vehicle.independentCabin ? '具备' : '不具备' }}
            </strong>
          </div>
          <div class="detail__cell">
            <span>恒温冷链</span>
            <strong :class="vehicle.refrigerated ? 'ok' : 'no'">
              {{ vehicle.refrigerated ? '具备' : '不具备' }}
            </strong>
          </div>
        </div>

        <div class="detail__suit">
          <strong>适用货物：</strong>
          <em v-for="s in vehicle.suitFor" :key="s">{{ s }}</em>
        </div>

        <div class="detail__actions">
          <el-button size="large" @click="close">关闭</el-button>
          <el-button type="primary" size="large" @click="emit('select', vehicle.key)">
            <el-icon><Select /></el-icon>
            <span style="margin-left: 4px">选择此车辆</span>
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.detail {
  position: relative;
  padding: 4px 6px;
}

.detail__close {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  cursor: pointer;
  font-family: inherit;
  display: grid;
  place-items: center;
  z-index: 2;
}

.detail__hero {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 16px;
  color: #fff;
  box-shadow: 0 12px 26px rgba(85, 165, 179, 0.3);
}

.detail__emoji {
  font-size: 44px;
}

.detail__hero h3 {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.detail__hero p {
  margin-top: 4px;
  font-size: 12.5px;
  opacity: 0.92;
}

.detail__desc {
  margin: 14px 0 4px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.detail__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 14px;
}

.detail__cell {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--bg-soft);
}

.detail__cell span {
  display: block;
  font-size: 11px;
  color: var(--text-muted);
}

.detail__cell strong {
  display: block;
  margin-top: 4px;
  font-size: 14px;
  color: var(--text-title);
}

.detail__cell strong small {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

.detail__cell strong.ok {
  color: #2fb37a;
}

.detail__cell strong.no {
  color: #c8631d;
}

.detail__cell strong.price {
  color: #55a5b3;
  font-weight: 800;
}

.detail__suit {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(40, 127, 145, 0.08), rgba(255, 217, 121, 0.05));
  font-size: 12px;
}

.detail__suit strong {
  color: var(--text-title);
  margin-right: 4px;
}

.detail__suit em {
  font-style: normal;
  padding: 2px 9px;
  border-radius: 99px;
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
  font-size: 11px;
}

.detail__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}
</style>