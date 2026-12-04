<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import AssistantBot from '@/components/assistant/AssistantBot.vue'

const appStore = useAppStore()
const route = useRoute()

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <router-view v-slot="{ Component }">
    <component :is="Component" />
  </router-view>

  <!-- 全屏数字大屏模式下隐藏 AI 助手 -->
  <AssistantBot v-if="!route.meta.fullScreen" />
</template>
