<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { EnergyTip } from '@/types/coldchain'

const biz = useBizStore()

const filters = reactive({ status: '' })
const filtered = computed(() => biz.energyTips.filter((t) => !filters.status || t.status === filters.status))

const detailVisible = ref(false)
const detail = ref<EnergyTip | null>(null)
const openDetail = (row: EnergyTip) => { detail.value = row; detailVisible.value = true }

const onMarkDone = (row: EnergyTip) => {
  biz.markTipDone(row.id)
  ElMessage.success(`建议「${row.title}」已标记为已处理，处理记录已保存`)
  if (detail.value?.id === row.id) detail.value = { ...row, status: '已处理' }
}

/* 关联异常事件 */
const relatedExceptions = computed(() => biz.exceptions.filter((e) => e.type === '能源消耗异常'))
const handledList = computed(() => biz.energyTips.filter((t) => t.status === '已处理'))
</script>

<template>
  <div class="page">
    <PageHero title="节能建议" desc="异常能耗识别、优化措施与模拟改善效果（演示建议，非真实审计结论）">
      <template #actions>
        <el-select v-model="filters.status" placeholder="处理状态" clearable class="f">
          <el-option label="待处理" value="待处理" />
          <el-option label="已处理" value="已处理" />
        </el-select>
      </template>
    </PageHero>

    <section class="tip-grid">
      <div v-for="tip in filtered" :key="tip.id" class="panel tip-card" :class="{ 'is-done': tip.status === '已处理' }">
        <div class="tip-card__head">
          <span class="tip-card__id">{{ tip.id }}</span>
          <el-tag size="small" :type="tip.status === '已处理' ? 'success' : 'warning'">{{ tip.status }}</el-tag>
        </div>
        <h4 class="tip-card__title">{{ tip.title }}</h4>
        <div class="tip-card__meta">
          <span><i>对象</i>{{ tip.target }}</span>
          <span><i>时间</i>{{ tip.time }}</span>
        </div>
        <p class="tip-card__reason"><b>潜在原因：</b>{{ tip.reason }}</p>
        <p class="tip-card__advice"><b>建议措施：</b>{{ tip.advice }}</p>
        <div class="tip-card__foot">
          <span class="tip-card__benefit">{{ tip.benefit }}</span>
          <div class="tip-card__actions">
            <el-button link type="primary" size="small" @click="openDetail(tip)">详情</el-button>
            <el-button v-if="tip.status === '待处理'" link type="success" size="small" @click="onMarkDone(tip)">标记已处理</el-button>
          </div>
        </div>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">处理记录</h3>
      <el-table :data="handledList" size="small">
        <el-table-column prop="id" label="建议编号" width="100" />
        <el-table-column prop="title" label="建议标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="advice" label="执行措施" min-width="220" show-overflow-tooltip />
        <el-table-column prop="benefit" label="模拟改善效果" width="170" />
        <el-table-column label="状态" width="90">
          <template #default>
            <el-tag size="small" type="success">已处理</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!handledList.length" description="暂无已处理建议" :image-size="70" />
    </section>

    <section class="panel block">
      <h3 class="block-title">关联能源异常事件</h3>
      <el-table :data="relatedExceptions" size="small">
        <el-table-column prop="id" label="事件编号" width="100" />
        <el-table-column prop="desc" label="描述" min-width="240" show-overflow-tooltip />
        <el-table-column prop="suggestion" label="处置建议" min-width="220" show-overflow-tooltip />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '已关闭' ? 'success' : 'danger'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!relatedExceptions.length" description="暂无能源异常事件" :image-size="70" />
    </section>

    <el-drawer v-model="detailVisible" :title="`建议详情 · ${detail?.id}`" size="420px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="标题">{{ detail.title }}</el-descriptions-item>
          <el-descriptions-item label="对象">{{ detail.target }}</el-descriptions-item>
          <el-descriptions-item label="潜在原因">{{ detail.reason }}</el-descriptions-item>
          <el-descriptions-item label="建议措施">{{ detail.advice }}</el-descriptions-item>
          <el-descriptions-item label="模拟改善效果">{{ detail.benefit }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ detail.status }}</el-descriptions-item>
        </el-descriptions>
        <div class="drawer-actions">
          <el-button v-if="detail.status === '待处理'" type="success" @click="onMarkDone(detail); detailVisible = false">标记已处理</el-button>
        </div>
      </template>
    </el-drawer>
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

.f { width: 140px; }

.tip-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.tip-card {
  padding: 18px 20px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tip-card.is-done { opacity: 0.72; }

.tip-card__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tip-card__id {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--brand-primary);
}

.tip-card__title {
  font-size: 14.5px;
  color: var(--text-title);
}

.tip-card__meta {
  display: flex;
  gap: 16px;
  font-size: 11.5px;
  color: var(--text-secondary);
}

.tip-card__meta i {
  font-style: normal;
  color: var(--text-muted);
  margin-right: 4px;
}

.tip-card__reason,
.tip-card__advice {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.tip-card__reason b,
.tip-card__advice b {
  color: var(--text-primary);
}

.tip-card__foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}

.tip-card__benefit {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-green);
}

.drawer-actions { margin-top: 14px; }
</style>
