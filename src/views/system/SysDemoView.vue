<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'

const biz = useBizStore()

const storageUsed = computed(() => {
  try {
    const raw = localStorage.getItem('yl-coldchain-biz-v1') ?? ''
    return `${(raw.length / 1024).toFixed(1)} KB`
  } catch {
    return '—'
  }
})

const hasCustomData = computed(() => {
  try {
    return !!localStorage.getItem('yl-coldchain-biz-v1')
  } catch {
    return false
  }
})

const dataCounts = computed(() => [
  { label: '订单', value: biz.orders.length },
  { label: '批次', value: biz.batches.length },
  { label: '库存记录', value: biz.stocks.length },
  { label: '配送任务', value: biz.tasks.length },
  { label: '车辆', value: biz.vehicles.length },
  { label: '异常事件', value: biz.exceptions.length },
  { label: '月台预约', value: biz.docks.length },
  { label: '客户评价', value: biz.ratings.length }
])

const onReset = () => {
  ElMessageBox.confirm(
    '重置后将清除本次演示期间的全部业务操作（新建订单、库存调整、异常处置等），恢复初始演示数据。确认重置？',
    '重置演示数据',
    { type: 'warning', confirmButtonText: '确认重置', cancelButtonText: '取消' }
  )
    .then(() => biz.resetDemo())
    .catch(() => {})
}

const onExport = () => {
  try {
    const raw = localStorage.getItem('yl-coldchain-biz-v1') ?? '{}'
    const blob = new Blob([JSON.stringify(JSON.parse(raw), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'yl-coldchain-demo-data.json'
    a.click()
    URL.revokeObjectURL(url)
    ElMessage.success('演示数据已导出为 JSON 文件')
  } catch {
    ElMessage.warning('导出失败，请稍后再试')
  }
}
</script>

<template>
  <div class="page">
    <PageHero title="数据演示设置" desc="模拟数据状态查看、导出与重置（localStorage 持久化）">
      <template #actions>
        <el-button :icon="'Download'" @click="onExport">导出演示数据</el-button>
        <el-button type="danger" :icon="'RefreshLeft'" @click="onReset">重置演示数据</el-button>
      </template>
    </PageHero>

    <el-alert
      title="持久化说明"
      description="您的演示操作（新建订单、库存调整、月台预约、异常处置、评价等）会自动保存到浏览器 localStorage，刷新页面后仍然可见。重置将恢复到初始演示数据集。"
      type="info"
      show-icon
      :closable="false"
      class="notice"
    />

    <section class="counts">
      <div v-for="c in dataCounts" :key="c.label" class="panel count-card">
        <i>{{ c.label }}</i><b>{{ c.value }}</b>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">存储状态</h3>
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="持久化状态">
          <el-tag size="small" :type="hasCustomData ? 'success' : 'info'">{{ hasCustomData ? '已保存操作数据' : '初始演示数据' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="占用空间">{{ storageUsed }}</el-descriptions-item>
        <el-descriptions-item label="存储键名">yl-coldchain-biz-v1</el-descriptions-item>
      </el-descriptions>
    </section>

    <section class="panel block">
      <h3 class="block-title">演示流程指引</h3>
      <el-steps direction="vertical" :active="99" space="70px">
        <el-step title="流程 A · 订单履约" description="订单中心新建订单 → 审核 → 分配仓库 → 生成出库任务 → 创建配送任务 → 模拟签收" />
        <el-step title="流程 B · 温控异常" description="温控监测页模拟温度超限 → 异常中心指定责任人 → 开始处理 → 记录结果关闭" />
        <el-step title="流程 C · 智能选车" description="智能选车填写货物参数 → 匹配车型 → 保存方案 → 生成配送任务" />
        <el-step title="流程 D · 库存管理" description="库存中心发现低库存 → 补货 / 库存变更 → 库存预警分析查看结果" />
        <el-step title="流程 E · 能源管理" description="仓库能耗发现异常设备 → 节能建议标记已处理 → 异常中心关闭能源事件" />
        <el-step title="流程 F · 月台协同" description="月台预约新增（含冲突检测）→ 开始装卸 → 完成作业联动出库状态" />
      </el-steps>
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

.counts {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 12px;
}

.count-card { padding: 12px; text-align: center; }

.count-card i {
  display: block;
  font-style: normal;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.count-card b {
  font-size: 19px;
  color: var(--brand-primary-dark);
}
</style>
