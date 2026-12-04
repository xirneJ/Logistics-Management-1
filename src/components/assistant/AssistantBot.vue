<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBizStore } from '@/stores/biz'
import { tempZoneLabel } from '@/types/coldchain'
import { uid } from '@/utils/format'

interface BotLink {
  label: string
  path: string
  query?: Record<string, string>
}

interface Msg {
  id: string
  role: 'user' | 'bot'
  content: string
  time: string
  typing?: boolean
  links?: BotLink[]
  suggestions?: string[]
}

type Reply = Omit<Msg, 'id' | 'role' | 'time'>

const router = useRouter()
const biz = useBizStore()

const open = ref(false)
const input = ref('')
const thinking = ref(false)
const unread = ref(0)
const listRef = ref<HTMLDivElement>()

const quickQuestions = [
  '汇总今日运营情况',
  '有哪些库存预警？',
  '查询待审核订单',
  '推荐可用车辆',
  '分析温控异常',
  '分析运输延误',
  '分析今日能耗',
  '处置建议有哪些？'
]

const messages = ref<Msg[]>([
  {
    id: uid('msg'),
    role: 'bot',
    content:
      '您好，我是银犁冷链智脑（规则引擎驱动的演示助手，未接入真实大模型）。我可以查询订单、批次、车辆、异常事件，也可以汇总运营情况、分析库存与能耗。直接粘贴订单号 / 批次号 / 车牌号也能查询。',
    time: nowText(),
    suggestions: quickQuestions.slice(0, 4)
  }
])

const openExCount = computed(() => biz.exceptions.filter((e) => e.status !== '已关闭').length)

const vehicleStatusLabel = (s: string) =>
  ({ idle: '空闲', delivering: '配送中', maintenance: '待维护', abnormal: '异常' } as Record<string, string>)[s] ?? s

function nowText() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

async function scrollToBottom() {
  await nextTick()
  if (listRef.value) listRef.value.scrollTop = listRef.value.scrollHeight
}

