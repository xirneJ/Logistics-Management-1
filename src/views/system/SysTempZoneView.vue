<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PageHero from '@/components/common/PageHero.vue'

/* 温区规则维护 */
const zones = reactive([
  { key: 'cold', name: '冷藏', range: '0 ~ 4℃', tolerance: '±0.5℃', alarmAfter: '15 分钟超限告警', goods: '冷鲜肉、乳制品、叶菜、水产冰鲜' },
  { key: 'frozen', name: '冷冻', range: '-18 ~ -12℃', tolerance: '±1℃', alarmAfter: '30 分钟超限告警', goods: '冻虾、冻肉、冷冻面点' },
  { key: 'deep', name: '深冷', range: '-25 ~ -20℃', tolerance: '±1℃', alarmAfter: '10 分钟超限告警', goods: '冰淇淋、高端冻品' },
  { key: 'constant', name: '恒温', range: '10 ~ 15℃', tolerance: '±1℃', alarmAfter: '30 分钟超限告警', goods: '巧克力、红酒、药材' },
  { key: 'normal', name: '常温', range: '5 ~ 30℃', tolerance: '—', alarmAfter: '不告警', goods: '粗粮、包材、常温食品' }
])

const onSave = () => ElMessage.success('温区规则已保存（演示保存，作用于温控监测告警口径）')
</script>

<template>
  <div class="page">
    <PageHero title="温区规则" desc="冷链温区标准、允差与告警阈值维护（演示配置）">
      <template #actions>
        <el-button type="primary" :icon="'Check'" @click="onSave">保存规则</el-button>
      </template>
    </PageHero>

    <section class="panel block">
      <el-table :data="zones" size="small">
        <el-table-column prop="name" label="温区" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.key === 'deep' ? 'danger' : row.key === 'frozen' ? 'primary' : 'success'">{{ row.name }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="标准温度范围" width="130">
          <template #default="{ row }">
            <el-input v-model="row.range" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="允许偏差" width="110">
          <template #default="{ row }">
            <el-input v-model="row.tolerance" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="告警规则" width="150">
          <template #default="{ row }">
            <el-input v-model="row.alarmAfter" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="典型货品" min-width="220">
          <template #default="{ row }">{{ row.goods }}</template>
        </el-table-column>
      </el-table>
      <el-alert title="温区规则为演示配置，实际冷链作业应遵循国家食品安全与仓储温控标准。" type="info" show-icon :closable="false" class="mt12" />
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
.mt12 { margin-top: 12px; }
</style>
