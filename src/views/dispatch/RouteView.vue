<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import type { TransportRoute } from '@/types/coldchain'

const biz = useBizStore()

const filters = reactive({ keyword: '', status: '' })
const filtered = computed(() =>
  biz.routes.filter((r) => {
    if (filters.keyword && !r.from.includes(filters.keyword) && !r.to.includes(filters.keyword) && !r.id.toLowerCase().includes(filters.keyword.toLowerCase())) return false
    if (filters.status && r.status !== filters.status) return false
    return true
  })
)

const statusTag: Record<string, string> = { '畅通': 'success', '缓行': 'warning', '施工': 'danger' }

/* 详情 + 方案比较 */
const detailVisible = ref(false)
const detail = ref<TransportRoute | null>(null)
const openDetail = (r: TransportRoute) => { detail.value = r; detailVisible.value = true }

const alternatives = computed(() => {
  if (!detail.value) return []
  const km = detail.value.distanceKm
  return [
    { name: '方案一 · 现行线路', km, hours: detail.value.hours, cost: Math.round(km * 3.2), risk: detail.value.status === '施工' ? '高' : '低', current: true },
    { name: '方案二 · 高速直达', km: Math.round(km * 1.06), hours: Number((detail.value.hours * 0.88).toFixed(1)), cost: Math.round(km * 3.2 * 1.06 + 120), risk: '低', current: false },
    { name: '方案三 · 国道省钱', km: Math.round(km * 0.94), hours: Number((detail.value.hours * 1.32).toFixed(1)), cost: Math.round(km * 3.2 * 0.9), risk: '中', current: false }
  ]
})

const applyAlt = (name: string) => {
  if (!detail.value) return
  ElMessage.success(`已模拟将 ${detail.value.id} 调整为「${name}」（演示操作，刷新演示数据可还原）`)
  detailVisible.value = false
}

/* 关联任务 */
const routeTasks = computed(() => biz.tasks.filter((t) => detail.value && (t.from === detail.value.from || t.to === detail.value.to)))
</script>

<template>
  <div class="page">
    <PageHero title="运输线路" desc="西南冷链干线线路、里程时效与方案比较（模拟数据）" />

    <section class="panel block">
      <div class="filters">
        <el-input v-model="filters.keyword" placeholder="线路 / 起终点" clearable class="f f--kw" :prefix-icon="'Search'" />
        <el-select v-model="filters.status" placeholder="线路状态" clearable class="f">
          <el-option v-for="s in ['畅通','缓行','施工']" :key="s" :label="s" :value="s" />
        </el-select>
      </div>

      <div class="route-cards">
        <button v-for="r in filtered" :key="r.id" class="route-card panel" @click="openDetail(r)">
          <div class="route-card__head">
            <strong>{{ r.id }}</strong>
            <el-tag size="small" :type="statusTag[r.status]">{{ r.status }}</el-tag>
          </div>
          <div class="route-card__path">
            <div class="route-node">
              <i>起点</i><b>{{ r.from }}</b>
            </div>
            <div class="route-card__line">
              <span v-for="(v, i) in r.via" :key="i" class="via">{{ v }}</span>
            </div>
            <div class="route-node route-node--end">
              <i>终点</i><b>{{ r.to }}</b>
            </div>
          </div>
          <div class="route-card__meta">
            <span>{{ r.distanceKm }} km</span>
            <span>{{ r.hours }} 小时</span>
            <span>{{ r.coldChain ? '冷链专线' : '常温线路' }}</span>
          </div>
        </button>
      </div>
      <el-empty v-if="!filtered.length" description="未匹配到线路" />
    </section>

    <el-drawer v-model="detailVisible" :title="`线路详情 · ${detail?.id}`" size="520px">
      <template v-if="detail">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="起点">{{ detail.from }}</el-descriptions-item>
          <el-descriptions-item label="途经节点">{{ detail.via.join(' → ') }}</el-descriptions-item>
          <el-descriptions-item label="目的地">{{ detail.to }}</el-descriptions-item>
          <el-descriptions-item label="预计里程">{{ detail.distanceKm }} km</el-descriptions-item>
          <el-descriptions-item label="运输时间">约 {{ detail.hours }} 小时</el-descriptions-item>
          <el-descriptions-item label="线路状态">{{ detail.status }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="drawer-title">运输方案比较（演示估算）</h4>
        <el-table :data="alternatives" size="small">
          <el-table-column prop="name" label="方案" width="130" />
          <el-table-column prop="km" label="里程(km)" width="85" />
          <el-table-column prop="hours" label="耗时(h)" width="80" />
          <el-table-column prop="cost" label="估算成本(元)" width="110" />
          <el-table-column prop="risk" label="风险" width="60" />
          <el-table-column label="操作" width="70">
            <template #default="{ row }">
              <el-button v-if="!row.current" link type="primary" size="small" @click="applyAlt(row.name)">采用</el-button>
              <el-tag v-else size="small" effect="plain">现行</el-tag>
            </template>
          </el-table-column>
        </el-table>

        <h4 class="drawer-title">关联配送任务</h4>
        <el-table :data="routeTasks" size="small">
          <el-table-column prop="id" label="任务号" width="100" />
          <el-table-column prop="to" label="目的地" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="80" />
        </el-table>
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

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.f { width: 160px; }
.f--kw { width: 220px; }

.route-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.route-card {
  text-align: left;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 16px 18px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.26s ease;
}

.route-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
  border-color: rgba(85, 165, 179, 0.5);
}

.route-card__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.route-card__head strong {
  color: var(--text-title);
  font-size: 14px;
}

.route-card__path {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.route-node i {
  display: block;
  font-style: normal;
  font-size: 10.5px;
  color: var(--text-muted);
  margin-bottom: 3px;
}

.route-node b {
  font-size: 12.5px;
  color: var(--text-primary);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.route-node--end { text-align: right; }

.route-card__line {
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-items: center;
  position: relative;
}

.route-card__line::before {
  content: '';
  position: absolute;
  left: -12px;
  right: -12px;
  top: 50%;
  border-top: 2px dashed var(--brand-primary-light);
}

.via {
  position: relative;
  z-index: 1;
  font-size: 10.5px;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--bg-soft);
  color: var(--text-secondary);
}

.route-card__meta {
  display: flex;
  gap: 14px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.drawer-title {
  margin: 18px 0 12px;
  font-size: 14px;
  color: var(--text-title);
}
</style>
