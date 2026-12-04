<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'

const router = useRouter()
const biz = useBizStore()

interface BrainMsg {
  role: 'user' | 'bot'
  content: string
  links?: Array<{ label: string; path: string }>
}

const msgs = ref<BrainMsg[]>([
  {
    role: 'bot',
    content: '您好，我是银犁冷链智脑（规则引擎驱动的演示助手，未接入真实大模型）。我可以查询订单、库存、车辆、温控异常并给出运营建议。请问需要什么帮助？',
    links: [
      { label: '查看今日运营汇总', path: '' }
    ]
  }
])

const input = ref('')
const listEl = ref<HTMLDivElement>()

const quickAsks = [
  '汇总今日运营情况', '查询待处理订单', '有哪些库存预警？',
  '推荐可用车辆', '分析运输延误', '查询温控异常', '分析今日能耗变化'
]

/* 规则引擎应答（基于当前模拟数据） */
const answer = (q: string): BrainMsg => {
  const pendingOrders = biz.orders.filter((o) => o.status === '待审核')
  const lowStocks = biz.stocks.filter((s) => s.status === 'low' || s.status === 'abnormal')
  const nearExpiry = biz.stocks.filter((s) => s.status === 'near-expiry')
  const idleVehicles = biz.vehicles.filter((v) => v.status === 'idle')
  const openEx = biz.exceptions.filter((e) => e.status !== '已关闭')
  const delayEx = biz.exceptions.filter((e) => e.type === '配送延迟' && e.status !== '已关闭')

  if (q.includes('运营') || q.includes('汇总')) {
    return {
      role: 'bot',
      content: `今日运营汇总：订单 ${biz.kpis.orders.value} 单（环比 ${biz.kpis.orders.compare}%），完成 ${biz.kpis.done.value} 单，在途车辆 ${biz.kpis.onroad.value} 辆，准时率 ${biz.kpis.onTime.value}%，待处理异常 ${biz.kpis.exceptions.value} 件，单位订单能耗 ${biz.kpis.energyPerOrder.value} kWh/单。`,
      links: [
        { label: '运营总览', path: '/dashboard' },
        { label: '异常事件中心', path: '/exception-all' }
      ]
    }
  }
  if (q.includes('订单') && (q.includes('待') || q.includes('查询'))) {
    return {
      role: 'bot',
      content: pendingOrders.length
        ? `当前有 ${pendingOrders.length} 笔待审核订单：${pendingOrders.map((o) => `${o.id}（${o.goodsName}）`).join('、')}。建议尽快审核并分配履约仓库。`
        : '当前没有待审核订单，全部订单已进入履约流程。',
      links: [{ label: '前往订单中心', path: '/order-center' }]
    }
  }
  if (q.includes('库存') || q.includes('预警')) {
    return {
      role: 'bot',
      content: `库存预警：低库存/异常 ${lowStocks.length} 项（${lowStocks.map((s) => s.goodsName).join('、') || '无'}），临期 ${nearExpiry.length} 项（${nearExpiry.map((s) => s.goodsName).join('、') || '无'}）。建议对低库存商品生成补货计划，临期批次优先安排出库促销或调拨。`,
      links: [
        { label: '库存中心', path: '/inventory-center' },
        { label: '库存预警分析', path: '/stock-alert' }
      ]
    }
  }
  if (q.includes('车辆') || q.includes('推荐')) {
    return {
      role: 'bot',
      content: idleVehicles.length
        ? `当前可用车辆 ${idleVehicles.length} 辆：${idleVehicles.slice(0, 4).map((v) => `${v.plate}（${v.model}，${v.tempRange}）`).join('、')}。冷藏类订单建议优先新能源冷链车以降低单位能耗。`
        : '当前无空闲车辆，建议等待在途车辆返仓或安排外协运力。',
      links: [
        { label: '车辆管理', path: '/vehicle-manage' },
        { label: '智能选车', path: '/select-car' }
      ]
    }
  }
  if (q.includes('延误') || q.includes('延迟')) {
    return {
      role: 'bot',
      content: delayEx.length
        ? `当前运输延误风险 ${delayEx.length} 件：${delayEx.map((e) => `${e.id}（${e.desc.slice(0, 24)}…）`).join('；')}。建议改走备选高速路线并同步客户收货时间窗。`
        : '当前无运输延误风险，干线运输正常。',
      links: [{ label: '调度方案建议', path: '/dispatch-advice' }]
    }
  }
  if (q.includes('温控') || q.includes('温度')) {
    const tempEx = openEx.filter((e) => e.type === '温控超限')
    return {
      role: 'bot',
      content: tempEx.length
        ? `当前未关闭温控异常 ${tempEx.length} 件：${tempEx.map((e) => e.id).join('、')}。处置建议：就近检查制冷机组、抽检货物中心温度，超温超 1 小时建议转备用冷柜车并评估批次质量。`
        : '当前无未关闭的温控异常事件，各温区监测曲线正常。',
      links: [
        { label: '温控监测', path: '/temp-monitor' },
        { label: '温控异常', path: '/exception-temp' }
      ]
    }
  }
  if (q.includes('能耗') || q.includes('能源')) {
    return {
      role: 'bot',
      content: '今日能耗分析：中心仓 2 号制冷机组能耗环比高 18%（COP 降至 2.4），建议清洗冷凝器翅片并检测制冷剂压力；冷藏 B 区夜间预冷时长偏长，可启用分时预冷策略。预计两项措施月省电约 5800 kWh。',
      links: [
        { label: '能源总览', path: '/energy-overview' },
        { label: '节能建议', path: '/energy-tips' }
      ]
    }
  }
  return {
    role: 'bot',
    content: '我暂时没有理解这个问题。演示环境下我可以回答：运营汇总、订单查询、库存预警、车辆推荐、延误分析、温控异常、能耗变化等话题。',
    links: quickAsks.slice(0, 3).map((q2) => ({ label: q2, path: `ask:${q2}` }))
  }
}