/* ================= 规则引擎应答 ================= */
function answer(question: string): Reply {
  const text = question.trim()
  const lower = text.toLowerCase()

  /* ---- 实体识别：订单号 ---- */
  const order = biz.orders.find((o) => lower.includes(o.id.toLowerCase()))
  if (order) {
    const task = biz.tasks.find((t) => t.orderId === order.id)
    return {
      content:
        `订单 ${order.id}：客户「${biz.custName(order.customerId)}」，货物 ${order.goodsName}（${order.weightKg}kg，${tempZoneLabel[order.tempZone]}）。\n` +
        `当前状态：${order.status} · 配送状态：${order.deliveryStatus}。` +
        (task ? `\n关联任务 ${task.id}（${task.status}，进度 ${task.progress}%），预计 ${task.eta} 到达 ${task.to}。` : '\n尚未创建配送任务，可在订单中心分配仓库后排车。'),
      links: [
        { label: '订单追踪', path: '/order-track', query: { code: order.id } },
        { label: '订单中心', path: '/order-center' }
      ]
    }
  }

  /* ---- 实体识别：批次号 ---- */
  const batch = biz.batches.find((b) => lower.includes(b.id.toLowerCase()))
  if (batch) {
    const temp = biz.tempRecords.find((r) => r.targetId === batch.id)
    return {
      content:
        `批次 ${batch.id}：${batch.goodsName}，${batch.quantity} 件，温区 ${tempZoneLabel[batch.tempZone]}，现处「${batch.status}」。\n` +
        `入库时间 ${batch.inboundTime}，生产日期 ${batch.produceDate}，保质期 ${batch.shelfLife} 天。` +
        (temp ? `温控记录：${temp.abnormalCount} 个异常时段。` : '暂无温控记录。'),
      links: [
        { label: '批次追溯', path: '/batch-trace', query: { batch: batch.id } },
        { label: '追溯报告', path: '/trace-report' }
      ]
    }
  }

  /* ---- 实体识别：异常事件 ---- */
  const ex = biz.exceptions.find((e) => lower.includes(e.id.toLowerCase()))
  if (ex) {
    return {
      content:
        `异常事件 ${ex.id}：类型「${ex.type}」，当前「${ex.status}」${ex.owner ? `，责任岗位 ${ex.owner}` : '，责任人待指定'}。\n` +
        `描述：${ex.desc}\n处置建议：${ex.suggestion}`,
      links: [{ label: '前往异常中心处置', path: '/exception-all' }]
    }
  }

  /* ---- 实体识别：车牌 / 车辆编号 ---- */
  const vehicle = biz.vehicles.find((v) => text.includes(v.plate) || lower.includes(v.id.toLowerCase()))
  if (vehicle) {
    const task = biz.tasks.find((t) => t.vehicleId === vehicle.id)
    return {
      content:
        `车辆 ${vehicle.plate}（${vehicle.model}，${vehicle.energy}）：状态「${vehicleStatusLabel(vehicle.status)}」，` +
        `载重 ${vehicle.loadTon}t / ${vehicle.volumeM3}m³，温区范围 ${vehicle.tempRange}。` +
        (task ? `当前执行任务 ${task.id}（${task.from} → ${task.to}）。` : '当前无分配任务。'),
      links: [
        { label: '车辆管理', path: '/vehicle-manage' },
        { label: '配送任务', path: '/dispatch-task' }
      ]
    }
  }

  /* ---- 实体识别：客户名 ---- */
  const customer = biz.customers.find((c) => text.includes(c.name))
  if (customer) {
    const csOrders = biz.orders.filter((o) => o.customerId === customer.id)
    return {
      content:
        `客户「${customer.name}」：${customer.cooperation}，累计订单 ${customer.orderCount} 单。` +
        `当前关联订单 ${csOrders.length} 笔：${csOrders.slice(0, 3).map((o) => `${o.id}(${o.status})`).join('、')}${csOrders.length > 3 ? ' 等' : ''}。`,
      links: [
        { label: '客户档案', path: '/customer-profile' },
        { label: '客户订单', path: '/customer-order' }
      ]
    }
  }

  /* ---- 主题：运营汇总 ---- */
  if (/运营|汇总|日报|今天情况|整体情况/.test(text)) {
    const k = biz.kpis
    return {
      content:
        `今日运营汇总：订单 ${k.orders.value} 单（环比 ${k.orders.compare}%），完成 ${k.done.value} 单，在途车辆 ${k.onroad.value} 辆，` +
        `准时率 ${k.onTime.value}%，未关闭异常 ${openExCount.value} 件，单位订单能耗 ${k.energyPerOrder.value} kWh/单。`,
      links: [
        { label: '运营总览', path: '/dashboard' },
        { label: '生成运营报表', path: '/ai-report' },
        { label: '风险分析', path: '/risk-analysis' }
      ]
    }
  }

  /* ---- 主题：订单 ---- */
  if (/订单|待审核|排车/.test(text)) {
    const pending = biz.orders.filter((o) => o.status === '待审核')
    return {
      content: pending.length
        ? `当前有 ${pending.length} 笔待审核订单：${pending.map((o) => o.id).join('、')}。建议尽快审核并分配履约仓库，随后生成出库与配送任务。`
        : '当前没有待审核订单，全部订单已进入履约流程。',
      links: [
        { label: '订单中心', path: '/order-center' },
        { label: '出库作业', path: '/outbound' }
      ]
    }
  }

  /* ---- 主题：库存 ---- */
  if (/库存|预警|补货|临期|缺货/.test(text)) {
    const low = biz.stocks.filter((s) => s.status === 'low' || s.status === 'abnormal')
    const near = biz.stocks.filter((s) => s.status === 'near-expiry')
    return {
      content:
        `库存预警：低库存/异常 ${low.length} 项（${low.map((s) => s.goodsName).join('、') || '无'}），临期 ${near.length} 项（${near.map((s) => s.goodsName).join('、') || '无'}）。\n` +
        '建议：低库存生成补货计划，临期批次优先出库促销或调拨至高流转仓。',
      links: [
        { label: '库存预警分析', path: '/stock-alert' },
        { label: '库存中心', path: '/inventory-center' }
      ]
    }
  }

  /* ---- 主题：车辆 ---- */
  if (/车辆|推荐|空闲|选车|运力/.test(text)) {
    const idle = biz.vehicles.filter((v) => v.status === 'idle')
    return {
      content: idle.length
        ? `当前可用车辆 ${idle.length} 辆：${idle.slice(0, 4).map((v) => `${v.plate}（${v.model}，${v.tempRange}）`).join('、')}。冷藏订单建议优先新能源冷链车以降低单位能耗。`
        : '当前无空闲车辆，建议等待在途返仓或启用外协运力。',
      links: [
        { label: '智能选车', path: '/select-car' },
        { label: '调度方案建议', path: '/dispatch-advice' },
        { label: '车辆管理', path: '/vehicle-manage' }
      ]
    }
  }

  /* ---- 主题：温控 ---- */
  if (/温控|温度|超限|冷链/.test(text)) {
    const tempEx = biz.exceptions.filter((e) => e.type === '温控超限' && e.status !== '已关闭')
    return {
      content: tempEx.length
        ? `未关闭温控异常 ${tempEx.length} 件：${tempEx.map((e) => e.id).join('、')}。处置建议：就近检查制冷机组、抽检货物中心温度；超温超 1 小时建议转运备用冷柜车并评估批次质量。`
        : '当前无未关闭的温控异常，各温区监测曲线正常。可在温控监测页查看曲线与目标温区。',
      links: [
        { label: '温控监测', path: '/temp-monitor' },
        { label: '温控异常中心', path: '/exception-temp' }
      ]
    }
  }

  /* ---- 主题：延误 ---- */
  if (/延误|延迟|迟到/.test(text)) {
    const delay = biz.exceptions.filter((e) => e.type === '配送延迟' && e.status !== '已关闭')
    return {
      content: delay.length
        ? `延误风险任务 ${delay.length} 件：${delay.map((e) => `${e.id}（${e.desc.slice(0, 20)}…）`).join('；')}。建议改走备选高速路线，并同步客户收货时间窗。`
        : '当前无运输延误风险，干线运输准点率正常。',
      links: [
        { label: '调度方案建议', path: '/dispatch-advice' },
        { label: '运输异常', path: '/exception-transport' }
      ]
    }
  }

  /* ---- 主题：能源 ---- */
  if (/能耗|能源|节能|电|碳/.test(text)) {
    return {
      content:
        '能耗分析：中心仓 2 号制冷机组能耗环比偏高 18%（COP 降至 2.4），建议清洗冷凝器翅片并检测制冷剂压力；冷藏 B 区夜间预冷时长偏长，可启用分时预冷策略。预计两项措施月省电约 5800 kWh。',
      links: [
        { label: '能源总览', path: '/energy-overview' },
        { label: '节能建议', path: '/energy-tips' },
        { label: '碳排估算', path: '/carbon-estimate' }
      ]
    }
  }

  /* ---- 主题：异常处置 ---- */
  if (/异常|告警|风险|处置|处理/.test(text)) {
    const openEx = biz.exceptions.filter((e) => e.status !== '已关闭')
    return {
      content: openEx.length
        ? `当前未关闭异常 ${openEx.length} 件（高风险 ${openEx.filter((e) => e.level === 'high').length} 件）。按流程处置：风险评估 → 生成建议 → 指定责任人 → 执行处理 → 记录结果关闭。`
        : '当前异常事件全部关闭，运营状态健康。',
      links: [
        { label: '异常事件中心', path: '/exception-all' },
        { label: '风险分析', path: '/risk-analysis' }
      ]
    }
  }

  /* ---- 主题：月台 / 预约 ---- */
  if (/月台|预约|提货/.test(text)) {
    const waiting = biz.docks.filter((d) => d.status === '待到达' || d.status === '装卸中')
    return {
      content: waiting.length
        ? `月台当前 ${waiting.length} 个预约待处理/作业中。等待超 30 分钟的车辆将产生「月台等待超时」异常，建议错峰安排到货。`
        : '月台当前空闲，新增预约可自动避开冲突时段。',
      links: [
        { label: '月台预约', path: '/dock-appointment' },
        { label: '预约提货', path: '/pickup-appointment' }
      ]
    }
  }

  /* ---- 兜底 ---- */
  return {
    content: '我暂时没有理解这个问题。演示环境下我可以：查询订单/批次/车辆/异常编号，汇总运营情况，分析库存、温控、延误与能耗。',
    suggestions: quickQuestions.slice(0, 4)
  }
}

