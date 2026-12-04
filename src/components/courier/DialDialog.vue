<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import type { Courier } from '@/types'

const props = defineProps<{
  modelValue: boolean
  courier: Courier | null
}>()

const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()

const phase = ref<'calling' | 'connected' | 'ended'>('calling')
const seconds = ref(0)
const muted = ref(false)

let connectTimer = 0
let callTimer = 0

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

const phaseText = computed(() => {
  if (phase.value === 'calling') return '正在呼叫...'
  if (phase.value === 'connected') return '通话中'
  return '通话已结束'
})

const durationText = computed(() => {
  const m = String(Math.floor(seconds.value / 60)).padStart(2, '0')
  const s = String(seconds.value % 60).padStart(2, '0')
  return `${m}:${s}`
})

const startCall = () => {
  window.clearTimeout(connectTimer)
  window.clearInterval(callTimer)
  phase.value = 'calling'
  seconds.value = 0
  connectTimer = window.setTimeout(() => {
    phase.value = 'connected'
    callTimer = window.setInterval(() => {
      seconds.value += 1
    }, 1000)
  }, 2400)
}

const hangUp = () => {
  window.clearTimeout(connectTimer)
  window.clearInterval(callTimer)
  phase.value = 'ended'
  window.setTimeout(() => {
    visible.value = false
  }, 900)
}

watch(
  () => props.modelValue,
  (value) => {
    if (value) startCall()
    else {
      window.clearTimeout(connectTimer)
      window.clearInterval(callTimer)
    }
  }
)

onUnmounted(() => {
  window.clearTimeout(connectTimer)
  window.clearInterval(callTimer)
})
</script>

<template>
  <el-dialog v-model="visible" width="360px" :show-close="false" align-center class="dial-dialog">
    <div v-if="courier" class="dial">
      <div class="dial__avatar" :style="{ background: courier.avatarBg }">
        {{ courier.name.slice(0, 1) }}
        <span class="dial__ripple" v-if="phase !== 'ended'"></span>
        <span class="dial__ripple dial__ripple--delay" v-if="phase !== 'ended'"></span>
      </div>

      <h3 class="dial__name">{{ courier.name }}</h3>
      <p class="dial__role">{{ courier.area }} · 智联速运</p>
      <p class="dial__phone num-font">{{ courier.phone }}</p>

      <div class="dial__status" :class="`is-${phase}`">
        <span class="dial__dot"></span>
        {{ phaseText }}
        <em v-if="phase === 'connected'" class="num-font">{{ durationText }}</em>
      </div>

      <div class="dial__actions">
        <button class="dial-btn dial-btn--mute" :class="{ 'is-on': muted }" @click="muted = !muted">
          <el-icon><Microphone /></el-icon>
        </button>
        <button class="dial-btn dial-btn--hangup" @click="hangUp">
          <el-icon><PhoneFilled /></el-icon>
        </button>
        <button class="dial-btn dial-btn--speaker">
          <el-icon><Bell /></el-icon>
        </button>
      </div>

      <p class="dial__tip">
        <el-icon><InfoFilled /></el-icon>
        演示环境：模拟拨号窗口，不会真实呼叫
      </p>
    </div>
  </el-dialog>
</template>

<style scoped>
.dial {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0 4px;
}

.dial__avatar {
  position: relative;
  width: 86px;
  height: 86px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 34px;
  font-weight: 700;
  box-shadow: 0 16px 34px rgba(85, 165, 179, 0.35);
}

.dial__ripple {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid rgba(40, 127, 145, 0.6);
  animation: dialRipple 2s ease-out infinite;
}

.dial__ripple--delay {
  animation-delay: 0.9s;
}

@keyframes dialRipple {
  0% {
    transform: scale(1);
    opacity: 0.85;
  }
  100% {
    transform: scale(1.75);
    opacity: 0;
  }
}

.dial__name {
  margin-top: 16px;
  font-size: 19px;
  font-weight: 800;
  color: var(--text-title);
}

.dial__role {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.dial__phone {
  margin-top: 8px;
  font-size: 15px;
  letter-spacing: 2px;
  color: var(--brand-primary);
  font-weight: 700;
}

.dial__status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 14px;
  padding: 6px 16px;
  border-radius: 99px;
  font-size: 12.5px;
  font-weight: 600;
  background: var(--bg-soft);
  color: var(--text-secondary);
}

.dial__status em {
  font-style: normal;
  font-weight: 700;
  color: var(--brand-primary);
}

.dial__status.is-connected {
  background: rgba(47, 179, 122, 0.12);
  color: #2fb37a;
}

.dial__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: dotBlink 1.1s ease-in-out infinite;
}

@keyframes dotBlink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.25;
  }
}

.dial__actions {
  display: flex;
  align-items: center;
  gap: 26px;
  margin: 22px 0 12px;
}

.dial-btn {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: none;
  display: grid;
  place-items: center;
  font-size: 21px;
  cursor: pointer;
  transition: all 0.26s ease;
  color: var(--text-secondary);
  background: var(--bg-soft);
  border: 1px solid var(--border-color);
}

.dial-btn:hover {
  transform: translateY(-3px);
}

.dial-btn--mute.is-on {
  color: #fff;
  background: linear-gradient(135deg, #8fc8d0, #55a5b3);
  border-color: transparent;
}

.dial-btn--hangup {
  width: 64px;
  height: 64px;
  font-size: 25px;
  color: #fff;
  background: linear-gradient(135deg, #ff8d75, #f4553d);
  border: none;
  box-shadow: 0 12px 26px rgba(244, 85, 61, 0.4);
  transform: rotate(135deg);
}

.dial-btn--hangup:hover {
  transform: rotate(135deg) translateY(-3px);
}

.dial__tip {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-muted);
}
</style>
