<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import PageHero from '@/components/common/PageHero.vue'

/* 车型参数维护（前端演示） */
const models = ref([
  { key: 'small', name: '小型冷藏车', loadTon: 1.5, volumeM3: 8, tempRange: '0~8℃', costPerKm: 2.2, baseFee: 180, scenes: '城市短驳、门店补货' },
  { key: 'medium', name: '中型冷藏车', loadTon: 4.5, volumeM3: 18, tempRange: '-18~8℃', costPerKm: 3.2, baseFee: 320, scenes: '城际配送、区域共配' },
  { key: 'frozen', name: '中型冷冻车', loadTon: 8, volumeM3: 28, tempRange: '-25~-12℃', costPerKm: 3.6, baseFee: 380, scenes: '冻品干线、深冷运输' },
  { key: 'ev', name: '新能源冷链车', loadTon: 2.8, volumeM3: 12, tempRange: '-18~8℃', costPerKm: 2.8, baseFee: 300, scenes: '城市配送、绿色运营' },
  { key: 'large', name: '大型冷链车', loadTon: 20, volumeM3: 52, tempRange: '-25~12℃', costPerKm: 4.8, baseFee: 620, scenes: '干线运输、多温区共配' }
])

const editKey = ref('')
const editRow = ref<{ costPerKm: number; baseFee: number } | null>(null)

const openEdit = (row: typeof models.value[number]) => {
  editKey.value = row.key
  editRow.value = { costPerKm: row.costPerKm, baseFee: row.baseFee }
}

const submitEdit = () => {
  if (!editRow.value) return
  const target = models.value.find((m) => m.key === editKey.value)
  if (target) {
    target.costPerKm = editRow.value.costPerKm
    target.baseFee = editRow.value.baseFee
  }
  ElMessage.success('车型计费参数已更新（演示保存，用于费用估算页口径）')
  editRow.value = null
}
</script>

<template>
  <div class="page">
    <PageHero title="车型配置" desc="冷链车型参数与计费规则维护（演示配置，作用于费用估算）" />

    <section class="panel block">
      <el-table :data="models" size="small">
        <el-table-column prop="name" label="车型" width="130" />
        <el-table-column prop="loadTon" label="载重(t)" width="85" />
        <el-table-column prop="volumeM3" label="容积(m³)" width="95" />
        <el-table-column prop="tempRange" label="温区范围" width="110" />
        <el-table-column prop="costPerKm" label="里程费(元/km)" width="120" />
        <el-table-column prop="baseFee" label="基价(元)" width="90" />
        <el-table-column prop="scenes" label="适用场景" min-width="180" />
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">调价</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog :model-value="!!editRow" title="调整计费参数（演示）" width="420px" @close="editRow = null">
      <el-form v-if="editRow" label-width="110px">
        <el-form-item label="里程费(元/km)">
          <el-input-number v-model="editRow.costPerKm" :min="1" :max="10" :step="0.1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="基价(元)">
          <el-input-number v-model="editRow.baseFee" :min="50" :max="2000" :step="10" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editRow = null">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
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
</style>
