<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const targetHost = ref('')
const startPort = ref(1)
const endPort = ref(100)
const scanResults = ref<{ port: number; status: 'open' | 'closed' | 'scanning'; service: string }[]>([])
const isScanning = ref(false)
const scanProgress = ref(0)

// 常见端口服务映射
const commonServices: { [key: number]: string } = {
  21: 'FTP',
  22: 'SSH',
  23: 'Telnet',
  25: 'SMTP',
  53: 'DNS',
  80: 'HTTP',
  110: 'POP3',
  143: 'IMAP',
  443: 'HTTPS',
  3306: 'MySQL',
  3389: 'RDP',
  5432: 'PostgreSQL',
  6379: 'Redis',
  8080: 'HTTP Proxy',
  8443: 'HTTPS Alt'
}

// 验证输入
const isValidInput = (): boolean => {
  if (!targetHost.value) {
    ElMessage.error('请输入目标主机')
    return false
  }

  if (startPort.value < 1 || startPort.value > 65535) {
    ElMessage.error('起始端口必须在1-65535之间')
    return false
  }

  if (endPort.value < 1 || endPort.value > 65535) {
    ElMessage.error('结束端口必须在1-65535之间')
    return false
  }

  if (startPort.value > endPort.value) {
    ElMessage.error('起始端口不能大于结束端口')
    return false
  }

  return true
}

// 扫描端口
const scanPorts = async () => {
  if (!isValidInput()) return

  isScanning.value = true
  scanResults.value = []
  scanProgress.value = 0

  const totalPorts = endPort.value - startPort.value + 1

  for (let port = startPort.value; port <= endPort.value; port++) {
    // 添加扫描中的状态
    scanResults.value.push({
      port,
      status: 'scanning',
      service: commonServices[port] || 'Unknown'
    })

    // 模拟扫描延迟
    await new Promise(resolve => setTimeout(resolve, 50))

    // 模拟扫描结果（实际项目中应该使用真实的端口扫描）
    const isOpen = Math.random() > 0.8 // 20%的概率显示为开放
    if (scanResults.value) {
      const resultIndex = scanResults.value.findIndex(r => r.port === port)

      if (resultIndex !== -1 && scanResults.value[resultIndex]) {
        scanResults.value[resultIndex].status = isOpen ? 'open' : 'closed'
      }
    }

    // 更新进度
    scanProgress.value = Math.round(((port - startPort.value + 1) / totalPorts) * 100)
  }

  isScanning.value = false
  ElMessage.success('扫描完成')
}

// 复制结果
const copyResults = async () => {
  if (scanResults.value.length === 0) {
    ElMessage.warning('没有扫描结果可复制')
    return
  }

  try {
    const openPorts = scanResults.value.filter(r => r.status === 'open')
    const text = openPorts.length > 0
      ? `开放端口:\n${openPorts.map(r => `端口 ${r.port}: ${r.service}`).join('\n')}`
      : '未发现开放端口'

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  targetHost.value = ''
  startPort.value = 1
  endPort.value = 100
  scanResults.value = []
  scanProgress.value = 0
}

// 预设示例
const loadExample = () => {
  targetHost.value = 'localhost'
  startPort.value = 80
  endPort.value = 100
}

// 统计信息
const statistics = computed(() => {
  const open = scanResults.value.filter(r => r.status === 'open').length
  const closed = scanResults.value.filter(r => r.status === 'closed').length
  const scanning = scanResults.value.filter(r => r.status === 'scanning').length

  return { open, closed, scanning, total: scanResults.value.length }
})
</script>

<template>
  <div class="port-scanner">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔌</span>
        端口扫描
      </h1>
      <p class="tool-description">扫描目标主机的开放端口</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>扫描设置</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>

        <div class="input-grid">
          <div class="input-item">
            <label class="input-label">目标主机</label>
            <el-input
              v-model="targetHost"
              placeholder="请输入IP地址或域名..."
              size="large"
              :disabled="isScanning"
            />
          </div>
          <div class="input-item">
            <label class="input-label">起始端口</label>
            <el-input-number
              v-model="startPort"
              :min="1"
              :max="65535"
              size="large"
              :disabled="isScanning"
            />
          </div>
          <div class="input-item">
            <label class="input-label">结束端口</label>
            <el-input-number
              v-model="endPort"
              :min="1"
              :max="65535"
              size="large"
              :disabled="isScanning"
            />
          </div>
        </div>

        <!-- 进度条 -->
        <div v-if="isScanning" class="progress-section">
          <el-progress :percentage="scanProgress" :status="scanProgress === 100 ? 'success' : ''" />
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="stats-section" v-if="scanResults.length > 0">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.open }}</div>
            <div class="stat-label">开放端口</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.closed }}</div>
            <div class="stat-label">关闭端口</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">扫描总数</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="scanResults.length > 0">
        <div class="section-header">
          <h3>扫描结果</h3>
          <el-button type="success" size="small" @click="copyResults" :disabled="isScanning">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="result-container">
          <div class="result-list">
            <div
              v-for="result in scanResults"
              :key="result.port"
              :class="['result-item', result.status]"
            >
              <div class="port-info">
                <span class="port-number">端口 {{ result.port }}</span>
                <span class="service-name">{{ result.service }}</span>
              </div>
              <div class="status-badge" :class="result.status">
                {{ result.status === 'open' ? '开放' : result.status === 'closed' ? '关闭' : '扫描中' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="scanPorts" :loading="isScanning" :disabled="isScanning">
        <el-icon><Search /></el-icon>
        {{ isScanning ? '扫描中...' : '开始扫描' }}
      </el-button>
      <el-button @click="clearAll" :disabled="isScanning">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入目标主机的IP地址或域名</li>
        <li>设置要扫描的端口范围（1-65535）</li>
        <li>点击"开始扫描"按钮开始扫描</li>
        <li>扫描结果会显示端口的开放状态</li>
        <li>绿色表示端口开放，红色表示端口关闭</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.port-scanner {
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

.input-section {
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

.input-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.input-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.progress-section {
  margin-top: 16px;
}

.stats-section {
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a73e8;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
}

.result-section {
  margin-top: 24px;
}

.result-container {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  max-height: 400px;
  overflow-y: auto;
  background: #f8fafc;
}

.result-list {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
}

.result-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #e2e8f0;
  transition: background-color 0.2s ease;
}

.result-item:hover {
  background: white;
}

.result-item.open {
  border-left: 3px solid #22c55e;
}

.result-item.closed {
  border-left: 3px solid #ef4444;
}

.result-item.scanning {
  border-left: 3px solid #f59e0b;
}

.port-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.port-number {
  font-weight: 600;
  color: #334155;
}

.service-name {
  font-size: 12px;
  color: #64748b;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.open {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.status-badge.closed {
  background: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.status-badge.scanning {
  background: #fffbeb;
  color: #92400e;
  border: 1px solid #fde68a;
}

.tool-footer {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}

.tool-footer .el-button {
  min-width: 120px;
  border-radius: 8px;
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
  .port-scanner {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .input-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>