/* ================= 发送与交互 ================= */
function send(text?: string) {
  const content = (text ?? input.value).trim()
  if (!content || thinking.value) return

  messages.value.push({ id: uid('msg'), role: 'user', content, time: nowText() })
  input.value = ''
  scrollToBottom()

  const typingId = uid('typing')
  thinking.value = true
  window.setTimeout(() => {
    messages.value.push({ id: typingId, role: 'bot', content: '', time: nowText(), typing: true })
    scrollToBottom()
  }, 240)

  window.setTimeout(() => {
    const reply = answer(content)
    const index = messages.value.findIndex((item) => item.id === typingId)
    if (index >= 0) {
      messages.value[index] = { id: typingId, role: 'bot', time: nowText(), ...reply }
    }
    thinking.value = false
    scrollToBottom()
    if (!open.value) unread.value += 1
  }, 900)
}

function goLink(link: BotLink) {
  router.push({ path: link.path, query: link.query })
  open.value = false
}

function toggle() {
  open.value = !open.value
  if (open.value) {
    unread.value = 0
    scrollToBottom()
  }
}

onUnmounted(() => {
  thinking.value = false
})
</script>

<template>
  <div class="assistant" :class="{ 'is-open': open }">
    <!-- 聊天面板 -->
    <transition name="panel-pop">
      <section v-if="open" class="assistant-panel">
        <header class="assistant-panel__head">
          <div class="bot-avatar">
            <el-icon><Service /></el-icon>
            <span class="bot-avatar__ring"></span>
          </div>
          <div class="assistant-panel__title">
            <h3>AI 冷链智脑</h3>
            <p>
              <i class="online-dot"></i>
              在线 · 基于模拟数据 · 规则引擎问答
            </p>
          </div>
          <button class="head-btn" title="打开智脑工作台" @click="goLink({ label: '', path: '/ai-brain' })">
            <el-icon><DataAnalysis /></el-icon>
          </button>
          <button class="close-btn" @click="open = false">
            <el-icon><Close /></el-icon>
          </button>
        </header>

        <div ref="listRef" class="assistant-panel__body">
          <div v-for="message in messages" :key="message.id" class="msg" :class="`msg--${message.role}`">
            <div v-if="message.role === 'bot'" class="msg__avatar">
              <el-icon><Service /></el-icon>
            </div>

            <div class="msg__body">
              <div v-if="message.typing" class="msg__typing">
                <i></i><i></i><i></i>
              </div>
              <template v-else>
                <div class="msg__bubble">{{ message.content }}</div>
                <div v-if="message.links?.length" class="msg__links">
                  <button v-for="link in message.links" :key="link.path + link.label" @click="goLink(link)">
                    ↗ {{ link.label }}
                  </button>
                </div>
                <div v-if="message.suggestions?.length" class="msg__suggestions">
                  <button v-for="item in message.suggestions" :key="item" @click="send(item)">{{ item }}</button>
                </div>
              </template>
              <span class="msg__time num-font">{{ message.time }}</span>
            </div>
          </div>
        </div>

        <div class="assistant-panel__quick">
          <span class="quick-label">快捷提问</span>
          <button v-for="item in quickQuestions" :key="item" @click="send(item)">{{ item }}</button>
        </div>

        <footer class="assistant-panel__foot">
          <input
            v-model="input"
            placeholder="输入问题，或粘贴订单号 / 批次号 / 车牌号"
            @keyup.enter="send()"
          />
          <button class="send-btn" :disabled="!input.trim() || thinking" @click="send()">
            <el-icon><Promotion /></el-icon>
          </button>
        </footer>
      </section>
    </transition>

    <!-- 悬浮按钮 -->
    <button class="assistant-fab" @click="toggle">
      <span class="assistant-fab__ring"></span>
      <el-icon class="assistant-fab__icon">
        <Close v-if="open" />
        <Service v-else />
      </el-icon>
      <span v-if="!open" class="assistant-fab__label">AI 冷链智脑</span>
      <span v-if="unread && !open" class="assistant-fab__badge">{{ unread }}</span>
    </button>
  </div>
