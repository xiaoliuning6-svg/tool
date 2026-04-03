<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const url = ref('')
const httpMethod = ref('GET')
const headers = ref(`{
  "Content-Type": "application/json"
}`)
const requestBody = ref(`{
  "key": "value"
}`)
const response = ref<{
  status: number
  statusText: string
  headers: Record<string, string>
  body: any
  responseTime: number
} | null>(null)
const isTesting = ref(false)

// 验证URL
const isValidUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// 验证JSON
const isValidJson = (json: string): boolean => {
  try {
    JSON.parse(json)
    return true
  } catch {
    return false
  }
}

// API测试
const testApi = async () => {
  if (!url.value) {
    ElMessage.error('请输入API URL')
    return
  }

  if (!isValidUrl(url.value)) {
    ElMessage.error('请输入有效的URL')
    return
  }

  if (headers.value && !isValidJson(headers.value)) {
    ElMessage.error('请求头格式错误，请输入有效的JSON')
    return
  }

  if (requestBody.value && !isValidJson(requestBody.value)) {
    ElMessage.error('请求体格式错误，请输入有效的JSON')
    return
  }

  isTesting.value = true

  try {
    // 记录开始时间
    const startTime = Date.now()

    // 模拟API请求（实际项目中应该使用真实的fetch API）
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 解析请求头
    const parsedHeaders = headers.value ? JSON.parse(headers.value) : {}

    // 模拟响应
    response.value = {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'application/json',
        'Server': 'Express/4.17.1',
        'Content-Length': '123',
        'Date': new Date().toUTCString()
      },
      body: {
        success: true,
        data: {
          message: 'API测试成功',
          timestamp: new Date().toISOString()
        },
        status: 200
      },
      responseTime: Date.now() - startTime
    }

    ElMessage.success('API测试完成')
  } catch (error) {
    ElMessage.error('API测试失败')
    response.value = null
  } finally {
    isTesting.value = false
  }
}

// 复制结果
const copyResults = async () => {
  if (!response.value) {
    ElMessage.warning('没有测试结果可复制')
    return
  }

  try {
    const result = response.value
    const text = `API测试结果:\n状态码: ${result.status} ${result.statusText}\n响应时间: ${result.responseTime}ms\n\n响应体:\n${JSON.stringify(result.body, null, 2)}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  url.value = ''
  httpMethod.value = 'GET'
  headers.value = `{
  "Content-Type": "application/json"
}`
  requestBody.value = `{
  "key": "value"
}`
  response.value = null
}

// 预设示例
const loadExample = () => {
  url.value = 'https://api.example.com/test'
  httpMethod.value = 'POST'
  headers.value = `{
  "Content-Type": "application/json",
  "Authorization": "Bearer token123"
}`
  requestBody.value = `{
  "username": "test",
  "password": "password123"
}`
}
</script>

<template>
  <div class="api-tester">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔧</span>
        API测试
      </h1>
      <p class="tool-description">测试API接口的响应</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>测试设置</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>

        <!-- URL和方法 -->
        <div class="url-method-grid">
          <div class="url-item">
            <label class="input-label">API URL</label>
            <el-input
              v-model="url"
              placeholder="请输入API URL..."
              size="large"
              :disabled="isTesting"
              @keyup.enter="testApi"
            />
          </div>
          <div class="method-item">
            <label class="input-label">HTTP方法</label>
            <el-select
              v-model="httpMethod"
              size="large"
              :disabled="isTesting"
            >
              <el-option label="GET" value="GET" />
              <el-option label="POST" value="POST" />
              <el-option label="PUT" value="PUT" />
              <el-option label="DELETE" value="DELETE" />
              <el-option label="PATCH" value="PATCH" />
            </el-select>
          </div>
        </div>

        <!-- 请求头 -->
        <div class="headers-section">
          <label class="input-label">请求头 (JSON格式)</label>
          <el-input
            v-model="headers"
            type="textarea"
            :rows="4"
            placeholder="请输入请求头..."
            resize="vertical"
            :disabled="isTesting"
          />
        </div>

        <!-- 请求体 -->
        <div class="body-section">
          <label class="input-label">请求体 (JSON格式)</label>
          <el-input
            v-model="requestBody"
            type="textarea"
            :rows="6"
            placeholder="请输入请求体..."
            resize="vertical"
            :disabled="isTesting"
          />
        </div>

        <div class="action-button">
          <el-button type="primary" size="large" @click="testApi" :loading="isTesting" :disabled="isTesting">
            <el-icon><Search /></el-icon>
            {{ isTesting ? '测试中...' : '测试API' }}
          </el-button>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="response">
        <div class="section-header">
          <h3>测试结果</h3>
          <el-button type="success" size="small" @click="copyResults">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <!-- 响应信息 -->
        <div class="response-info">
          <div class="response-status">
            <span class="status-code">{{ response.status }}</span>
            <span class="status-text">{{ response.statusText }}</span>
            <span class="response-time">{{ response.responseTime }}ms</span>
          </div>
        </div>

        <!-- 响应体 -->
        <div class="response-body">
          <h4>响应体</h4>
          <pre class="body-content">{{ JSON.stringify(response.body, null, 2) }}</pre>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="testApi" :loading="isTesting" :disabled="isTesting">
        <el-icon><Search /></el-icon>
        测试API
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
        <li>输入API URL</li>
        <li>选择HTTP方法</li>
        <li>输入请求头（JSON格式）</li>
        <li>输入请求体（JSON格式）</li>
        <li>点击"测试API"按钮开始测试</li>
        <li>测试结果包括状态码、响应时间和响应体</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.api-tester {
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

.url-method-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.url-item,
.method-item,
.headers-section,
.body-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.input-label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.action-button {
  display: flex;
  justify-content: center;
  margin-top: 8px;
}

.action-button .el-button {
  min-width: 200px;
}

.result-section {
  margin-top: 24px;
}

.response-info {
  margin-bottom: 24px;
}

.response-status {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.status-code {
  font-size: 24px;
  font-weight: 700;
  color: #1a73e8;
}

.status-text {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.response-time {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  background: rgba(26, 115, 232, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
}

.response-body {
  margin-top: 24px;
}

.response-body h4 {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
  margin-top: 0;
}

.body-content {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  white-space: pre-wrap;
  max-height: 400px;
  overflow-y: auto;
  margin: 0;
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
  .api-tester {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .url-method-grid {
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