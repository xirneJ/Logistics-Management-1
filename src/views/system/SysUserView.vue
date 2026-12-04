<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'
import PageHero from '@/components/common/PageHero.vue'

const appStore = useAppStore()

const users = ref([
  { id: 'U-001', name: '林工', role: '管理员', dept: '成都总部运营中心', phone: '138-****-0011', status: '启用', lastLogin: '今日 08:32' },
  { id: 'U-002', name: '王岚', role: '普通用户', dept: '龙泉食材分拨仓', phone: '139-****-0022', status: '启用', lastLogin: '今日 09:10' },
  { id: 'U-003', name: '高蕾', role: '普通用户', dept: '温控值班组', phone: '137-****-0033', status: '启用', lastLogin: '今日 07:55' },
  { id: 'U-004', name: '宋健', role: '普通用户', dept: '调度中心', phone: '136-****-0044', status: '启用', lastLogin: '昨日 18:40' },
  { id: 'U-005', name: '彭冲', role: '普通用户', dept: '车管组', phone: '135-****-0055', status: '停用', lastLogin: '10-08 14:22' }
])

const rolePerms = [
  { role: '管理员', menus: '全部 9 大模块 / 52 个页面', ops: '基础数据维护、演示数据重置、角色切换' },
  { role: '普通用户', menus: '除系统管理外的 8 大模块', ops: '业务查询、订单创建、任务分配、异常处置' }
]

const onToggleRole = (r: 'admin' | 'user') => {
  appStore.setRole(r)
  ElMessage.success(`已切换为${r === 'admin' ? '管理员' : '普通用户'}演示角色`)
}
</script>

<template>
  <div class="page">
    <PageHero title="用户与角色" desc="演示用户与角色权限展示（前端菜单级演示，非真实安全权限控制）">
      <template #actions>
        <el-button :type="appStore.role === 'admin' ? 'primary' : 'default'" @click="onToggleRole('admin')">切换管理员角色</el-button>
        <el-button :type="appStore.role === 'user' ? 'primary' : 'default'" @click="onToggleRole('user')">切换普通用户角色</el-button>
      </template>
    </PageHero>

    <el-alert
      title="权限说明"
      description="本系统未接入真实认证后端，角色切换仅影响菜单展示与页面入口，不构成真实的权限控制与数据隔离。"
      type="info"
      show-icon
      :closable="false"
      class="notice"
    />

    <section class="panel block">
      <h3 class="block-title">角色权限矩阵（演示）</h3>
      <el-table :data="rolePerms" size="small">
        <el-table-column prop="role" label="角色" width="110" />
        <el-table-column prop="menus" label="可见菜单" min-width="220" />
        <el-table-column prop="ops" label="可执行操作" min-width="240" />
      </el-table>
    </section>

    <section class="panel block">
      <h3 class="block-title">用户列表（虚拟信息）</h3>
      <el-table :data="users" size="small">
        <el-table-column prop="id" label="工号" width="80" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="role" label="角色" width="110" />
        <el-table-column prop="dept" label="所属部门" width="160" />
        <el-table-column prop="phone" label="联系电话" width="140" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '启用' ? 'success' : 'info'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLogin" label="最近登录" />
      </el-table>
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
.block-title { font-size: 15px; font-weight: 700; color: var(--text-title); margin-bottom: 12px; }
.notice { border-radius: var(--radius-sm); }
</style>
