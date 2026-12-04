<script setup lang="ts">
defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()
</script>

<template>
  <div class="safe-bar" :class="{ 'is-on': modelValue }">
    <div class="safe-bar__left">
      <span class="safe-bar__icon">
        <el-icon><Umbrella /></el-icon>
      </span>
      <div>
        <strong>🛡 安全运输模式</strong>
        <i v-if="modelValue">已开启高安全运输模式 · 自动推荐独立货仓、防震、冷链车型</i>
        <i v-else>当前为普通模式 · 系统将综合考虑价格、时效与安全</i>
      </div>
    </div>
    <el-switch
      :model-value="modelValue"
      size="large"
      inline-prompt
      active-text="ON"
      inactive-text="OFF"
      @update:model-value="(v: boolean) => emit('update:modelValue', v)"
    />
  </div>
</template>

<style scoped>
.safe-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 22px;
  border-radius: 14px;
  background: var(--bg-soft);
  border: 1px solid var(--border-color);
  transition: all 0.32s ease;
}

.safe-bar.is-on {
  background: linear-gradient(135deg, rgba(47, 179, 122, 0.14), rgba(255, 217, 121, 0.12));
  border-color: rgba(47, 179, 122, 0.4);
  box-shadow: 0 12px 26px rgba(47, 179, 122, 0.16);
}

.safe-bar__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.safe-bar__icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 19px;
  color: #fff;
  background: var(--bg-soft-2);
  transition: all 0.32s ease;
}

.safe-bar.is-on .safe-bar__icon {
  background: linear-gradient(135deg, #2fb37a, #1f9b66);
  box-shadow: 0 10px 22px rgba(47, 179, 122, 0.36);
}

.safe-bar__left strong {
  display: block;
  font-size: 14px;
  color: var(--text-title);
  letter-spacing: 0.5px;
}

.safe-bar__left i {
  display: block;
  font-style: normal;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.safe-bar.is-on .safe-bar__left i {
  color: #1f9b66;
}
</style>