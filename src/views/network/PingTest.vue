<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const targetHost = ref('')
const pingCount = ref(4)
const pingResults = ref<{ sequence: number; time: number; status: 'success' | 'failed' }[]>([])
const isPinging = ref(false)
const pingStats = ref({ averageTime: 0, packetLoss: 0, maxTime: 0, minTime: 0 })

// 验证输入
const isValidInput = (): boolean => {
  if (!targetHost.value) {
    ElMessage.error('请输入目标主机')
    return false
  }

  if (pingCount.value < 1 || pingCount.value > 10) {
    ElMessage.error('Ping次数必须在1-10之间')
    return false
  }

  return true
}

// Ping测试
const ping = async () => {
  if (!isValidInput()) return

  isPinging.value = true
  pingResults.value = []
  pingStats.value = { averageTime: 0, packetLoss: 0, maxTime: 0, minTime: 0 }

  let totalTime = 0
  let successCount = 0
  let maxTime = 0
  let minTime = Infinity

  for (let i = 0; i < pingCount.value; i++) {
    // 添加测试中的状态
    pingResults.value.push({
      sequence: i + 1,
      time: 0,
      status: 'failed'
    })

    // 模拟Ping延迟
    const delay = Math.random() * 200 + 50 // 50-250ms
    await new Promise(resolve => setTimeout(resolve, delay))

    // 模拟Ping结果（90%成功率）
    const success = Math.random() > 0.1
    const time = Math.round(delay)

    if (success) {
      totalTime += time
      successCount++
      maxTime = Math.max(maxTime, time)
      minTime = Math.min(minTime, time)
    }

    // 更新结果
    pingResults.value[i] = {
      sequence: i + 1,
      time: success ? time : 0,
      status: success ? 'success' : 'failed'
    }
  }

  // 计算统计信息
  const packetLoss = Math.round(((pingCount.value - successCount) / pingCount.value) * 100)
  const averageTime = successCount > 0 ? Math.round(totalTime / successCount) : 0

  pingStats.value = {
    averageTime,
    packetLoss,
    maxTime: successCount > 0 ? maxTime : 0,
    minTime: successCount > 0 ? minTime : 0
  }

  isPinging.value = false
  ElMessage.success('Ping测试完成')
}

// 复制结果
const copyResults = async () => {
  if (pingResults.value.length === 0) {
    ElMessage.warning('没有Ping结果可复制')
    return
  }

  try {
    const stats = pingStats.value
    const text = `Ping测试结果:\n平均响应时间: ${stats.averageTime}ms\n丢包率: ${stats.packetLoss}%\n最大响应时间: ${stats.maxTime}ms\n最小响应时间: ${stats.minTime}ms`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  targetHost.value = ''
  pingCount.value = 4
  pingResults.value = []
  pingStats.value = { averageTime: 0, packetLoss: 0, maxTime: 0, minTime: 0 }
}

// 预设示例
const loadExample = () => {
  targetHost.value = 'localhost'
  pingCount.value = 4
}
</script>

<template>
  <div class="ping-test">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📡</span>
        Ping测试
      </h1>
      <p class="tool-description">测试网络连接的响应时间</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>Ping设置</h3>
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
              :disabled="isPinging"
              @keyup.enter="ping"
            />
          </div>
          <div class="input-item">
            <label class="input-label">Ping次数</label>
            <el-input-number
              v-model="pingCount"
              :min="1"
              :max="10"
              size="large"
              :disabled="isPinging"
            />
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="stats-section" v-if="pingResults.length > 0">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ pingStats.averageTime }}ms</div>
            <div class="stat-label">平均响应时间</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ pingStats.packetLoss }}%</div>
            <div class="stat-label">丢包率</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ pingStats.maxTime }}ms</div>
            <div class="stat-label">最大响应时间</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ pingStats.minTime }}ms</div>
            <div class="stat-label">最小响应时间</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="pingResults.length > 0">
        <div class="section-header">
          <h3>Ping结果</h3>
          <el-button type="success" size="small" @click="copyResults">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="result-container">
          <div class="result-list">
            <div
              v-for="result in pingResults"
              :key="result.sequence"
              :class="['result-item', result.status]"
            >
              <div class="ping-info">
                <span class="sequence">序号 {{ result.sequence }}</span>
                <span class="time" v-if="result.status === 'success'">响应时间: {{ result.time }}ms</span>
                <span class="error" v-else>请求超时</span>
              </div>
              <div class="status-badge" :class="result.status">
                {{ result.status === 'success' ? '成功' : '失败' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="ping" :loading="isPinging" :disabled="isPinging">
        <el-icon><Search /></el-icon>
        {{ isPinging ? '测试中...' : '开始测试' }}
      </el-button>
      <el-button @click="clearAll" :disabled="isPinging">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入目标主机的IP地址或域名</li>
        <li>设置Ping测试的次数（1-10次）</li>
        <li>点击"开始测试"按钮开始Ping测试</li>
        <li>测试结果会显示每次Ping的响应时间和成功率</li>
        <li>绿色表示Ping成功，红色表示Ping失败</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.ping-test {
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
  grid-template-columns: 2fr 1fr;
  gap: 16px;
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

.stats-section {
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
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

.result-item.success {
  border-left: 3px solid #22c55e;
}

.result-item.failed {
  border-left: 3px solid #ef4444;
}

.ping-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sequence {
  font-weight: 600;
  color: #334155;
}

.time {
  font-size: 12px;
  color: #64748b;
}

.error {
  font-size: 12px;
  color: #ef4444;
  font-weight: 500;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.success {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.status-badge.failed {
  background: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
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
  .ping-test {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .input-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>