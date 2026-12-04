<script setup lang="ts">
import { computed } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'

const biz = useBizStore()

/* 综合风险评分（订单时效/温控/车辆/库存四个维度） */
const dims = computed(() => {
  const openEx = biz.exceptions.filter((e) => e.status !== '已关闭')
  const tempRisk = openEx.filter((e) => e.type === '温控超限').length
  const delayRisk = openEx.filter((e) => e.type === '配送延迟').length
  const vehicleRisk = biz.vehicles.filter((v) => v.status === 'abnormal' || v.status === 'maintenance').length
  const stockRisk = biz.stocks.filter((s) => s.status !== 'normal').length

  const score = (v: number, full: number) => Math.max(0, 100 - Math.round((v / full) * 100))
  const tempScore = score(tempRisk, 4)
  const delayScore = score(delayRisk, 4)
  const vehicleScore = score(vehicleRisk, 3)
  const stockScore = score(stockRisk, 8)
  const overall = Math.round((tempScore + delayScore + vehicleScore + stockScore) / 4)

  return [
    { key: 'temp', label: '温控风险', score: tempScore, detail: `未关闭温控异常 ${tempRisk} 件`, advice: tempRisk ? '优先处置在途温控事件，抽检货物中心温度' : '温控曲线正常，保持监测' },
    { key: 'delay', label: '时效风险', score: delayScore, detail: `延误类异常 ${delayRisk} 件`, advice: delayRisk ? '改走备选路线并同步客户时间窗' : '干线运输准点率正常' },
    { key: 'vehicle', label: '车辆风险', score: vehicleScore, detail: `异常/维保车辆 ${vehicleRisk} 辆`, advice: vehicleRisk ? '加快探头更换与年度保养进度' : '车队状态健康' },
    { key: 'stock', label: '库存风险', score: stockScore, detail: `预警库存 ${stockRisk} 项`, advice: stockRisk ? '对低库存生成补货，临期批次优先出库' : '库存水位健康' }
  ]
})

const overallScore = computed(() => Math.round(dims.value.reduce((a, d) => a + d.score, 0) / dims.value.length))

const levelOf = (s: number) => (s >= 85 ? { label: '低风险', tag: 'success' } : s >= 65 ? { label: '中风险', tag: 'warning' } : { label: '高风险', tag: 'danger' })

/* 高风险事件列表 */
const riskEvents = computed(() =>
  biz.exceptions
    .filter((e) => e.status !== '已关闭')
    .map((e) => ({
      ...e,
      riskScore: e.level === 'high' ? 82 : e.level === 'medium' ? 64 : 38
    }))
    .sort((a, b) => b.riskScore - a.riskScore)
)
</script>

<template>
  <div class="page">
    <PageHero title="风险分析" desc="综合订单时效、温控、车辆与库存的模拟风险评分与提示（规则引擎生成）" />

    <section class="overall panel block">
      <div class="overall__score">
        <svg viewBox="0 0 120 120" width="150" height="150">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#e2eef1" stroke-width="12" />
          <circle
            cx="60" cy="60" r="52" fill="none" stroke="url(#riskGrad)" stroke-width="12"
            stroke-linecap="round" :stroke-dasharray="`${(overallScore / 100) * 327} 327`"
            transform="rotate(-90 60 60)"
          />
          <defs>
            <linearGradient id="riskGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#8fc8d0" />
              <stop offset="100%" stop-color="#287f91" />
            </linearGradient>
          </defs>
          <text x="60" y="58" text-anchor="middle" font-size="30" font-weight="700" fill="#205565">{{ overallScore }}</text>
          <text x="60" y="78" text-anchor="middle" font-size="10" fill="#8aa0aa">综合安全分</text>
        </svg>
        <div class="overall__level">
          <el-tag size="large" :type="levelOf(overallScore).tag">{{ levelOf(overallScore).label }}</el-tag>
          <p>评分基于当前模拟数据的规则加权，仅作演示。</p>
        </div>
      </div>

      <div class="overall__dims">
        <div v-for="d in dims" :key="d.key" class="dim">
          <div class="dim__head">
            <b>{{ d.label }}</b>
            <span :class="`dim__score dim__score--${levelOf(d.score).tag}`">{{ d.score }} · {{ levelOf(d.score).label }}</span>
          </div>
          <el-progress :percentage="d.score" :stroke-width="10" :color="d.score >= 85 ? '#2fb37a' : d.score >= 65 ? '#ffb020' : '#f4553d'" />
          <p class="dim__detail">{{ d.detail }}</p>
          <p class="dim__advice">建议：{{ d.advice }}</p>
        </div>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">高风险事件排序（未关闭）</h3>
      <el-table :data="riskEvents" size="small">
        <el-table-column prop="id" label="事件编号" width="100" />
        <el-table-column prop="type" label="类型" width="110" />
        <el-table-column prop="desc" label="描述" min-width="240" show-overflow-tooltip />
        <el-table-column label="风险分" width="130">
          <template #default="{ row }">
            <el-progress :percentage="row.riskScore" :stroke-width="8" :color="row.riskScore > 70 ? '#f4553d' : row.riskScore > 50 ? '#ffb020' : '#8fc8d0'" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90" />
        <el-table-column label="操作" width="90" fixed="right">
          <template #default>
            <el-button link type="primary" size="small" @click="$router.push('/exception-all')">处置</el-button>
          </template>
        </el-table-column>
      </el-table>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 12px; }

.overall {
  display: flex;
  gap: 40px;
  align-items: center;
}

.overall__score {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;
}

.overall__level p {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 8px;
  max-width: 160px;
}

.overall__dims {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.dim__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.dim__head b {
  font-size: 13.5px;
  color: var(--text-title);
}

.dim__score { font-size: 12px; font-weight: 600; }
.dim__score--success { color: var(--accent-green); }
.dim__score--warning { color: var(--accent-amber); }
.dim__score--danger { color: var(--accent-red); }

.dim__detail {
  font-size: 11.5px;
  color: var(--text-secondary);
  margin-top: 6px;
}

.dim__advice {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
}
</style>
