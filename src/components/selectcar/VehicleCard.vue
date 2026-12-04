<script setup lang="ts">
import { computed } from 'vue'
import type { Vehicle } from '@/types'

const props = defineProps<{
  vehicle: Vehicle
  recommended?: boolean
  selected?: boolean
  comparing?: boolean
  safetyLevel?: 'low' | 'medium' | 'high'
}>()

const emit = defineEmits<{
  (e: 'select'): void
  (e: 'detail'): void
  (e: 'compare'): void
}>()

const stars = computed(() => '★★★★★'.slice(0, props.vehicle.safetyStars) + '☆☆☆☆☆'.slice(0, 5 - props.vehicle.safetyStars))
</script>

<template>
  <div
    class="vehicle-card"
    :class="{
      'is-recommend': recommended,
      'is-selected': selected,
      'is-comparing': comparing
    }"
    :style="{ '--card-gradient': vehicle.gradient }"
  >
    <span v-if="vehicle.badge" class="vehicle-card__badge">
      <el-icon><MagicStick /></el-icon>
      {{ vehicle.badge }}
    </span>
    <span v-if="recommended" class="vehicle-card__ai">
      <span class="vehicle-card__ai-dot"></span>
      AI 推荐
    </span>

    <div class="vehicle-card__icon" :style="{ background: vehicle.iconBg, color: vehicle.iconColor }">
      <span class="vehicle-card__emoji">{{ vehicle.emoji }}</span>
    </div>

    <div class="vehicle-card__head">
      <h3>{{ vehicle.name }}</h3>
      <p>{{ vehicle.special }}</p>
    </div>

    <div class="vehicle-card__metrics">
      <div class="metric">
        <span>载重</span>
        <strong class="num-font">{{ vehicle.loadTon }}<small>吨</small></strong>
      </div>
      <div class="metric">
        <span>空间</span>
        <strong class="num-font">{{ vehicle.spaceM3 }}<small>m³</small></strong>
      </div>
      <div v-if="vehicle.tempRange" class="metric metric--full">
        <span>温度</span>
        <strong class="num-font">{{ vehicle.tempRange }}</strong>
      </div>
    </div>

    <div class="vehicle-card__safety">
      <div class="safety-line">
        <span>安全指数</span>
        <strong class="safety-line__star">{{ stars }}</strong>
      </div>
      <div class="safety-tags">
        <span class="safety-tag" :class="vehicle.independentCabin ? 'on' : 'off'">
          <el-icon><Check v-if="vehicle.independentCabin" /><Close v-else /></el-icon>
          独立货仓
        </span>
        <span class="safety-tag" :class="vehicle.shockLevel === 'high' ? 'on' : 'off'">
          <el-icon><Check v-if="vehicle.shockLevel === 'high'" /><Close v-else /></el-icon>
          防震能力{{ vehicle.shockLevel === 'high' ? '高' : '中' }}
        </span>
        <span class="safety-tag" :class="vehicle.refrigerated ? 'on' : 'off'">
          <el-icon><Check v-if="vehicle.refrigerated" /><Close v-else /></el-icon>
          恒温冷链
        </span>
      </div>
    </div>

    <div class="vehicle-card__suit">
      <span>适用：</span>
      <em v-for="s in vehicle.suitFor" :key="s">{{ s }}</em>
    </div>

    <div class="vehicle-card__price">
      <div>
        <strong class="num-font">¥{{ vehicle.priceStart }}</strong>
        <i>起</i>
      </div>
      <span v-if="safetyLevel" class="risk-tag" :class="'risk-tag--' + safetyLevel">
        风险
        <b>{{ safetyLevel === 'low' ? '低' : safetyLevel === 'medium' ? '中' : '高' }}</b>
      </span>
    </div>

    <div class="vehicle-card__actions">
      <button class="action-link" type="button" @click="emit('detail')">
        <el-icon><View /></el-icon>
        查看详情
      </button>
      <button
        class="action-toggle"
        type="button"
        :class="{ 'is-on': comparing }"
        @click="emit('compare')"
      >
        <el-icon><Operation /></el-icon>
        {{ comparing ? '已加入对比' : '加入对比' }}
      </button>
      <button class="action-primary" type="button" @click="emit('select')">
        <el-icon><Select /></el-icon>
        {{ selected ? '已选中' : '选择此车辆' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.vehicle-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px 20px 18px;
  border-radius: 18px;
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: all 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.vehicle-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--card-gradient);
  opacity: 0;
  transition: opacity 0.32s ease;
  z-index: -1;
}

.vehicle-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 24px 48px rgba(85, 165, 179, 0.22);
  border-color: rgba(40, 127, 145, 0.55);
}

.vehicle-card.is-recommend {
  border-color: transparent;
  background:
    linear-gradient(var(--bg-card), var(--bg-card)) padding-box,
    var(--card-gradient) border-box;
  border: 1.5px solid transparent;
  box-shadow: 0 12px 30px rgba(85, 165, 179, 0.22);
}

