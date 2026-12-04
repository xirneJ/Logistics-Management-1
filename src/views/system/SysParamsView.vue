<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PageHero from '@/components/common/PageHero.vue'

const params = reactive({
  tempAlarmMin: 15,
  dockWaitAlarmMin: 30,
  lowStockRatio: 30,
  nearExpiryDays: 3,
  refreshSeconds: 5,
  kpiCompare: '环比昨日',
  autoNotice: true,
  autoAdvice: true
})

const onSave = () => ElMessage.success('系统参数已保存（演示保存，作用于全局告警与刷新口径）')
const onReset = () => {
  Object.assign(params, { tempAlarmMin: 15, dockWaitAlarmMin: 30, lowStockRatio: 30, nearExpiryDays: 3, refreshSeconds: 5, kpiCompare: '环比昨日', autoNotice: true, autoAdvice: true })
  ElMessage.info('参数已恢复默认值')
}
</script>

<template>
  <div class="page">
    <PageHero title="系统参数" desc="模拟预警阈值、数据刷新频率与自动化开关（演示配置）">
      <template #actions>
        <el-button @click="onReset">恢复默认</el-button>
        <el-button type="primary" :icon="'Check'" @click="onSave">保存参数</el-button>
      </template>
    </PageHero>

    <section class="panel block">
      <h3 class="block-title">预警阈值</h3>
      <el-form label-width="190px" class="param-form">
        <el-form-item label="温控超限告警时长(分钟)">
          <el-slider v-model="params.tempAlarmMin" :min="5" :max="60" :step="5" show-input />
        </el-form-item>
        <el-form-item label="月台等待超时阈值(分钟)">
          <el-slider v-model="params.dockWaitAlarmMin" :min="10" :max="90" :step="5" show-input />
        </el-form-item>
        <el-form-item label="低库存水位线(安全库存%)">
          <el-slider v-model="params.lowStockRatio" :min="10" :max="60" :step="5" show-input />
        </el-form-item>
        <el-form-item label="临期预警窗口(天)">
          <el-slider v-model="params.nearExpiryDays" :min="1" :max="14" show-input />
        </el-form-item>
      </el-form>
    </section>

    <section class="panel block">
      <h3 class="block-title">数据与自动化</h3>
      <el-form label-width="190px" class="param-form">
        <el-form-item label="演示数据刷新频率(秒)">
          <el-input-number v-model="params.refreshSeconds" :min="3" :max="60" />
        </el-form-item>
        <el-form-item label="指标对比口径">
          <el-radio-group v-model="params.kpiCompare">
            <el-radio-button value="环比昨日">环比昨日</el-radio-button>
            <el-radio-button value="对比上周同期">对比上周同期</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="异常事件自动通知">
          <el-switch v-model="params.autoNotice" active-text="开启后异常产生时推送站内消息" />
        </el-form-item>
        <el-form-item label="自动生成处置建议">
          <el-switch v-model="params.autoAdvice" active-text="开启后异常事件附带规则建议" />
        </el-form-item>
      </el-form>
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

.block { padding: 18px 24px; }
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 16px; }

.param-form { max-width: 640px; }
</style>
