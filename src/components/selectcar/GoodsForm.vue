<script setup lang="ts">
import { computed } from 'vue'
import { CARGO_TYPE_MAP, FRAGILITY_MAP, PROTECTION_MAP, cityOptions, valueOptions, weightOptions } from '@/mock'
import type { CargoType, Fragility, GoodsForm, Protection } from '@/types'

const props = defineProps<{ modelValue: GoodsForm }>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: GoodsForm): void
  (e: 'submit'): void
}>()

const form = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const update = <K extends keyof GoodsForm>(key: K, value: GoodsForm[K]) => {
  emit('update:modelValue', { ...form.value, [key]: value })
}

const updateVolume = (key: 'length' | 'width' | 'height', value: number) => {
  emit('update:modelValue', {
    ...form.value,
    volume: { ...form.value.volume, [key]: Math.max(0, value || 0) }
  })
}

const toggleProtection = (p: Protection) => {
  const list = form.value.protection.includes(p)
    ? form.value.protection.filter((x) => x !== p)
    : [...form.value.protection, p]
  update('protection', list)
}

const fragilitySteps = computed(() => {
  return (['normal', 'low', 'mid', 'high', 'extreme'] as Fragility[]).map((k) => ({
    key: k,
    ...FRAGILITY_MAP[k]
  }))
})

const fragilityIndex = computed(() => {
  const order: Fragility[] = ['normal', 'low', 'mid', 'high', 'extreme']
  return order.indexOf(form.value.fragility)
})

const setFragility = (i: number) => {
  const order: Fragility[] = ['normal', 'low', 'mid', 'high', 'extreme']
  update('fragility', order[i])
}

const submit = () => emit('submit')

const volumeDisplay = computed(() => {
  const v = form.value.volume
  if (v.length <= 0 || v.width <= 0 || v.height <= 0) return '0'
  return ((v.length * v.width * v.height) / 1000).toFixed(1)
})
</script>

