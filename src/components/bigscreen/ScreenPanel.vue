<script setup lang="ts">
defineProps<{
  title: string
  sub?: string
  height?: string
}>()
</script>

<template>
  <section class="screen-panel" :style="height ? { height } : undefined">
    <span class="screen-panel__corner screen-panel__corner--tl"></span>
    <span class="screen-panel__corner screen-panel__corner--tr"></span>
    <span class="screen-panel__corner screen-panel__corner--bl"></span>
    <span class="screen-panel__corner screen-panel__corner--br"></span>

    <header class="screen-panel__head">
      <span class="screen-panel__bar"></span>
      <h3>{{ title }}</h3>
      <small v-if="sub">{{ sub }}</small>
      <div class="screen-panel__extra">
        <slot name="extra" />
      </div>
    </header>

    <div class="screen-panel__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.screen-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 14px 16px 14px;
  background: linear-gradient(160deg, rgba(255, 141, 62, 0.09) 0%, rgba(20, 14, 10, 0.72) 42%, rgba(12, 9, 7, 0.86) 100%);
  border: 1px solid rgba(143, 200, 208, 0.22);
  border-radius: 14px;
  box-shadow: inset 0 0 30px rgba(40, 127, 145, 0.06), 0 12px 34px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(6px);
}

.screen-panel__corner {
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: #ffa14d;
  border-style: solid;
  border-width: 0;
  opacity: 0.9;
}

.screen-panel__corner--tl {
  left: -1px;
  top: -1px;
  border-left-width: 2px;
  border-top-width: 2px;
  border-top-left-radius: 12px;
}

.screen-panel__corner--tr {
  right: -1px;
  top: -1px;
  border-right-width: 2px;
  border-top-width: 2px;
  border-top-right-radius: 12px;
}

.screen-panel__corner--bl {
  left: -1px;
  bottom: -1px;
  border-left-width: 2px;
  border-bottom-width: 2px;
  border-bottom-left-radius: 12px;
}

.screen-panel__corner--br {
  right: -1px;
  bottom: -1px;
  border-right-width: 2px;
  border-bottom-width: 2px;
  border-bottom-right-radius: 12px;
}

.screen-panel__head {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.screen-panel__bar {
  width: 3px;
  height: 15px;
  border-radius: 99px;
  background: linear-gradient(180deg, #c4e3e6, #55a5b3);
  box-shadow: 0 0 10px rgba(40, 127, 145, 0.9);
}

.screen-panel__head h3 {
  font-size: 15px;
  font-weight: 700;
  color: #ffe9d2;
  letter-spacing: 1.5px;
}

.screen-panel__head small {
  font-size: 10.5px;
  color: rgba(255, 200, 160, 0.6);
  letter-spacing: 1px;
}

.screen-panel__extra {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.screen-panel__body {
  flex: 1;
  min-height: 0;
  position: relative;
}
</style>
