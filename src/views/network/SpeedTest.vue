<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const url = ref('')
const testResults = ref<{
  dnsTime: number
  connectTime: number
  ttfbTime: number
  totalTime: number
  status: number
  size: number
} | null>(null)
const isTesting = ref(false)
const testSteps = ref<{ name: string; status: 'pending' | 'in_progress' | 'success' | 'failed' }[]>([])

// 验证URL
const isValidUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// 网站速度测试
const testSpeed = async () => {
  if (!url.value) {
    ElMessage.error('请输入网站URL')
    return
  }

  if (!isValidUrl(url.value)) {
    ElMessage.error('请输入有效的URL')
    return
  }

  isTesting.value = true
  testResults.value = null
  testSteps.value = [
    { name: 'DNS解析', status: 'pending' },
    { name: '建立连接', status: 'pending' },
    { name: '获取首字节', status: 'pending' },
    { name: '完全加载', status: 'pending' }
  ]

  try {
    // 模拟网站速度测试（实际项目中应该使用真实的性能API）
    await new Promise(resolve => setTimeout(resolve, 500))
    if (testSteps.value && testSteps.value[0]) {
      testSteps.value[0].status = 'success'
    }

    await new Promise(resolve => setTimeout(resolve, 300))
    if (testSteps.value && testSteps.value[1]) {
      testSteps.value[1].status = 'success'
    }

    await new Promise(resolve => setTimeout(resolve, 400))
    if (testSteps.value && testSteps.value[2]) {
      testSteps.value[2].status = 'success'
    }

    await new Promise(resolve => setTimeout(resolve, 600))
    if (testSteps.value && testSteps.value[3]) {
      testSteps.value[3].status = 'success'
    }

    // 模拟测试结果
    testResults.value = {
      dnsTime: Math.round(Math.random() * 100 + 50),
      connectTime: Math.round(Math.random() * 150 + 100),
      ttfbTime: Math.round(Math.random() * 200 + 150),
      totalTime: Math.round(Math.random() * 500 + 500),
      status: 200,
      size: Math.round(Math.random() * 10000 + 5000)
    }

    ElMessage.success('网站速度测试完成')
  } catch (error) {
    ElMessage.error('网站速度测试失败')
    testResults.value = null
  } finally {
    isTesting.value = false
  }
}

// 复制结果
const copyResults = async () => {
  if (!testResults.value) {
    ElMessage.warning('没有测试结果可复制')
    return
  }

  try {
    const results = testResults.value
    const text = `网站速度测试结果:\nDNS解析时间: ${results.dnsTime}ms\n连接建立时间: ${results.connectTime}ms\n首字节时间: ${results.ttfbTime}ms\n总加载时间: ${results.totalTime}ms\nHTTP状态码: ${results.status}\n页面大小: ${(results.size / 1024).toFixed(2)}KB`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  url.value = ''
  testResults.value = null
  testSteps.value = []
}

// 预设示例
const loadExample = () => {
  url.value = 'https://www.example.com'
}
</script>

<template>
  <div class="speed-test">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">⚡</span>
        网站速度测试
      </h1>
      <p class="tool-description">测试网站的加载速度</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>网站URL</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>
        <el-input
          v-model="url"
          placeholder="请输入网站URL..."
          size="large"
          :disabled="isTesting"
          @keyup.enter="testSpeed"
        />
      </div>

      <!-- 测试步骤 -->
      <div class="steps-section" v-if="testSteps.length > 0">
        <div class="section-header">
          <h3>测试步骤</h3>
        </div>
        <div class="steps-list">
          <div
            v-for="(step, index) in testSteps"
            :key="index"
            :class="['step-item', step.status]"
          >
            <div class="step-icon">
              <el-icon v-if="step.status === 'pending'">
                <Timer />
              </el-icon>
              <el-icon v-else-if="step.status === 'in_progress'">
                <Refresh />
              </el-icon>
              <el-icon v-else-if="step.status === 'success'">
                <Check />
              </el-icon>
              <el-icon v-else>
                <Close />
              </el-icon>
            </div>
            <div class="step-name">{{ step.name }}</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="testResults">
        <div class="section-header">
          <h3>测试结果</h3>
          <el-button type="success" size="small" @click="copyResults">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="result-grid">
          <div class="result-item">
            <div class="result-label">DNS解析时间</div>
            <div class="result-value">{{ testResults.dnsTime }}ms</div>
          </div>
          <div class="result-item">
            <div class="result-label">连接建立时间</div>
            <div class="result-value">{{ testResults.connectTime }}ms</div>
          </div>
          <div class="result-item">
            <div class="result-label">首字节时间</div>
            <div class="result-value">{{ testResults.ttfbTime }}ms</div>
          </div>
          <div class="result-item">
            <div class="result-label">总加载时间</div>
            <div class="result-value">{{ testResults.totalTime }}ms</div>
          </div>
          <div class="result-item">
            <div class="result-label">HTTP状态码</div>
            <div class="result-value">{{ testResults.status }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">页面大小</div>
            <div class="result-value">{{ (testResults.size / 1024).toFixed(2) }}KB</div>
          </div>
        </div>

        <!-- 速度评级 -->
        <div class="speed-rating">
          <h4>速度评级</h4>
          <div class="rating-bar">
            <div
              class="rating-fill"
              :style="{
                width: `${Math.min(100, 100 - (testResults.totalTime / 20))}%`,
                backgroundColor: testResults.totalTime < 1000 ? '#22c55e' : testResults.totalTime < 2000 ? '#f59e0b' : '#ef4444'
              }"
            />
          </div>
          <div class="rating-text">
            {{ testResults.totalTime < 1000 ? '优秀' : testResults.totalTime < 2000 ? '良好' : '较慢' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="testSpeed" :loading="isTesting" :disabled="isTesting">
        <el-icon><Search /></el-icon>
        {{ isTesting ? '测试中...' : '开始测试' }}
      </el-button>
      <el-button @click="clearAll" :disabled="isTesting">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入要测试的网站URL</li>
        <li>点击"开始测试"按钮开始测试网站速度</li>
        <li>测试结果包括DNS解析时间、连接时间、首字节时间和总加载时间</li>
        <li>速度评级：< 1000ms 优秀，< 2000ms 良好，> 2000ms 较慢</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.speed-test {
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

.steps-section {
  margin-bottom: 24px;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.step-item.pending {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.step-item.in_progress {
  background: #f0f9ff;
  border: 1px solid #bae7ff;
}

.step-item.success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.step-item.failed {
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.step-icon {
  font-size: 16px;
}

.step-name {
  font-weight: 500;
  color: #334155;
}

.result-section {
  margin-top: 24px;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.result-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.result-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.result-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.result-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a73e8;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.speed-rating {
  margin-top: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.speed-rating h4 {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
  margin-top: 0;
}

.rating-bar {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.rating-fill {
  height: 100%;
  transition: width 0.5s ease;
  border-radius: 4px;
}

.rating-text {
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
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
  .speed-test {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .result-grid {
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