</template>

<style scoped>
.assistant {
  position: fixed;
  right: 26px;
  bottom: 26px;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 14px;
  pointer-events: none;
}

.assistant > * {
  pointer-events: auto;
}

/* 悬浮按钮 */
.assistant-fab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  border: none;
  border-radius: 99px;
  cursor: pointer;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  font-family: inherit;
  background: var(--brand-gradient);
  box-shadow: 0 16px 34px rgba(85, 165, 179, 0.42);
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
}

.assistant-fab:hover {
  transform: translateY(-4px) scale(1.03);
  box-shadow: 0 22px 44px rgba(85, 165, 179, 0.5);
}

.assistant-fab__icon {
  font-size: 20px;
}

.assistant-fab__label {
  letter-spacing: 0.5px;
}

.assistant-fab__ring {
  position: absolute;
  inset: -3px;
  border-radius: 99px;
  border: 2px solid rgba(40, 127, 145, 0.5);
  animation: ringPulse 2.6s ease-out infinite;
}

@keyframes ringPulse {
  0% {
    transform: scale(0.92);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.22);
    opacity: 0;
  }
}

.assistant-fab__badge {
  position: absolute;
  top: -2px;
  right: 2px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 99px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 800;
  color: #fff;
  background: #f4553d;
  box-shadow: 0 0 0 2px #fff;
}

