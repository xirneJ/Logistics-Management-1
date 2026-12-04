<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useBizStore } from '@/stores/biz'
import PageHero from '@/components/common/PageHero.vue'
import { tempZoneLabel } from '@/types/coldchain'

const biz = useBizStore()

const dialogVisible = ref(false)
const editIdx = ref(0)
const form = reactive({ name: '', city: '', address: '', manager: '', phone: '', docks: 0 })

const openEdit = (idx: number) => {
  const w = biz.warehouses[idx]
  editIdx.value = idx
  Object.assign(form, { name: w.name, city: w.city, address: w.address, manager: w.manager, phone: w.phone, docks: w.docks })
  dialogVisible.value = true
}

const submit = () => {
  const w = biz.warehouses[editIdx.value]
  Object.assign(w, { ...form, docks: Number(form.docks) })
  biz.persist()
  ElMessage.success('仓库基础信息已更新（演示保存，刷新页面后保留）')
  dialogVisible.value = false
}
</script>

<template>
  <div class="page">
    <PageHero title="仓库基础信息" desc="仓库档案维护（演示保存到 localStorage）" />

    <section class="panel block">
      <el-table :data="biz.warehouses" size="small">
        <el-table-column prop="id" label="仓库编号" width="100" />
        <el-table-column prop="name" label="仓库名称" width="150" />
        <el-table-column prop="city" label="城市" width="80" />
        <el-table-column prop="address" label="地址" min-width="180" show-overflow-tooltip />
        <el-table-column label="温区能力" min-width="190">
          <template #default="{ row }">
            <el-tag v-for="z in row.tempZones" :key="z" size="small" effect="plain" class="mr4">{{ tempZoneLabel[z] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="capacityPallets" label="库容(托盘)" width="100" />
        <el-table-column prop="docks" label="月台数" width="80" />
        <el-table-column prop="manager" label="负责人" width="90" />
        <el-table-column prop="phone" label="电话" width="120" />
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ $index }">
            <el-button link type="primary" size="small" @click="openEdit($index)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="dialogVisible" title="编辑仓库信息" width="520px">
      <el-form label-width="90px">
        <el-form-item label="仓库名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="城市"><el-input v-model="form.city" /></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="负责人"><el-input v-model="form.manager" /></el-form-item>
        <el-form-item label="联系电话"><el-input v-model="form.phone" placeholder="虚拟号码" /></el-form-item>
        <el-form-item label="月台数量"><el-input-number v-model="form.docks" :min="1" :max="30" style="width: 100%" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">保存</el-button>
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
.mr4 { margin-right: 4px; }
</style>