.vehicle-card.is-recommend::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 20px;
  background: var(--card-gradient);
  filter: blur(20px);
  opacity: 0.4;
  z-index: -2;
  animation: glowBreath 3s ease-in-out infinite;
}

@keyframes glowBreath {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.55;
  }
}

.vehicle-card.is-selected {
  border-color: #55a5b3;
  background: linear-gradient(135deg, rgba(40, 127, 145, 0.12), rgba(255, 217, 121, 0.12));
}

.vehicle-card.is-comparing {
  border-color: #4a8cf7;
  background: linear-gradient(135deg, rgba(74, 140, 247, 0.1), rgba(95, 180, 255, 0.08));
}

/* AI 推荐徽章 */
.vehicle-card__ai {
  position: absolute;
  top: -10px;
  right: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #fff;
  background: linear-gradient(135deg, #ff4d6d, #f4553d);
  box-shadow: 0 10px 20px rgba(244, 85, 61, 0.4);
}

.vehicle-card__ai-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fff;
  animation: dotPulse 1.4s infinite;
}

@keyframes dotPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.6);
    opacity: 0.4;
  }
}

.vehicle-card__badge {
  position: absolute;
  top: 14px;
  right: 14px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: var(--badge-color, var(--brand-gradient));
}

.vehicle-card__icon {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 22px rgba(40, 127, 145, 0.18);
  font-size: 28px;
}

.vehicle-card__emoji {
  font-size: 32px;
}

.vehicle-card__head h3 {
  font-size: 16px;
  color: var(--text-title);
  letter-spacing: 0.5px;
}

.vehicle-card__head p {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--text-muted);
  line-height: 1.55;
}

.vehicle-card__metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--bg-soft);
}

.metric--full {
  grid-column: 1 / -1;
}

.metric span {
  font-size: 10.5px;
  color: var(--text-muted);
}

.metric strong {
  font-size: 16px;
  color: var(--text-title);
}

.metric strong small {
  margin-left: 3px;
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

.vehicle-card__safety {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(40, 127, 145, 0.06), rgba(255, 217, 121, 0.04));
}

.safety-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
}

.safety-line__star {
  font-size: 13px;
  color: #ff9a2b;
  letter-spacing: 1.5px;
}

.safety-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.safety-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-soft);
  color: var(--text-muted);
  border: 1px solid var(--border-color);
}

.safety-tag.on {
  background: linear-gradient(135deg, rgba(40, 127, 145, 0.16), rgba(255, 217, 121, 0.14));
  color: var(--brand-primary-dark);
  border-color: transparent;
}

.safety-tag.off {
  opacity: 0.7;
}

.vehicle-card__suit {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  font-size: 11.5px;
  color: var(--text-secondary);
  line-height: 1.7;
}

.vehicle-card__suit span {
  color: var(--text-muted);
}

.vehicle-card__suit em {
  font-style: normal;
  padding: 1px 8px;
  border-radius: 99px;
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
  font-size: 11px;
}

.vehicle-card__price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 4px;
  border-top: 1px dashed var(--border-color);
}

.vehicle-card__price strong {
  font-size: 22px;
  font-weight: 800;
  color: #55a5b3;
}

.vehicle-card__price i {
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-left: 4px;
}

.risk-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 11px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  border: 1px solid;
}

.risk-tag--low {
  background: rgba(47, 179, 122, 0.12);
  color: #1f9b66;
  border-color: rgba(47, 179, 122, 0.4);
}

.risk-tag--medium {
  background: rgba(143, 200, 208, 0.16);
  color: #c8631d;
  border-color: rgba(143, 200, 208, 0.45);
}

.risk-tag--high {
  background: rgba(244, 85, 61, 0.14);
  color: #f4553d;
  border-color: rgba(244, 85, 61, 0.45);
}

.vehicle-card__actions {
  display: grid;
  grid-template-columns: 1fr 1fr 1.4fr;
  gap: 6px;
  margin-top: 2px;
}

.action-link,
.action-toggle,
.action-primary {
  height: 36px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.24s ease;
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  color: var(--text-secondary);
}

.action-link:hover,
.action-toggle:hover {
  border-color: rgba(40, 127, 145, 0.5);
  color: var(--brand-primary-dark);
}

.action-toggle.is-on {
  background: linear-gradient(135deg, rgba(74, 140, 247, 0.16), rgba(95, 180, 255, 0.12));
  color: #2c6cd4;
  border-color: transparent;
}

.action-primary {
  background: var(--brand-gradient);
  color: #fff;
  border-color: transparent;
  font-weight: 700;
  box-shadow: 0 8px 18px rgba(85, 165, 179, 0.3);
}

.action-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 26px rgba(85, 165, 179, 0.4);
}

.vehicle-card.is-selected .action-primary {
  background: linear-gradient(135deg, #2fb37a, #1f9b66);
  box-shadow: 0 8px 18px rgba(47, 179, 122, 0.3);
}
</style>