const send = (text?: string) => {
  const q = (text ?? input.value).trim()
  if (!q) return
  msgs.value.push({ role: 'user', content: q })
  input.value = ''
  const reply = answer(q)
  window.setTimeout(() => {
    msgs.value.push(reply)
    nextTick(() => listEl.value?.scrollTo({ top: 99999, behavior: 'smooth' }))
  }, 420)
  nextTick(() => listEl.value?.scrollTo({ top: 99999, behavior: 'smooth' }))
}

const onLink = (link: { label: string; path: string }) => {
  if (link.path.startsWith('ask:')) send(link.path.slice(4))
  else if (link.path) router.push(link.path)
}
</script>

<template>
  <div class="page">
    <PageHero title="AI 冷链智脑" desc="基于规则引擎与实时模拟数据的运营问答（演示能力，未接入真实大模型推理服务）" />

    <section class="brain panel">
      <div ref="listEl" class="brain__list">
        <div v-for="(m, i) in msgs" :key="i" class="msg" :class="m.role">
          <div class="msg__avatar">{{ m.role === 'bot' ? '智' : '我' }}</div>
          <div class="msg__body">
            <p>{{ m.content }}</p>
            <div v-if="m.links?.length" class="msg__links">
              <button v-for="l in m.links" :key="l.label" class="msg__link" @click="onLink(l)">
                {{ l.path.startsWith('ask:') || !l.path ? '' : '↗ ' }}{{ l.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="brain__quick">
        <button v-for="q in quickAsks" :key="q" class="quick-btn" @click="send(q)">{{ q }}</button>
      </div>

      <div class="brain__input">
        <el-input
          v-model="input"
          placeholder="输入问题，如：有哪些库存预警？"
          size="large"
          @keyup.enter="send()"
        />
        <el-button type="primary" size="large" @click="send()">发送</el-button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page {
  height: 100%;
  overflow-y: auto;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.brain {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px 24px;
  min-height: 480px;
}

.brain__list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 6px 2px;
  max-height: 460px;
  min-height: 300px;
}

.msg {
  display: flex;
  gap: 10px;
  max-width: 82%;
}

.msg__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  background: var(--brand-gradient);
}

.msg__body {
  background: var(--bg-soft);
  border: 1px solid var(--border-color-light);
  border-radius: 4px 14px 14px 14px;
  padding: 10px 14px;
}

.msg__body p {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.65;
}

.msg.user {
  margin-left: auto;
  flex-direction: row-reverse;
}

.msg.user .msg__avatar { background: var(--brand-primary-dark); }

.msg.user .msg__body {
  background: var(--brand-gradient-soft);
  border-radius: 14px 4px 14px 14px;
}

.msg__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.msg__link {
  border: 1px solid rgba(85, 165, 179, 0.5);
  background: var(--bg-card-solid);
  color: var(--brand-primary-dark);
  border-radius: 99px;
  padding: 4px 12px;
  font-size: 11.5px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.22s ease;
}

.msg__link:hover {
  background: var(--brand-primary-dark);
  color: #fff;
}

.brain__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 0;
  border-top: 1px dashed var(--border-color);
}

.quick-btn {
  border: 1px dashed rgba(85, 165, 179, 0.5);
  border-radius: 99px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  padding: 5px 13px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.22s ease;
}

.quick-btn:hover {
  color: var(--brand-primary-dark);
  background: var(--bg-soft);
}

.brain__input {
  display: flex;
  gap: 10px;
}
</style>
