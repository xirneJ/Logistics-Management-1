<script setup lang="ts">
import { safetyTips } from '@/mock'
import type { RiskResult } from '@/types'

defineProps<{ risk: RiskResult }>()
</script>

<template>
  <div class="safety-scheme">
    <header class="safety-scheme__head">
      <h3>
        <el-icon><Shield /></el-icon>
        货物安全运输方案
      </h3>
      <span class="safety-scheme__tag">Safe Transport Scheme</span>
    </header>

    <ol class="safety-scheme__list">
      <li v-for="(tip, i) in safetyTips" :key="i">
        <span class="safety-scheme__no">{{ String(i + 1).padStart(2, '0') }}</span>
        <p>{{ tip }}</p>
      </li>
    </ol>

    <footer class="safety-scheme__foot">
      <span class="safety-scheme__risk">
        预计运输破损风险
        <b :class="'risk--' + risk.level">
          {{ risk.score }}%
          <i>·</i>
          {{ risk.level === 'low' ? '低风险' : risk.level === 'medium' ? '中风险' : '高风险' }}
        </b>
      </span>
      <span class="safety-scheme__tip">
        <el-icon><InfoFilled /></el-icon>
        系统将根据方案自动调度，并在封顶期间为货物启用全程优先。
      </span>
    </footer>
  </div>
</template>

<style scoped>
.safety-scheme {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px 24px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(255, 217, 121, 0.18), rgba(40, 127, 145, 0.12));
  border: 1px solid rgba(40, 127, 145, 0.28);
  position: relative;
  overflow: hidden;
}

.safety-scheme::before {
  content: '';
  position: absolute;
  top: -40%;
  right: -10%;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(40, 127, 145, 0.18), transparent 70%);
  pointer-events: none;
}

.safety-scheme__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  position: relative;
  z-index: 1;
}

.safety-scheme__head h3 {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  color: var(--text-title);
}

.safety-scheme__head h3 .el-icon {
  color: #55a5b3;
}

.safety-scheme__tag {
  font-size: 10.5px;
  letter-spacing: 2px;
  color: var(--text-muted);
  padding: 3px 10px;
  border-radius: 99px;
  border: 1px dashed var(--border-color);
}

.safety-scheme__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px 16px;
  position: relative;
  z-index: 1;
}

.safety-scheme__list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid rgba(40, 127, 145, 0.18);
}

.safety-scheme__no {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #c4e3e6, #55a5b3);
  box-shadow: 0 6px 14px rgba(40, 127, 145, 0.32);
}

.safety-scheme__list li p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-primary);
}

.safety-scheme__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px dashed rgba(40, 127, 145, 0.3);
  position: relative;
  z-index: 1;
}

.safety-scheme__risk {
  font-size: 13px;
  color: var(--text-secondary);
}

.safety-scheme__risk b {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 800;
}

.safety-scheme__risk b.risk--low {
  background: rgba(47, 179, 122, 0.18);
  color: #1f9b66;
}

.safety-scheme__risk b.risk--medium {
  background: rgba(143, 200, 208, 0.2);
  color: #c8631d;
}

.safety-scheme__risk b.risk--high {
  background: rgba(244, 85, 61, 0.18);
  color: #f4553d;
}

.safety-scheme__risk b i {
  font-style: normal;
  opacity: 0.6;
}

.safety-scheme__tip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.safety-scheme__tip .el-icon {
  color: var(--brand-primary);
}
</style>