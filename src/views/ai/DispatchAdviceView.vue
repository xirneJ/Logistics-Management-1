<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'

const biz = useBizStore()

/* 以待分配任务为核心生成候选方案 */
const targetTasks = computed(() => biz.tasks.filter((t) => t.status === '待分配' || t.status === '待执行'))

const adviceMap = computed(() =>
  targetTasks.value.map((t) => {
    const order = biz.orders.find((o) => o.id === t.orderId)
    const candidates = biz.vehicles
      .filter((v) => v.status === 'idle' || v.status === 'delivering')
      .map((v) => {
        const loadRate = order ? Math.min((order.weightKg / 1000 / v.loadTon) * 100, 999) : 0
        const cost = order ? Math.round(320 + v.loadTon * 60 + (order.weightKg * 0.35)) : 0
        const hours = order ? Number((1.5 + (order.weightKg > 2000 ? 1 : 0.4)).toFixed(1)) : 2
        const risk = loadRate > 85 ? '高' : loadRate > 60 ? '中' : '低'
        const fitTemp = order ? (v.tempRange.includes('常温') ? order.tempZone === 'normal' : true) : true
        const fitLoad = loadRate <= 100
        return {
          vehicle: v,
          loadRate: Math.min(Math.round(loadRate), 100),
          cost,
          hours,
          risk,
          fitTemp,
          fitLoad,
          score: (fitTemp ? 40 : 0) + (fitLoad ? 30 : 0) + (v.status === 'idle' ? 15 : 5) + (v.energy === '新能源' ? 10 : 4) + (risk === '低' ? 5 : 0)
        }
      })
      .sort((a, b) => b.score - a.score)
    return { task: t, order, candidates: candidates.slice(0, 3) }
  })
)

const adopted = ref<Record<string, string>>({})

const adopt = (taskId: string, vehicleId: string) => {
  adopted.value[taskId] = vehicleId
  ElMessage.success(`已采纳建议方案：任务 ${taskId} → 车辆 ${biz.vehicleOf(vehicleId)?.plate}。可在配送任务页完成正式分配。`)
}

const keepOriginal = (taskId: string) => {
  ElMessage.info(`任务 ${taskId} 保留原调度方案（未采纳 AI 建议）`)
}
</script>

<template>
  <div class="page">
    <PageHero title="调度方案建议" desc="基于温区匹配、装载率与成本的候选调度方案对比（规则引擎生成，用户可保留原方案）" />

    <el-empty v-if="!adviceMap.length" description="当前无待调度任务，全部任务已分配" />

    <section v-for="group in adviceMap" :key="group.task.id" class="panel block">
      <div class="task-head">
        <div>
          <h3 class="block-title">任务 {{ group.task.id }} · {{ group.task.to }}</h3>
          <p class="task-sub">
            关联订单 {{ group.task.orderId }} ·
            {{ group.order?.goodsName }} ·
            {{ group.order?.weightKg }}kg ·
            温区 {{ group.order ? (group.order.tempZone === 'cold' ? '冷藏' : group.order.tempZone === 'frozen' ? '冷冻' : group.order.tempZone === 'deep' ? '深冷' : group.order.tempZone === 'constant' ? '恒温' : '常温') : '—' }}
          </p>
        </div>
        <el-button size="small" @click="keepOriginal(group.task.id)">保留原方案</el-button>
      </div>

      <div class="cand-grid">
        <div
          v-for="(c, i) in group.candidates"
          :key="c.vehicle.id"
          class="cand"
          :class="{ 'is-best': i === 0, 'is-adopted': adopted[group.task.id] === c.vehicle.id, 'is-unfit': !c.fitTemp || !c.fitLoad }"
        >
          <div class="cand__head">
            <span class="cand__rank">{{ i === 0 ? '推荐' : `候选 ${i + 1}` }}</span>
            <el-tag v-if="adopted[group.task.id] === c.vehicle.id" size="small" type="success">已采纳</el-tag>
          </div>
          <div class="cand__vehicle">
            <b>{{ c.vehicle.plate }}</b>
            <span>{{ c.vehicle.model }} · {{ c.vehicle.energy }}</span>
          </div>
          <div class="cand__metrics">
            <div><i>装载率</i><b :class="{ 'is-warn': c.loadRate > 85 }">{{ c.loadRate }}%</b></div>
            <div><i>预计耗时</i><b>{{ c.hours }}h</b></div>
            <div><i>估算成本</i><b>¥{{ c.cost.toLocaleString() }}</b></div>
            <div><i>风险</i><b :class="{ 'is-danger': c.risk === '高' }">{{ c.risk }}</b></div>
          </div>
          <p v-if="!c.fitTemp" class="cand__unfit">✗ 温区不匹配，不建议选用</p>
          <p v-else-if="!c.fitLoad" class="cand__unfit">✗ 超出载重上限，不适用</p>
          <p v-else class="cand__fit">{{ i === 0 ? '✓ 温区/载重匹配，综合评分最高' : '✓ 温区/载重匹配' }}</p>
          <el-button
            v-if="c.fitTemp && c.fitLoad"
            type="primary"
            size="small"
            class="cand__btn"
            :disabled="adopted[group.task.id] === c.vehicle.id"
            @click="adopt(group.task.id, c.vehicle.id)"
          >
            {{ adopted[group.task.id] === c.vehicle.id ? '已采纳' : '采纳建议' }}
          </el-button>
        </div>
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

.block { padding: 18px 20px; }
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 4px; }

.task-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
}

.task-sub {
  font-size: 12px;
  color: var(--text-muted);
}

.cand-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.cand {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 14px 16px;
  background: var(--bg-soft-2);
  transition: all 0.24s ease;
}

.cand.is-best {
  border-color: var(--brand-primary);
  box-shadow: 0 0 0 1px var(--brand-primary);
}

.cand.is-adopted {
  background: #e2f5ec;
  border-color: var(--accent-green);
}

.cand.is-unfit { opacity: 0.62; }

.cand__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.cand__rank {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 99px;
  background: var(--bg-soft);
  color: var(--text-secondary);
}

.cand.is-best .cand__rank {
  background: var(--brand-gradient);
  color: #fff;
}

.cand__vehicle b {
  display: block;
  font-size: 15px;
  color: var(--text-title);
}

.cand__vehicle span {
  font-size: 11.5px;
  color: var(--text-muted);
}

.cand__metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px 10px;
  margin: 12px 0;
}

.cand__metrics i {
  display: block;
  font-style: normal;
  font-size: 10.5px;
  color: var(--text-muted);
}

.cand__metrics b {
  font-size: 13.5px;
  color: var(--text-primary);
}

.cand__metrics b.is-warn { color: var(--accent-amber); }
.cand__metrics b.is-danger { color: var(--accent-red); }

.cand__fit,
.cand__unfit {
  font-size: 11.5px;
  margin-bottom: 10px;
}

.cand__fit { color: var(--accent-green); }
.cand__unfit { color: var(--accent-red); }

.cand__btn { width: 100%; }
</style>
