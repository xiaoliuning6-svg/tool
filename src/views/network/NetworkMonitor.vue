<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

// 添加网络连接类型声明
declare interface NetworkInformation {
  effectiveType: string
  rtt: number
  downlink: number
  saveData: boolean
  onchange?: EventListener
  type?: string
  addEventListener?: (type: string, listener: EventListener) => void
  removeEventListener?: (type: string, listener: EventListener) => void
}

declare interface Navigator {
  connection?: NetworkInformation
  mozConnection?: NetworkInformation
  webkitConnection?: NetworkInformation
}

const isMonitoring = ref(false)
const networkStatus = ref({
  online: navigator.onLine,
  rtt: 0,
  downlink: 0,
  effectiveType: '',
  type: ''
})
const connection = ref<NetworkInformation | null>(null)
const monitoringInterval: number | null = null

// 开始监控
const startMonitoring = () => {
  isMonitoring.value = true

  // 获取网络连接信息
  if ('connection' in navigator) {
    connection.value = navigator.connection as NetworkInformation
    updateNetworkStatus()

    // 监听网络变化
    connection.value?.addEventListener?.('change', updateNetworkStatus)
  }

  // 定期测试网络延迟
  monitorNetworkDelay()

  ElMessage.success('网络监控已启动')
}

// 停止监控
const stopMonitoring = () => {
  isMonitoring.value = false

  if (connection.value) {
    connection.value.removeEventListener?.('change', updateNetworkStatus)
  }

  ElMessage.success('网络监控已停止')
}

// 更新网络状态
const updateNetworkStatus = () => {
  networkStatus.value.online = navigator.onLine

  if (connection.value) {
    networkStatus.value.rtt = connection.value.rtt
    networkStatus.value.downlink = connection.value.downlink
    networkStatus.value.effectiveType = connection.value.effectiveType
    networkStatus.value.type = connection.value.type || 'unknown'
  }
}

// 测试网络延迟
const monitorNetworkDelay = async () => {
  if (!isMonitoring.value) return

  try {
    const startTime = Date.now()
    await fetch('https://www.google.com/generate_204')
    const endTime = Date.now()
    networkStatus.value.rtt = endTime - startTime
  } catch (error) {
    console.error('网络延迟测试失败:', error)
  }

  // 每秒测试一次
  setTimeout(monitorNetworkDelay, 1000)
}

// 获取网络类型描述
const getNetworkTypeDescription = (type: string): string => {
  const typeMap: Record<string, string> = {
    'bluetooth': '蓝牙',
    'cellular': '移动网络',
    'ethernet': '以太网',
    'none': '无网络',
    'wifi': 'WiFi',
    'wimax': 'WiMAX',
    'other': '其他',
    'unknown': '未知'
  }
  return typeMap[type] || type
}

// 复制结果
const copyResults = async () => {
  try {
    const status = networkStatus.value
    const text = `网络状态:\n在线状态: ${status.online ? '在线' : '离线'}\n网络延迟: ${status.rtt}ms\n下载速度: ${status.downlink}Mbps\n网络类型: ${getNetworkTypeDescription(status.type)}\n连接质量: ${status.effectiveType}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 组件挂载时初始化
onMounted(() => {
  updateNetworkStatus()
})

// 组件卸载时清理
onUnmounted(() => {
  if (connection.value) {
    connection.value.removeEventListener?.('change', updateNetworkStatus)
  }
})
</script>

<template>
  <div class="network-monitor">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📊</span>
        网络监控
      </h1>
      <p class="tool-description">监控网络状态和连接质量</p>
    </div>

    <div class="tool-content">
      <!-- 监控控制 -->
      <div class="control-section">
        <div class="section-header">
          <h3>监控控制</h3>
        </div>
        <div class="control-buttons">
          <el-button
            type="primary"
            @click="startMonitoring"
            :disabled="isMonitoring"
          >
            <el-icon><Play /></el-icon>
            开始监控
          </el-button>
          <el-button
            type="danger"
            @click="stopMonitoring"
            :disabled="!isMonitoring"
          >
            <el-icon><Stop /></el-icon>
            停止监控
          </el-button>
        </div>
      </div>

      <!-- 网络状态 -->
      <div class="status-section">
        <div class="section-header">
          <h3>网络状态</h3>
          <el-button type="success" size="small" @click="copyResults">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="status-grid">
          <div class="status-item">
            <div class="status-label">在线状态</div>
            <div class="status-value" :class="{ 'status-online': networkStatus.online, 'status-offline': !networkStatus.online }">
              {{ networkStatus.online ? '在线' : '离线' }}
            </div>
          </div>
          <div class="status-item">
            <div class="status-label">网络延迟</div>
            <div class="status-value">{{ networkStatus.rtt }}ms</div>
          </div>
          <div class="status-item">
            <div class="status-label">下载速度</div>
            <div class="status-value">{{ networkStatus.downlink }}Mbps</div>
          </div>
          <div class="status-item">
            <div class="status-label">网络类型</div>
            <div class="status-value">{{ getNetworkTypeDescription(networkStatus.type) }}</div>
          </div>
          <div class="status-item">
            <div class="status-label">连接质量</div>
            <div class="status-value">{{ networkStatus.effectiveType }}</div>
          </div>
        </div>

        <!-- 网络状态指示 -->
        <div class="status-indicator">
          <div class="indicator-title">网络状态</div>
          <div class="indicator-bar">
            <div
              class="indicator-fill"
              :style="{
                width: `${Math.min(100, 100 - (networkStatus.rtt / 5))}%`,
                backgroundColor: networkStatus.rtt < 100 ? '#22c55e' : networkStatus.rtt < 300 ? '#f59e0b' : '#ef4444'
              }"
            />
          </div>
          <div class="indicator-text">
            {{ networkStatus.rtt < 100 ? '优秀' : networkStatus.rtt < 300 ? '良好' : '较差' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>点击"开始监控"按钮开始监控网络状态</li>
        <li>监控结果包括在线状态、网络延迟、下载速度、网络类型和连接质量</li>
        <li>网络延迟测试会每秒执行一次</li>
        <li>网络状态指示条会根据延迟时间显示不同的颜色</li>
        <li>点击"停止监控"按钮停止监控</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.network-monitor {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.tool-header {
  text-align: center;
  margin-bottom: 30px;
}

.tool-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a73e8;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.tool-icon {
  font-size: 32px;
}

.tool-description {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.tool-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 24px;
  margin-bottom: 20px;
}

.control-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  margin: 0;
}

.control-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.control-buttons .el-button {
  min-width: 120px;
  border-radius: 8px;
}

.status-section {
  margin-top: 24px;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.status-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.status-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.status-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a73e8;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.status-value.status-online {
  color: #22c55e;
}

.status-value.status-offline {
  color: #ef4444;
}

.status-indicator {
  margin-top: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.indicator-title {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
}

.indicator-bar {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.indicator-fill {
  height: 100%;
  transition: width 0.5s ease, background-color 0.5s ease;
  border-radius: 4px;
}

.indicator-text {
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.info-section {
  background: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #bae7ff;
  padding: 16px;
  margin-top: 20px;
}

.info-section h3 {
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 12px;
  margin-top: 0;
}

.info-list {
  margin: 0;
  padding-left: 20px;
}

.info-list li {
  font-size: 13px;
  color: #334155;
  margin-bottom: 4px;
  line-height: 1.4;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .network-monitor {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .status-grid {
    grid-template-columns: 1fr;
  }

  .control-buttons {
    flex-direction: column;
  }

  .control-buttons .el-button {
    width: 100%;
  }
}
</style>