/* 面板 */
.assistant-panel {
  width: 396px;
  height: 566px;
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  overflow: hidden;
  background: var(--bg-card-solid);
  border: 1px solid var(--border-color);
  box-shadow: 0 26px 60px rgba(21, 66, 78, 0.28);
}

.assistant-panel__head {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 14px 16px;
  background: var(--brand-gradient);
  color: #fff;
}

.bot-avatar {
  position: relative;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 21px;
  background: rgba(255, 255, 255, 0.24);
}

.bot-avatar__ring {
  position: absolute;
  inset: -4px;
  border-radius: 18px;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  animation: ringPulse 2.4s ease-out infinite;
}

.assistant-panel__title {
  flex: 1;
  min-width: 0;
}

.assistant-panel__title h3 {
  font-size: 15px;
  font-weight: 700;
}

.assistant-panel__title p {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 3px;
  font-size: 11px;
  opacity: 0.9;
}

.online-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #b6ffcf;
  box-shadow: 0 0 8px #b6ffcf;
}

.head-btn,
.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  cursor: pointer;
  transition: background 0.24s ease;
}

.head-btn:hover,
.close-btn:hover {
  background: rgba(255, 255, 255, 0.36);
}

.assistant-panel__body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: var(--bg-body-gradient);
}

.msg {
  display: flex;
  gap: 8px;
  animation: fadeInUp 0.4s both;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.msg--user {
  flex-direction: row-reverse;
}

.msg__avatar {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 15px;
  background: var(--brand-gradient);
  box-shadow: 0 6px 14px rgba(85, 165, 179, 0.28);
}

.msg__body {
  max-width: 82%;
  display: flex;
  flex-direction: column;
}

.msg--user .msg__body {
  align-items: flex-end;
}

.msg__bubble {
  padding: 10px 13px;
  border-radius: 14px;
  font-size: 12.5px;
  line-height: 1.75;
  white-space: pre-line;
  word-break: break-word;
  background: var(--bg-card-solid);
  border: 1px solid var(--border-color-light);
  color: var(--text-primary);
  box-shadow: var(--shadow-xs);
}

.msg--user .msg__bubble {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
  box-shadow: 0 10px 20px rgba(85, 165, 179, 0.26);
  border-bottom-right-radius: 4px;
}

.msg--bot .msg__bubble {
  border-bottom-left-radius: 4px;
}

.msg__time {
  margin-top: 5px;
  font-size: 10.5px;
  color: var(--text-muted);
}

.msg__typing {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 14px;
  border-bottom-left-radius: 4px;
  background: var(--bg-card-solid);
  border: 1px solid var(--border-color-light);
}

.msg__typing i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brand-primary);
  animation: typing 1.1s infinite ease-in-out;
}