<template>
  <form class="goods-form" @submit.prevent="submit">
    <div class="goods-form__grid">
      <!-- 货物类型 -->
      <div class="form-block form-block--full">
        <label class="form-block__label">
          <span class="form-block__no">01</span>
          <strong>货物类型</strong>
          <i>选择最贴近的类别以匹配合适车型</i>
        </label>
        <div class="cargo-grid">
          <button
            v-for="(item, key) in CARGO_TYPE_MAP"
            :key="key"
            type="button"
            class="cargo-chip"
            :class="{ 'is-active': form.cargoType === key }"
            @click="update('cargoType', key as CargoType)"
          >
            <span class="cargo-chip__emoji">{{ item.emoji }}</span>
            <span class="cargo-chip__label">{{ item.label }}</span>
          </button>
        </div>
      </div>

      <!-- 重量 -->
      <div class="form-block">
        <label class="form-block__label">
          <span class="form-block__no">02</span>
          <strong>包裹重量</strong>
          <i>KG</i>
        </label>
        <div class="chip-row">
          <button
            v-for="item in weightOptions"
            :key="item.value"
            type="button"
            class="chip"
            :class="{ 'is-active': form.weightKg === item.value }"
            @click="update('weightKg', item.value)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>

      <!-- 价值 -->
      <div class="form-block">
        <label class="form-block__label">
          <span class="form-block__no">03</span>
          <strong>包裹价值</strong>
          <i>CNY</i>
        </label>
        <div class="chip-row">
          <button
            v-for="item in valueOptions"
            :key="item.value"
            type="button"
            class="chip chip--gold"
            :class="{ 'is-active': form.valueYuan === item.value }"
            @click="update('valueYuan', item.value)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>

      <!-- 体积 -->
      <div class="form-block form-block--full">
        <label class="form-block__label">
          <span class="form-block__no">04</span>
          <strong>包裹体积</strong>
          <i>长 × 宽 × 高 (cm) · 体积 {{ volumeDisplay }} L</i>
        </label>
        <div class="volume-row">
          <el-input-number
            :model-value="form.volume.length"
            :min="1"
            :max="300"
            :step="1"
            controls-position="right"
            @update:model-value="(v: number | undefined) => updateVolume('length', Number(v) || 0)"
          />
          <span class="volume-x">×</span>
          <el-input-number
            :model-value="form.volume.width"
            :min="1"
            :max="300"
            :step="1"
            controls-position="right"
            @update:model-value="(v: number | undefined) => updateVolume('width', Number(v) || 0)"
          />
          <span class="volume-x">×</span>
          <el-input-number
            :model-value="form.volume.height"
            :min="1"
            :max="300"
            :step="1"
            controls-position="right"
            @update:model-value="(v: number | undefined) => updateVolume('height', Number(v) || 0)"
          />
        </div>
      </div>

      <!-- 易碎程度 -->
      <div class="form-block form-block--full">
        <label class="form-block__label">
          <span class="form-block__no">05</span>
          <strong>易碎程度</strong>
          <i>{{ FRAGILITY_MAP[form.fragility].label }} · 评分 {{ FRAGILITY_MAP[form.fragility].score }} / 4</i>
        </label>
        <div class="fragility-bar">
          <button
            v-for="(item, i) in fragilitySteps"
            :key="item.key"
            type="button"
            class="fragility-bar__cell"
            :class="{ 'is-active': fragilityIndex === i, 'is-passed': i < fragilityIndex }"
            :style="{ '--c': item.color }"
            @click="setFragility(i)"
          >
            <span>{{ item.label }}</span>
          </button>
        </div>
      </div>

      <!-- 特殊保护 -->
      <div class="form-block form-block--full">
        <label class="form-block__label">
          <span class="form-block__no">06</span>
          <strong>是否需要特殊保护</strong>
          <i>勾选后将自动降低破损风险指数</i>
        </label>
        <div class="protect-grid">
          <button
            v-for="(item, key) in PROTECTION_MAP"
            :key="key"
            type="button"
            class="protect-chip"
            :class="{ 'is-active': form.protection.includes(key as Protection) }"
            @click="toggleProtection(key as Protection)"
          >
            <span class="protect-chip__emoji">{{ item.emoji }}</span>
            <span>
              <strong>{{ item.label }}</strong>
              <i>{{ item.desc }}</i>
            </span>
            <span class="protect-chip__check">
              <el-icon v-if="form.protection.includes(key as Protection)"><CircleCheckFilled /></el-icon>
              <el-icon v-else><Plus /></el-icon>
            </span>
          </button>
        </div>
      </div>

      <!-- 起终点 -->
      <div class="form-block form-block--full">
        <label class="form-block__label">
          <span class="form-block__no">07</span>
          <strong>运输起止城市</strong>
          <i>虚拟数据：系统已收录 18 个城市的里程与时效</i>
        </label>
        <div class="route-row">
          <div class="route-field">
            <el-icon class="route-field__icon"><LocationInformation /></el-icon>
            <el-select
              :model-value="form.from"
              placeholder="出发地"
              size="large"
              @update:model-value="(v: string) => update('from', v)"
            >
              <el-option v-for="c in cityOptions" :key="c" :label="c" :value="c" />
            </el-select>
          </div>
          <div class="route-arrow"><el-icon><Right /></el-icon></div>
          <div class="route-field">
            <el-icon class="route-field__icon route-field__icon--end"><Flag /></el-icon>
            <el-select
              :model-value="form.to"
              placeholder="目的地"
              size="large"
              @update:model-value="(v: string) => update('to', v)"
            >
              <el-option v-for="c in cityOptions" :key="c" :label="c" :value="c" />
            </el-select>
          </div>
        </div>
      </div>
    </div>

    <div class="goods-form__foot">
      <p class="goods-form__tip">
        <el-icon><InfoFilled /></el-icon>
        AI 推荐仅作为运输方案参考，您可以根据实际需求自主选择车辆。
      </p>
      <el-button type="primary" size="large" round class="submit-btn" @click="submit">
        下一步 · 选择车辆
        <el-icon style="margin-left: 6px"><Right /></el-icon>
      </el-button>
    </div>
  </form>
</template>

<style scoped>
.goods-form {
  width: 100%;
}

.goods-form__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.form-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-block--full {
  grid-column: 1 / -1;
}

.form-block__label {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
  color: var(--text-title);
}

.form-block__no {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #8fc8d0, #55a5b3);
  box-shadow: 0 4px 10px rgba(40, 127, 145, 0.3);
}

.form-block__label strong {
  font-size: 14px;
  font-weight: 700;
}

.form-block__label i {
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-left: auto;
  letter-spacing: 0.4px;
}

/* 货物类型 */
.cargo-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.cargo-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 8px;
  border-radius: 14px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-soft-2);
  cursor: pointer;
  transition: all 0.26s ease;
  font-family: inherit;
}

