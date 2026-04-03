<template>
  <div class="network-connection">
    <h1 class="title">网络连接监控工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>点击"开始监控"按钮开始监控网络连接状态</li>
        <li>实时查看网络连接状态、延迟和下载/上传速度</li>
        <li>查看网络连接历史记录</li>
        <li>设置网络连接阈值，当网络状态异常时收到提醒</li>
        <li>可以导出监控报告</li>
      </ul>
    </div>

    <div class="action-section">
      <el-button
        type="primary"
        @click="toggleMonitoring"
        :loading="loading"
      >
        {{ isMonitoring ? '停止监控' : '开始监控' }}
      </el-button>
      <el-button @click="exportReport" :disabled="!networkHistory.length">
        导出报告
      </el-button>
    </div>

    <div class="network-status" v-if="isMonitoring || networkData.status">
      <div class="status-overview">
        <h3>网络状态</h3>
        <div class="status-cards">
          <el-card shadow="hover" class="status-card">
            <template #header>
              <div class="card-header">
                <span>连接状态</span>
              </div>
            </template>
            <div class="card-content">
              <div class="status-indicator" :class="networkData.status">
                {{ networkData.status === 'online' ? '在线' : '离线' }}
              </div>
            </div>
          </el-card>
          <el-card shadow="hover" class="status-card">
            <template #header>
              <div class="card-header">
                <span>网络类型</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ networkData.networkType }}</div>
            </div>
          </el-card>
          <el-card shadow="hover" class="status-card">
            <template #header>
              <div class="card-header">
                <span>延迟</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ networkData.latency }} ms</div>
              <div class="status" :class="getLatencyStatus(networkData.latency)">
                {{ getLatencyText(networkData.latency) }}
              </div>
            </div>
          </el-card>
          <el-card shadow="hover" class="status-card">
            <template #header>
              <div class="card-header">
                <span>下载速度</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ formatSpeed(networkData.downloadSpeed) }}</div>
              <div class="status" :class="getSpeedStatus(networkData.downloadSpeed)">
                {{ getSpeedText(networkData.downloadSpeed) }}
              </div>
            </div>
          </el-card>
          <el-card shadow="hover" class="status-card">
            <template #header>
              <div class="card-header">
                <span>上传速度</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ formatSpeed(networkData.uploadSpeed) }}</div>
              <div class="status" :class="getSpeedStatus(networkData.uploadSpeed)">
                {{ getSpeedText(networkData.uploadSpeed) }}
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <div class="network-history">
        <h3>网络连接历史</h3>
        <div class="history-container">
          <el-table
            :data="networkHistory"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="timestamp" label="时间" width="180">
              <template #default="scope">
                {{ formatTime(scope.row.timestamp) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'online' ? 'success' : 'danger'">
                  {{ scope.row.status === 'online' ? '在线' : '离线' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="latency" label="延迟(ms)" width="100">
            </el-table-column>
            <el-table-column prop="downloadSpeed" label="下载速度" width="120">
              <template #default="scope">
                {{ formatSpeed(scope.row.downloadSpeed) }}
              </template>
            </el-table-column>
            <el-table-column prop="uploadSpeed" label="上传速度" width="120">
              <template #default="scope">
                {{ formatSpeed(scope.row.uploadSpeed) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <div v-if="!isMonitoring && !networkData.status" class="empty-state">
      <el-empty description="点击上方按钮开始监控网络连接"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

// 网络数据类型定义
interface NetworkData {
  status: 'online' | 'offline'
  networkType: string
  latency: number
  downloadSpeed: number
  uploadSpeed: number
  timestamp: number
}

// 状态管理
const loading = ref(false)
const isMonitoring = ref(false)
const networkData = ref<NetworkData>({
  status: 'offline',
  networkType: '未知',
  latency: 0,
  downloadSpeed: 0,
  uploadSpeed: 0,
  timestamp: Date.now()
})
const networkHistory = ref<NetworkData[]>([])
let monitoringInterval: number | null = null

// 格式化时间
const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString()
}

// 格式化速度
const formatSpeed = (bytesPerSecond: number): string => {
  if (bytesPerSecond === 0) return '0 B/s'
  const k = 1024
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s']
  const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k))
  return parseFloat((bytesPerSecond / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 获取延迟状态
const getLatencyStatus = (latency: number): string => {
  if (latency < 50) return 'excellent'
  if (latency < 100) return 'good'
  if (latency < 200) return 'fair'
  return 'poor'
}

// 获取延迟文本
const getLatencyText = (latency: number): string => {
  if (latency < 50) return '优秀'
  if (latency < 100) return '良好'
  if (latency < 200) return '一般'
  return '较差'
}

// 获取速度状态
const getSpeedStatus = (speed: number): string => {
  const mbps = speed * 8 / (1024 * 1024)
  if (mbps > 10) return 'excellent'
  if (mbps > 5) return 'good'
  if (mbps > 1) return 'fair'
  return 'poor'
}

// 获取速度文本
const getSpeedText = (speed: number): string => {
  const mbps = speed * 8 / (1024 * 1024)
  if (mbps > 10) return '优秀'
  if (mbps > 5) return '良好'
  if (mbps > 1) return '一般'
  return '较差'
}

// 切换监控状态
const toggleMonitoring = () => {
  if (isMonitoring.value) {
    stopMonitoring()
  } else {
    startMonitoring()
  }
}

// 开始监控
const startMonitoring = () => {
  loading.value = true

  // 模拟开始监控
  setTimeout(() => {
    isMonitoring.value = true
    loading.value = false
    ElMessage.success('网络监控已开始')

    // 开始定期更新网络数据
    updateNetworkData()
    monitoringInterval = window.setInterval(updateNetworkData, 5000)
  }, 1000)
}

// 停止监控
const stopMonitoring = () => {
  if (monitoringInterval) {
    clearInterval(monitoringInterval)
    monitoringInterval = null
  }
  isMonitoring.value = false
  ElMessage.success('网络监控已停止')
}

// 更新网络数据
const updateNetworkData = () => {
  // 模拟网络数据
  const networkTypes = ['Wi-Fi', '以太网', '移动数据']
  const newData: NetworkData = {
    status: Math.random() > 0.1 ? 'online' : 'offline',
    networkType: networkTypes[Math.floor(Math.random() * networkTypes.length)] || '未知',
    latency: Math.random() * 200,
    downloadSpeed: Math.random() * 10 * 1024 * 1024, // 0-10 MB/s
    uploadSpeed: Math.random() * 5 * 1024 * 1024, // 0-5 MB/s
    timestamp: Date.now()
  }

  networkData.value = newData
  networkHistory.value.unshift(newData)

  // 只保留最近20条记录
  if (networkHistory.value.length > 20) {
    networkHistory.value = networkHistory.value.slice(0, 20)
  }
}

// 导出报告
const exportReport = () => {
  const report = {
    currentStatus: networkData.value,
    history: networkHistory.value,
    timestamp: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `network-monitoring-report-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报告已导出')
}

// 组件卸载时停止监控
onUnmounted(() => {
  if (monitoringInterval) {
    clearInterval(monitoringInterval)
  }
})
</script>

<style scoped>
.network-connection {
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
}

.network-status {
  margin-bottom: 30px;
}

.status-overview {
  margin-bottom: 40px;
}

.status-overview h3 {
  color: #333;
  margin-bottom: 20px;
}

.status-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.status-card {
  min-width: 200px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-content {
  padding: 20px 0;
  text-align: center;
}

.card-content .value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.card-content .status {
  font-size: 14px;
  padding: 2px 8px;
  border-radius: 10px;
}

.status-indicator {
  font-size: 24px;
  font-weight: bold;
  padding: 10px;
  border-radius: 8px;
}

.status-indicator.online {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f5dc;
}

.status-indicator.offline {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fde2e2;
}

.status.excellent {
  background-color: #f0f9eb;
  color: #67c23a;
}

.status.good {
  background-color: #ecf5ff;
  color: #409eff;
}

.status.fair {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status.poor {
  background-color: #fef0f0;
  color: #f56c6c;
}

.network-history {
  margin-bottom: 40px;
}

.network-history h3 {
  color: #333;
  margin-bottom: 20px;
}

.history-container {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }

  .status-cards {
    grid-template-columns: 1fr;
  }
}
</style>