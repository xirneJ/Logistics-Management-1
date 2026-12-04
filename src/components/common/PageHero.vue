<script setup lang="ts">
defineProps<{
  title: string
  desc?: string
}>()
</script>

<template>
  <div class="page-hero">
    <div class="page-hero__main">
      <h2 class="page-hero__title">
        <span class="page-hero__bar"></span>
        {{ title }}
      </h2>
      <p v-if="desc" class="page-hero__desc">{{ desc }}</p>
    </div>
    <div class="page-hero__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.page-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.page-hero__title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 19px;
  font-weight: 700;
  color: var(--text-title);
  letter-spacing: 0.5px;
}

.page-hero__bar {
  width: 5px;
  height: 20px;
  border-radius: 99px;
  background: var(--brand-gradient);
  flex-shrink: 0;
}

.page-hero__desc {
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--text-muted);
  padding-left: 15px;
}

.page-hero__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
</style>
