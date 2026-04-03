<template>
  <div class="process-manager">
    <h1 class="title">进程管理器工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>点击"刷新进程"按钮获取当前系统进程列表</li>
        <li>查看进程的详细信息，包括进程ID、名称、CPU和内存使用情况</li>
        <li>可以按CPU或内存使用率排序进程</li>
        <li>可以结束不需要的进程</li>
        <li>可以搜索特定进程</li>
      </ul>
    </div>

    <div class="action-section">
      <el-button type="primary" @click="refreshProcesses" :loading="loading">
        {{ loading ? '刷新中...' : '刷新进程' }}
      </el-button>
      <el-input
        v-model="searchQuery"
        placeholder="搜索进程名称"
        class="search-input"
        prefix-icon="el-icon-search"
      ></el-input>
    </div>

    <div v-if="processes.length > 0" class="process-section">
      <el-table
        :data="filteredProcesses"
        style="width: 100%"
        border
        stripe
      >
        <el-table-column prop="pid" label="进程ID" width="100">
        </el-table-column>
        <el-table-column prop="name" label="进程名称">
        </el-table-column>
        <el-table-column prop="cpu" label="CPU使用率" width="120" sortable>
          <template #default="scope">
            <el-progress
              :percentage="scope.row.cpu"
              :color="getCpuColor(scope.row.cpu)"
              :stroke-width="8"
            ></el-progress>
            <span class="percentage-text">{{ scope.row.cpu.toFixed(2) }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="memory" label="内存使用" width="150" sortable>
          <template #default="scope">
            <el-progress
              :percentage="scope.row.memoryPercentage"
              :color="getMemoryColor(scope.row.memoryPercentage)"
              :stroke-width="8"
            ></el-progress>
            <span class="percentage-text">{{ scope.row.memory.toFixed(2) }} MB</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'running' ? 'success' : 'info'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="user" label="用户" width="120">
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              type="danger"
              size="small"
              @click="killProcess(scope.row.pid)"
              :disabled="scope.row.system"
            >
              结束进程
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="process-summary">
        <div class="summary-item">
          <span class="summary-label">总进程数：</span>
          <span class="summary-value">{{ processes.length }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">CPU使用率：</span>
          <span class="summary-value">{{ totalCpu }}%</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">内存使用：</span>
          <span class="summary-value">{{ totalMemory }} MB</span>
        </div>
      </div>
    </div>

    <div v-if="processes.length === 0 && !loading" class="empty-state">
      <el-empty description="点击上方按钮刷新进程列表"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

// 进程类型定义
interface Process {
  pid: number
  name: string
  cpu: number
  memory: number
  memoryPercentage: number
  status: string
  user: string
  system: boolean
}

// 状态管理
const processes = ref<Process[]>([])
const loading = ref(false)
const searchQuery = ref('')

// 计算属性
const filteredProcesses = computed(() => {
  if (!searchQuery.value) return processes.value
  return processes.value.filter(process =>
    process.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const totalCpu = computed(() => {
  if (processes.value.length === 0) return 0
  const total = processes.value.reduce((sum, process) => sum + process.cpu, 0)
  return Math.min(100, Math.round(total))
})

const totalMemory = computed(() => {
  if (processes.value.length === 0) return 0
  return processes.value.reduce((sum, process) => sum + process.memory, 0)
})

// 获取CPU颜色
const getCpuColor = (cpu: number): string => {
  if (cpu > 80) return '#f56c6c'
  if (cpu > 50) return '#e6a23c'
  return '#67c23a'
}

// 获取内存颜色
const getMemoryColor = (memory: number): string => {
  if (memory > 80) return '#f56c6c'
  if (memory > 50) return '#e6a23c'
  return '#67c23a'
}

// 刷新进程
const refreshProcesses = () => {
  loading.value = true

  // 模拟获取进程列表
  setTimeout(() => {
    processes.value = generateMockProcesses()
    loading.value = false
    ElMessage.success('进程列表已刷新')
  }, 1000)
}

// 生成模拟进程数据
const generateMockProcesses = (): Process[] => {
  const processNames = [
    'chrome.exe', 'explorer.exe', 'svchost.exe', 'taskhostw.exe',
    'winlogon.exe', 'services.exe', 'lsass.exe', 'csrss.exe',
    'python.exe', 'node.exe', 'java.exe', 'notepad.exe'
  ]

  return processNames.map((name, index) => ({
    pid: 1000 + index,
    name,
    cpu: parseFloat((Math.random() * 30).toFixed(2)),
    memory: parseFloat((Math.random() * 200 + 50).toFixed(2)),
    memoryPercentage: parseFloat((Math.random() * 20).toFixed(2)),
    status: 'running',
    user: index % 2 === 0 ? 'Administrator' : 'User',
    system: ['svchost.exe', 'services.exe', 'lsass.exe', 'csrss.exe'].includes(name)
  }))
}

// 结束进程
const killProcess = (pid: number) => {
  const processIndex = processes.value.findIndex(p => p.pid === pid)
  if (processIndex !== -1) {
    processes.value.splice(processIndex, 1)
    ElMessage.success(`进程 ${pid} 已结束`)
  }
}
</script>

<style scoped>
.process-manager {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.instructions {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.instructions h3 {
  color: #409eff;
  margin-bottom: 10px;
}

.instructions ul {
  list-style-type: disc;
  padding-left: 20px;
  color: #606266;
}

.instructions li {
  margin-bottom: 5px;
}

.action-section {
  margin-bottom: 30px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-input {
  width: 300px;
}

.process-section {
  margin-bottom: 30px;
}

.percentage-text {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #606266;
}

.process-summary {
  display: flex;
  gap: 30px;
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.summary-label {
  font-weight: bold;
  color: #333;
}

.summary-value {
  color: #606266;
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input {
    width: 100%;
  }

  .process-summary {
    flex-direction: column;
    gap: 10px;
  }
}
</style>