.msg__typing i:nth-child(2) {
  animation-delay: 0.16s;
}

.msg__typing i:nth-child(3) {
  animation-delay: 0.32s;
}

@keyframes typing {
  0%,
  80%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }
  40% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

.msg__links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.msg__links button {
  padding: 5px 11px;
  border-radius: 99px;
  border: 1px solid rgba(40, 127, 145, 0.45);
  background: var(--bg-soft);
  color: var(--brand-primary-dark);
  font-size: 11.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.24s ease;
}

.msg__links button:hover {
  color: #fff;
  background: var(--brand-gradient);
  border-color: transparent;
}

.msg__suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.msg__suggestions button {
  padding: 5px 11px;
  border-radius: 99px;
  border: 1px dashed rgba(40, 127, 145, 0.45);
  background: transparent;
  color: var(--text-secondary);
  font-size: 11.5px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.24s ease;
}

.msg__suggestions button:hover {
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
}

.assistant-panel__quick {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  border-top: 1px solid var(--border-color-light);
  overflow-x: auto;
}

.quick-label {
  font-size: 11px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.assistant-panel__quick button {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px dashed var(--border-color);
  background: var(--bg-soft);
  color: var(--text-secondary);
  font-size: 11px;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.24s ease;
}

.assistant-panel__quick button:hover {
  color: var(--brand-primary-dark);
  border-color: rgba(40, 127, 145, 0.6);
}

.assistant-panel__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 13px;
  border-top: 1px solid var(--border-color-light);
  background: var(--bg-card-solid);
}

.assistant-panel__foot input {
  flex: 1;
  height: 38px;
  padding: 0 14px;
  border-radius: 99px;
  border: 1px solid var(--border-color);
  background: var(--bg-soft-2);
  font-size: 12.5px;
  color: var(--text-primary);
  outline: none;
  font-family: inherit;
  transition: all 0.24s ease;
}

.assistant-panel__foot input:focus {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 3px rgba(40, 127, 145, 0.14);
}

.send-btn {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 50%;
  border: none;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 17px;
  cursor: pointer;
  background: var(--brand-gradient);
  box-shadow: 0 8px 18px rgba(85, 165, 179, 0.32);
  transition: all 0.24s ease;
}

.send-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

.send-btn:not(:disabled):hover {
  transform: translateY(-2px);
}

/* 弹出动画 */
.panel-pop-enter-active,
.panel-pop-leave-active {
  transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.panel-pop-enter-from,
.panel-pop-leave-to {
  opacity: 0;
  transform: translateY(18px) scale(0.96);
}
</style>
