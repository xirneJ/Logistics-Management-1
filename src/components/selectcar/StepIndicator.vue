<script setup lang="ts">
import { computed } from 'vue'

interface Step {
  index: 1 | 2 | 3
  title: string
  desc: string
  icon: string
}

const props = defineProps<{ current: 1 | 2 | 3 }>()

const steps: Step[] = [
  { index: 1, title: '货物信息', desc: 'Cargos Info', icon: 'Box' },
  { index: 2, title: '选择车辆', desc: 'Choose Vehicle', icon: 'Van' },
  { index: 3, title: '确认下单', desc: 'Confirm', icon: 'CircleCheckFilled' }
]

const stateOf = (i: number) => {
  if (i < props.current) return 'done'
  if (i === props.current) return 'active'
  return 'pending'
}
</script>

<template>
  <div class="stepper">
    <div class="stepper__row">
      <template v-for="(s, i) in steps" :key="s.index">
        <div class="step" :class="['step--' + stateOf(s.index)]">
          <div class="step__circle">
            <el-icon v-if="stateOf(s.index) === 'done'"><CircleCheckFilled /></el-icon>
            <el-icon v-else><component :is="s.icon" /></el-icon>
          </div>
          <div class="step__text">
            <strong>{{ s.title }}</strong>
            <i>STEP {{ s.index }} · {{ s.desc }}</i>
          </div>
        </div>
        <div
          v-if="i < steps.length - 1"
          class="step__link"
          :class="{ 'is-done': stateOf(s.index) === 'done' }"
        >
          <i></i>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.stepper {
  padding: 12px 22px;
  border-radius: 14px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 26px rgba(31, 26, 18, 0.1);
}

.stepper__row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.step {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.step__circle {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 15px;
  color: var(--text-muted);
  background: var(--bg-soft-2);
  border: 1.5px solid var(--border-color);
  transition: all 0.3s ease;
}

.step__text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  min-width: 0;
}

.step__text strong {
  font-size: 13.5px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.step__text i {
  font-style: normal;
  font-size: 10px;
  color: var(--text-muted);
  letter-spacing: 0.8px;
  white-space: nowrap;
}

.step__link {
  flex: 1;
  min-width: 24px;
  height: 3px;
  border-radius: 99px;
  background: rgba(40, 127, 145, 0.16);
  overflow: hidden;
}

.step__link i {
  display: block;
  height: 100%;
  width: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, #2fb37a, #6fd7a8);
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.step__link.is-done i {
  width: 100%;
}

.step--active .step__circle {
  background: linear-gradient(135deg, #55a5b3, #ff4d6d);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 0 0 4px rgba(85, 165, 179, 0.16), 0 8px 18px rgba(85, 165, 179, 0.35);
}

.step--active .step__text strong {
  color: var(--brand-primary-dark);
}

.step--done .step__circle {
  background: linear-gradient(135deg, #2fb37a, #1f9b66);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 5px 12px rgba(47, 179, 122, 0.28);
}

.step--done .step__text strong {
  color: var(--text-title);
}
</style>
