<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    sub?: string
    hoverable?: boolean
    bodyPadding?: string
    height?: string
    loading?: boolean
  }>(),
  {
    sub: '',
    hoverable: true,
    bodyPadding: '',
    height: '',
    loading: false
  }
)
</script>

<template>
  <section class="panel" :class="{ 'panel--hover': hoverable }" :style="height ? { height } : undefined">
    <header class="panel__head">
      <h3 class="panel__title">
        {{ title }}
        <small v-if="sub" class="panel__sub">{{ sub }}</small>
      </h3>
      <div class="panel__extra">
        <slot name="extra" />
      </div>
    </header>
    <div class="panel__body" :style="bodyPadding ? { padding: bodyPadding } : undefined">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.panel__extra {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
