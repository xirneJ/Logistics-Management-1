<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const biz = useBizStore()

const batchId = ref(biz.batches.find((b) => b.status !== '在库')?.id ?? biz.batches[0].id)
const batch = computed(() => biz.batches.find((b) => b.id === batchId.value)!)

const temp = computed(() => biz.tempRecords.find((r) => r.targetId === batchId.value))
const temps = computed(() => (temp.value ? temp.value.points.map((p) => p.temp) : [2.1, 2.4, 2.0]))

const orders = computed(() => biz.orders.filter((o) => batch.value.orderIds.includes(o.id)))
const tasks = computed(() => biz.tasks.filter((t) => batch.value.orderIds.includes(t.orderId)))
const exceptions = computed(() => biz.exceptions.filter((e) => e.batchId === batchId.value))
const receipts = computed(() => biz.receipts.filter((r) => batch.value.orderIds.includes(r.orderId)))
const stock = computed(() => biz.stocks.find((s) => s.batchId === batchId.value))

const summary = computed(() => ({
  min: Math.min(...temps.value),
  max: Math.max(...temps.value),
  avg: Number((temps.value.reduce((a, b) => a + b, 0) / temps.value.length).toFixed(1)),
  abnormal: temp.value?.abnormalCount ?? 0
}))

const signStatus = computed(() => {
  if (receipts.value.length && receipts.value[0].status === '已签收') return `已签收（${receipts.value[0].signer}）`
  const t = tasks.value[0]
  if (t) return t.status === '配送中' ? '配送中 · 待签收' : '待执行'
  return '未创建配送任务'
})

const onPrint = () => window.print()
</script>

