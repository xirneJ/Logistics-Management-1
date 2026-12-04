<script setup lang="ts">
import { computed, reactive } from 'vue'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

/* 规则估算（演示口径） */
const form = reactive({
  weightKg: 800,
  volumeM3: 2.5,
  tempZone: 'cold',
  distanceKm: 120,
  vehicleModel: '中型冷藏车',
  urgency: '普件'
})

const vehicleRates: Record<string, { base: number; perKm: number }> = {
  '小型冷藏车': { base: 180, perKm: 2.2 },
  '中型冷藏车': { base: 320, perKm: 3.2 },
  '中型冷冻车': { base: 380, perKm: 3.6 },
  '新能源冷链车': { base: 300, perKm: 2.8 },
  '大型冷链车': { base: 620, perKm: 4.8 }
}

const tempSurcharge: Record<string, number> = { cold: 1.15, frozen: 1.3, deep: 1.45, constant: 1.1, normal: 1 }
const urgencySurcharge: Record<string, number> = { '普件': 1, '加急': 1.2, '当日达': 1.35 }

const quote = computed(() => {
  const rate = vehicleRates[form.vehicleModel]
  const weightFee = form.weightKg * 0.35
  const volumeFee = Math.max(form.volumeM3 - 2, 0) * 80
  const distanceFee = form.distanceKm * rate.perKm
  const subTotal = rate.base + weightFee + volumeFee + distanceFee
  const total = Math.round(subTotal * tempSurcharge[form.tempZone] * urgencySurcharge[form.urgency])
  return {
    base: rate.base,
    weightFee: Math.round(weightFee),
    volumeFee: Math.round(volumeFee),
    distanceFee: Math.round(distanceFee),
    tempRatio: tempSurcharge[form.tempZone],
    urgencyRatio: urgencySurcharge[form.urgency],
    total
  }
})
</script>

<template>
  <div class="page">
    <PageHero title="费用估算" desc="冷链运输费用规则估算器（演示计算，不代表真实结算价格）" />

    <el-alert
      title="估算口径说明"
      description="估算费用 = 车型基价 + 重量费(0.35元/kg) + 超体积费 + 里程费 × 温区系数 × 时效系数。全部为前端演示规则，实际运费以合同结算价为准。"
      type="info"
      show-icon
      :closable="false"
      class="notice"
    />

    <section class="fee-layout">
      <div class="panel block">
        <h3 class="block-title">估算参数</h3>
        <el-form label-width="100px">
          <el-form-item label="重量(kg)">
            <el-input-number v-model="form.weightKg" :min="10" :max="20000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="体积(m³)">
            <el-input-number v-model="form.volumeM3" :min="0.1" :max="60" :step="0.1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="温区">
            <el-select v-model="form.tempZone" style="width: 100%">
              <el-option v-for="(label, key) in tempZoneLabel" :key="key" :label="`${label}（×${tempSurcharge[key]}）`" :value="key" />
            </el-select>
          </el-form-item>
          <el-form-item label="运输距离(km)">
            <el-input-number v-model="form.distanceKm" :min="5" :max="2000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="车型">
            <el-select v-model="form.vehicleModel" style="width: 100%">
              <el-option v-for="(r, m) in vehicleRates" :key="m" :label="`${m}（基价 ¥${r.base}）`" :value="m" />
            </el-select>
          </el-form-item>
          <el-form-item label="配送时效">
            <el-radio-group v-model="form.urgency">
              <el-radio-button value="普件">普件</el-radio-button>
              <el-radio-button value="加急">加急</el-radio-button>
              <el-radio-button value="当日达">当日达</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <div class="panel block">
        <h3 class="block-title">估算结果</h3>
        <div class="quote-item"><i>车型基价</i><b>¥{{ quote.base }}</b></div>
        <div class="quote-item"><i>重量费（{{ form.weightKg }}kg × 0.35）</i><b>¥{{ quote.weightFee }}</b></div>
        <div class="quote-item"><i>超体积费（>2m³ 部分）</i><b>¥{{ quote.volumeFee }}</b></div>
        <div class="quote-item"><i>里程费（{{ form.distanceKm }}km）</i><b>¥{{ quote.distanceFee }}</b></div>
        <div class="quote-item"><i>温区系数（{{ tempZoneLabel[form.tempZone] }}）</i><b>×{{ quote.tempRatio }}</b></div>
        <div class="quote-item"><i>时效系数（{{ form.urgency }}）</i><b>×{{ quote.urgencyRatio }}</b></div>
        <div class="quote-total">
          <i>估算总费用</i>
          <b>¥{{ quote.total.toLocaleString() }}</b>
        </div>
        <el-alert title="演示计算结果，不代表真实结算价格，实际费用以合同为准" type="warning" :closable="false" show-icon class="mt12" />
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 14px; }

.notice { border-radius: var(--radius-sm); }

.fee-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.quote-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-soft);
  margin-bottom: 8px;
}

.quote-item i {
  font-style: normal;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.quote-item b {
  font-size: 14px;
  color: var(--text-title);
}

.quote-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient-soft);
  border: 1px dashed rgba(85, 165, 179, 0.5);
  margin: 12px 0;
}

.quote-total i {
  font-style: normal;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-title);
}

.quote-total b {
  font-size: 24px;
  color: #205565;
}

.mt12 { margin-top: 12px; }
</style>
