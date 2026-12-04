<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { Receipt } from '@/types/coldchain'

const biz = useBizStore()

const statusTag: Record<string, string> = { '已签收': 'success', '待签收': 'warning', '异常签收': 'danger' }

const printVisible = ref(false)
const printRow = ref<Receipt | null>(null)
const openPrint = (row: Receipt) => {
  printRow.value = row
  printVisible.value = true
}
const printOrder = computed(() => biz.orders.find((o) => o.id === printRow.value?.orderId))
const doPrint = () => window.print()
</script>

<template>
  <div class="page">
    <PageHero title="电子回单" desc="配送签收电子回单管理与打印预览（模拟数据）" />

    <section class="panel block">
      <el-table :data="biz.receipts" size="small">
        <el-table-column prop="id" label="回单编号" width="90" />
        <el-table-column prop="orderId" label="订单号" width="110" />
        <el-table-column prop="taskId" label="配送任务" width="110" />
        <el-table-column prop="signTime" label="签收时间" width="150">
          <template #default="{ row }">{{ row.signTime || '—' }}</template>
        </el-table-column>
        <el-table-column prop="signer" label="签收人" width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.signer || '—' }}</template>
        </el-table-column>
        <el-table-column label="温控达标" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.tempOk ? 'success' : 'danger'">{{ row.tempOk ? '达标' : '异常' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag[row.status]">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openPrint(row)">打印预览</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 打印预览 -->
    <el-dialog v-model="printVisible" title="电子回单 · 打印预览" width="620px">
      <template v-if="printRow && printOrder">
        <div class="receipt-paper">
          <h2>银犁冷链 · 配送签收回单</h2>
          <div class="rp-meta">
            <span>回单编号：{{ printRow.id }}</span>
            <span>订单号：{{ printRow.orderId }}</span>
            <span>任务号：{{ printRow.taskId }}</span>
          </div>
          <table class="rp-table">
            <tbody>
              <tr><th>客户</th><td>{{ biz.custName(printOrder.customerId) }}</td></tr>
              <tr><th>货物</th><td>{{ printOrder.goodsName }} · {{ printOrder.weightKg }}kg</td></tr>
              <tr><th>温区要求</th><td>{{ printOrder.remark || '按订单温区标准执行' }}</td></tr>
              <tr><th>签收时间</th><td>{{ printRow.signTime || '待签收' }}</td></tr>
              <tr><th>签收人</th><td>{{ printRow.signer || '—' }}</td></tr>
              <tr><th>温控结论</th><td>{{ printRow.tempOk ? '全程温控达标，准予签收' : '温控异常，按异常流程处理' }}</td></tr>
            </tbody>
          </table>
          <div class="rp-foot">
            <span>本回单为演示环境模拟生成，不具备法律效力</span>
            <span>签收确认：__________</span>
          </div>
        </div>
      </template>
      <template #footer>
        <el-button @click="printVisible = false">关闭</el-button>
        <el-button type="primary" :icon="'Printer'" @click="doPrint">打印</el-button>
      </template>
    </el-dialog>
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

.receipt-paper {
  background: #fff;
  border: 1px solid #d4e6ea;
  border-radius: 12px;
  padding: 24px 28px;
}

.receipt-paper h2 {
  text-align: center;
  font-size: 17px;
  color: #205565;
  letter-spacing: 2px;
  margin-bottom: 14px;
}

.rp-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: #5e7783;
  border-bottom: 1px dashed #d4e6ea;
  padding-bottom: 10px;
  margin-bottom: 12px;
}

.rp-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.rp-table th,
.rp-table td {
  border: 1px solid #d4e6ea;
  padding: 8px 12px;
  text-align: left;
}

.rp-table th {
  background: #e8f4f5;
  width: 110px;
  color: #205565;
}

.rp-foot {
  margin-top: 16px;
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: #8aa0aa;
}
</style>
