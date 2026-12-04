<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'

const biz = useBizStore()

/* 满意度统计 */
const avgScore = computed(() => {
  const list = biz.ratings
  return list.length ? Number((list.reduce((a, r) => a + r.score, 0) / list.length).toFixed(2)) : 0
})
const scoreDist = computed(() =>
  [5, 4, 3, 2, 1].map((s) => ({
    score: s,
    count: biz.ratings.filter((r) => r.score === s).length
  }))
)
const maxCount = computed(() => Math.max(...scoreDist.value.map((d) => d.count), 1))

/* 提交评价 */
const dialogVisible = ref(false)
const form = reactive({ orderId: '', score: 5, tags: [] as string[], content: '' })
const candidateOrders = computed(() => biz.orders.filter((o) => o.status === '已签收'))

const tagOptions = ['温控稳定', '配送准时', '包装完好', '服务专业', '态度好', '时效达标', '迟到', '温度异常']

const openCreate = () => {
  Object.assign(form, { orderId: '', score: 5, tags: [], content: '' })
  dialogVisible.value = true
}

const submit = () => {
  if (!form.orderId) return ElMessage.warning('请选择订单')
  const order = biz.orders.find((o) => o.id === form.orderId)
  if (!order) return
  biz.addRating({ orderId: form.orderId, customerId: order.customerId, score: form.score, tags: [...form.tags], content: form.content || '服务满意' })
  ElMessage.success('评价提交成功（模拟）')
  dialogVisible.value = false
}
</script>

<template>
  <div class="page">
    <PageHero title="服务评价" desc="冷链配送服务评价与满意度统计（模拟数据）">
      <template #actions>
        <el-button type="primary" :icon="'Plus'" @click="openCreate">提交评价</el-button>
      </template>
    </PageHero>

    <section class="satisfaction panel block">
      <div class="satisfaction__score">
        <b class="num-font">{{ avgScore }}</b>
        <el-rate :model-value="avgScore" disabled allow-half />
        <span>共 {{ biz.ratings.length }} 条评价</span>
      </div>
      <div class="satisfaction__dist">
        <div v-for="d in scoreDist" :key="d.score" class="dist-row">
          <span class="dist-row__label">{{ d.score }} 星</span>
          <div class="dist-row__bar">
            <div class="dist-row__fill" :style="{ width: (d.count / maxCount) * 100 + '%' }"></div>
          </div>
          <span class="dist-row__count">{{ d.count }}</span>
        </div>
      </div>
    </section>

    <section class="panel block">
      <h3 class="block-title">评价列表</h3>
      <div class="rating-list">
        <div v-for="r in biz.ratings" :key="r.id" class="rating-card">
          <div class="rating-card__head">
            <div class="rating-card__user">
              <span class="avatar">{{ biz.custName(r.customerId).slice(0, 1) }}</span>
              <div>
                <b>{{ biz.custName(r.customerId) }}</b>
                <i>{{ r.orderId }} · {{ r.time }}</i>
              </div>
            </div>
            <el-rate :model-value="r.score" disabled />
          </div>
          <p class="rating-card__content">{{ r.content }}</p>
          <div class="rating-card__tags">
            <el-tag v-for="t in r.tags" :key="t" size="small" :type="['迟到', '温度异常'].includes(t) ? 'danger' : 'success'" effect="plain">{{ t }}</el-tag>
          </div>
        </div>
      </div>
    </section>

    <el-dialog v-model="dialogVisible" title="提交服务评价（模拟）" width="480px">
      <el-form label-width="80px">
        <el-form-item label="订单">
          <el-select v-model="form.orderId" placeholder="选择已签收订单" style="width: 100%">
            <el-option v-for="o in candidateOrders" :key="o.id" :label="`${o.id} · ${o.goodsName}`" :value="o.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="评分">
          <el-rate v-model="form.score" show-text />
        </el-form-item>
        <el-form-item label="服务标签">
          <el-select v-model="form.tags" multiple placeholder="选择标签" style="width: 100%">
            <el-option v-for="t in tagOptions" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input v-model="form.content" type="textarea" :rows="3" placeholder="说说这次冷链配送体验（演示）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">提交评价</el-button>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 14px; }

.satisfaction {
  display: flex;
  align-items: center;
  gap: 40px;
}

.satisfaction__score {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 160px;
}

.satisfaction__score b {
  font-size: 42px;
  color: var(--brand-primary-dark);
  line-height: 1;
}

.satisfaction__score span {
  font-size: 12px;
  color: var(--text-muted);
}

.satisfaction__dist {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dist-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dist-row__label {
  width: 42px;
  font-size: 12px;
  color: var(--text-secondary);
}

.dist-row__bar {
  flex: 1;
  height: 10px;
  border-radius: 99px;
  background: var(--bg-soft);
  overflow: hidden;
}

.dist-row__fill {
  height: 100%;
  border-radius: 99px;
  background: var(--brand-gradient);
  transition: width 0.4s ease;
}

.dist-row__count {
  width: 28px;
  font-size: 12px;
  color: var(--text-muted);
  text-align: right;
}

.rating-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rating-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 14px 18px;
  background: var(--bg-soft-2);
}

.rating-card__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.rating-card__user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rating-card__user .avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 700;
  background: var(--brand-gradient);
}

.rating-card__user b {
  display: block;
  font-size: 13px;
  color: var(--text-title);
}

.rating-card__user i {
  font-style: normal;
  font-size: 11px;
  color: var(--text-muted);
}

.rating-card__content {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 8px;
}

.rating-card__tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
</style>