.cargo-chip:hover {
  border-color: rgba(40, 127, 145, 0.55);
  transform: translateY(-2px);
  box-shadow: 0 10px 22px rgba(85, 165, 179, 0.16);
}

.cargo-chip.is-active {
  border-color: transparent;
  background: linear-gradient(135deg, #c4e3e6, #55a5b3);
  color: #2b1a0c;
  box-shadow: 0 10px 24px rgba(85, 165, 179, 0.4);
}

.cargo-chip__emoji {
  font-size: 26px;
}

.cargo-chip__label {
  font-size: 12px;
  font-weight: 600;
}

/* 通用 chip */
.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  padding: 8px 18px;
  border-radius: 99px;
  border: 1.5px dashed var(--border-color);
  background: var(--bg-soft);
  font-size: 12.5px;
  color: var(--text-secondary);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.24s ease;
}

.chip:hover {
  border-color: rgba(40, 127, 145, 0.6);
  color: var(--brand-primary-dark);
}

.chip.is-active {
  border-color: transparent;
  background: var(--brand-gradient);
  color: #fff;
  box-shadow: 0 6px 14px rgba(85, 165, 179, 0.32);
}

.chip--gold.is-active {
  background: linear-gradient(135deg, #c4e3e6, #ff9a2b);
  color: #2b1a0c;
  box-shadow: 0 6px 14px rgba(143, 200, 208, 0.3);
}

/* 体积 */
.volume-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.volume-x {
  font-size: 18px;
  color: var(--text-muted);
  font-weight: 700;
}

/* 易碎度 */
.fragility-bar {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.fragility-bar__cell {
  position: relative;
  padding: 14px 8px;
  border-radius: 12px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-soft);
  color: var(--text-secondary);
  cursor: pointer;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.24s ease;
}

.fragility-bar__cell:hover {
  border-color: var(--c);
  color: var(--c);
}

.fragility-bar__cell.is-passed {
  border-color: var(--c);
  color: var(--c);
  background: color-mix(in srgb, var(--c) 14%, transparent);
}

.fragility-bar__cell.is-active {
  background: var(--c);
  border-color: var(--c);
  color: #fff;
  box-shadow: 0 8px 20px color-mix(in srgb, var(--c) 40%, transparent);
  transform: translateY(-2px);
}

/* 特殊保护 */
.protect-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.protect-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-soft-2);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.24s ease;
  text-align: left;
}

.protect-chip:hover {
  border-color: rgba(40, 127, 145, 0.55);
  transform: translateY(-2px);
  box-shadow: 0 10px 18px rgba(85, 165, 179, 0.14);
}

.protect-chip.is-active {
  border-color: transparent;
  background: linear-gradient(135deg, rgba(40, 127, 145, 0.16), rgba(255, 217, 121, 0.16));
  box-shadow: 0 8px 18px rgba(40, 127, 145, 0.18);
}

.protect-chip__emoji {
  font-size: 20px;
}

.protect-chip strong {
  display: block;
  font-size: 13px;
  color: var(--text-title);
}

.protect-chip i {
  display: block;
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}

.protect-chip__check {
  margin-left: auto;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--text-muted);
  background: var(--bg-soft);
  font-size: 13px;
}

.protect-chip.is-active .protect-chip__check {
  background: var(--brand-gradient);
  color: #fff;
}

/* 起终点 */
.route-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.route-field {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.route-field :deep(.el-select) {
  flex: 1;
}

.route-field__icon {
  position: absolute;
  left: 12px;
  font-size: 17px;
  color: var(--brand-primary);
  z-index: 1;
}

.route-field__icon--end {
  color: #f4553d;
}

/* 兼容 Element Plus 2.5+（el-select__wrapper）与旧版（el-input__wrapper） */
.route-field :deep(.el-select__wrapper),
.route-field :deep(.el-select .el-input__wrapper) {
  padding-left: 38px;
  border-radius: 12px;
  background: var(--bg-soft-2);
}

.route-arrow {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 16px;
  color: #fff;
  background: linear-gradient(135deg, #c4e3e6, #55a5b3);
  box-shadow: 0 8px 18px rgba(40, 127, 145, 0.32);
}

/* 底部 */
.goods-form__foot {
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.goods-form__tip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.submit-btn {
  padding: 0 32px;
  height: 44px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
}
</style>