<template>
  <div class="page">
    <PageHero title="追溯报告" desc="可打印的批次追溯报告预览（模拟数据，未接入真实传感器）">
      <template #actions>
        <el-select v-model="batchId" filterable placeholder="选择批次" class="batch-select">
          <el-option v-for="b in biz.batches" :key="b.id" :label="`${b.id} · ${b.goodsName}`" :value="b.id" />
        </el-select>
        <el-button type="primary" :icon="'Printer'" @click="onPrint">打印报告</el-button>
      </template>
    </PageHero>

    <!-- 报告纸张 -->
    <section class="report paper">
      <header class="report__head">
        <div>
          <h1>银犁冷链智脑 · 批次追溯报告</h1>
          <p>报告编号：TR-{{ batchId.replace(/\D/g, '') }} · 生成时间（演示）：{{ batch.inboundTime }}</p>
        </div>
        <span class="report__stamp">模拟数据 · 仅供演示</span>
      </header>

      <h3 class="report__sec">一、批次基本信息</h3>
      <table class="report__table">
        <tbody>
          <tr>
            <th>批次编号</th><td>{{ batch.id }}</td>
            <th>商品名称</th><td>{{ batch.goodsName }}</td>
          </tr>
          <tr>
            <th>生产日期</th><td>{{ batch.produceDate }}</td>
            <th>保质期</th><td>{{ batch.shelfLife }} 天</td>
          </tr>
          <tr>
            <th>所在仓库</th><td>{{ biz.whName(batch.warehouseId) }}</td>
            <th>温区要求</th><td>{{ tempZoneLabel[batch.tempZone] }}</td>
          </tr>
          <tr>
            <th>批次数量</th><td>{{ batch.quantity }}</td>
            <th>库存状态</th><td>{{ stock ? `${stock.available} ${stock.unit} 可用` : batch.status }}</td>
          </tr>
        </tbody>
      </table>

      <h3 class="report__sec">二、运输时间轴</h3>
      <table class="report__table">
        <thead>
          <tr><th>环节</th><th>单据</th><th>节点</th><th>时间</th><th>状态</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>入库</td><td>{{ batch.id }}</td><td>{{ biz.whName(batch.warehouseId) }}</td><td>{{ batch.inboundTime }}</td><td>已完成</td>
          </tr>
          <tr v-for="o in orders" :key="o.id">
            <td>订单履约</td><td>{{ o.id }}</td><td>{{ biz.custName(o.customerId) }}</td><td>{{ o.appointTime }}</td><td>{{ o.status }}</td>
          </tr>
          <tr v-for="t in tasks" :key="t.id">
            <td>运输配送</td><td>{{ t.id }}</td><td>{{ t.from }} → {{ t.to }}</td><td>{{ t.eta }}</td><td>{{ t.status }}</td>
          </tr>
          <tr v-if="!tasks.length">
            <td colspan="5" class="report__empty">暂无运输任务</td>
          </tr>
        </tbody>
      </table>

      <h3 class="report__sec">三、温控记录摘要</h3>
      <table class="report__table">
        <tbody>
          <tr>
            <th>目标温区</th><td>{{ temp ? `${temp.min}~${temp.max}℃` : '按商品温区标准' }}</td>
            <th>异常次数</th><td>{{ summary.abnormal }} 次</td>
          </tr>
          <tr>
            <th>全程最高</th><td>{{ summary.max }}℃</td>
            <th>全程最低</th><td>{{ summary.min }}℃</td>
          </tr>
          <tr>
            <th>平均温度</th><td>{{ summary.avg }}℃</td>
            <th>数据来源</th><td>前端模拟生成（未接入真实传感器）</td>
          </tr>
        </tbody>
      </table>

      <h3 class="report__sec">四、异常处理结果</h3>
      <table class="report__table">
        <thead>
          <tr><th>事件编号</th><th>类型</th><th>处理状态</th><th>处理说明</th></tr>
        </thead>
        <tbody>
          <tr v-for="e in exceptions" :key="e.id">
            <td>{{ e.id }}</td><td>{{ e.type }}</td><td>{{ e.status }}</td>
            <td>{{ e.logs[e.logs.length - 1]?.note ?? e.suggestion }}</td>
          </tr>
          <tr v-if="!exceptions.length">
            <td colspan="4" class="report__empty">本批次运输全程无异常</td>
          </tr>
        </tbody>
      </table>

      <h3 class="report__sec">五、签收状态</h3>
      <table class="report__table">
        <tbody>
          <tr>
            <th>签收状态</th><td>{{ signStatus }}</td>
            <th>温控达标</th><td>{{ receipts.length ? (receipts[0].tempOk ? '达标' : '异常签收') : '—' }}</td>
          </tr>
          <tr v-if="receipts.length">
            <th>签收时间</th><td>{{ receipts[0].signTime || '—' }}</td>
            <th>签收人</th><td>{{ receipts[0].signer || '—' }}</td>
          </tr>
        </tbody>
      </table>

      <footer class="report__foot">
        <span>本报告由银犁冷链智脑一体化数字物流管理平台生成（演示环境）</span>
        <span>链聚银犁 · 智达西南</span>
      </footer>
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

.batch-select { width: 240px; }

.report {
  max-width: 900px;
  background: #fff;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
  padding: 36px 44px;
}

.report__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid var(--brand-primary-dark);
  padding-bottom: 14px;
  margin-bottom: 20px;
}

.report__head h1 {
  font-size: 20px;
  color: #205565;
  letter-spacing: 1px;
}

.report__head p {
  font-size: 12px;
  color: #8aa0aa;
  margin-top: 6px;
}

.report__stamp {
  flex-shrink: 0;
  padding: 4px 12px;
  border: 1px dashed #55a5b3;
  border-radius: 99px;
  color: #287f91;
  font-size: 12px;
  font-weight: 600;
}

.report__sec {
  font-size: 14.5px;
  color: #205565;
  margin: 18px 0 10px;
}

.report__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.report__table th,
.report__table td {
  border: 1px solid #d4e6ea;
  padding: 8px 12px;
  text-align: left;
  color: #2c4a55;
}

.report__table th {
  background: #e8f4f5;
  width: 110px;
  font-weight: 600;
  color: #205565;
}

.report__table thead th {
  text-align: center;
  width: auto;
}

.report__empty {
  text-align: center;
  color: #8aa0aa;
}

.report__foot {
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px dashed #d4e6ea;
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: #8aa0aa;
}

@media print {
  .page { padding: 0; overflow: visible; }
  .batch-select,
  .el-button { display: none !important; }
  .report { border: none; box-shadow: none; max-width: 100%; }
}
</style>
