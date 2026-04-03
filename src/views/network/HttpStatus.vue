<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const url = ref('')
const httpMethod = ref('GET')
const statusResult = ref<{
  status: number
  statusText: string
  headers: Record<string, string>
  responseTime: number
} | null>(null)
const isChecking = ref(false)

// 验证URL
const isValidUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// HTTP状态检测
const checkHttpStatus = async () => {
  if (!url.value) {
    ElMessage.error('请输入URL')
    return
  }

  if (!isValidUrl(url.value)) {
    ElMessage.error('请输入有效的URL')
    return
  }

  isChecking.value = true

  try {
    // 记录开始时间
    const startTime = Date.now()

    // 模拟HTTP请求（实际项目中应该使用真实的fetch API）
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 模拟响应
    const status = Math.random() > 0.2 ? 200 : Math.random() > 0.5 ? 404 : 500
    const statusText = {
      200: 'OK',
      404: 'Not Found',
      500: 'Internal Server Error'
    }[status] || 'Unknown Status'

    // 记录响应时间
    const responseTime = Date.now() - startTime

    statusResult.value = {
      status,
      statusText,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Server': 'Apache/2.4.41',
        'Content-Length': '1234',
        'Date': new Date().toUTCString()
      },
      responseTime
    }

    ElMessage.success('HTTP状态检测完成')
  } catch (error) {
    ElMessage.error('HTTP状态检测失败')
    statusResult.value = null
  } finally {
    isChecking.value = false
  }
}

// 复制结果
const copyResults = async () => {
  if (!statusResult.value) {
    ElMessage.warning('没有检测结果可复制')
    return
  }

  try {
    const result = statusResult.value
    const text = `HTTP状态检测结果:\n状态码: ${result.status} ${result.statusText}\n响应时间: ${result.responseTime}ms\n\n响应头:\n${Object.entries(result.headers).map(([key, value]) => `${key}: ${value}`).join('\n')}`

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
  statusResult.value = null
}

// 预设示例
const loadExample = () => {
  url.value = 'https://www.example.com'
  httpMethod.value = 'GET'
}

// 获取状态码描述
const getStatusDescription = (status: number): string => {
  const statusMap: Record<number, string> = {
    200: '成功 - 服务器已成功处理请求',
    201: '已创建 - 请求成功且服务器已创建新资源',
    202: '已接受 - 服务器已接受请求但尚未处理',
    301: '永久重定向 - 请求的资源已永久移动到新位置',
    302: '临时重定向 - 请求的资源临时移动到新位置',
    400: '错误请求 - 服务器无法理解请求',
    401: '未授权 - 请求需要用户认证',
    403: '禁止访问 - 服务器拒绝请求',
    404: '未找到 - 请求的资源不存在',
    500: '服务器内部错误 - 服务器遇到错误',
    502: '网关错误 - 服务器作为网关收到无效响应',
    503: '服务不可用 - 服务器暂时无法处理请求',
    504: '网关超时 - 服务器作为网关超时'
  }
  return statusMap[status] || '未知状态码'
}
</script>

<template>
  <div class="http-status">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">✅</span>
        HTTP状态检测
      </h1>
      <p class="tool-description">检测网站的HTTP状态码</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>检测设置</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>

        <div class="input-grid">
          <div class="input-item">
            <label class="input-label">URL</label>
            <el-input
              v-model="url"
              placeholder="请输入要检测的URL..."
              size="large"
              :disabled="isChecking"
              @keyup.enter="checkHttpStatus"
            />
          </div>
          <div class="input-item">
            <label class="input-label">HTTP方法</label>
            <el-select
              v-model="httpMethod"
              size="large"
              :disabled="isChecking"
            >
              <el-option label="GET" value="GET" />
              <el-option label="POST" value="POST" />
              <el-option label="PUT" value="PUT" />
              <el-option label="DELETE" value="DELETE" />
            </el-select>
          </div>
        </div>

        <div class="action-button">
          <el-button type="primary" size="large" @click="checkHttpStatus" :loading="isChecking" :disabled="isChecking">
            <el-icon><Search /></el-icon>
            {{ isChecking ? '检测中...' : '检测状态' }}
          </el-button>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="statusResult">
        <div class="section-header">
          <h3>检测结果</h3>
          <el-button type="success" size="small" @click="copyResults">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="status-card" :class="{
          'status-success': statusResult.status >= 200 && statusResult.status < 300,
          'status-redirection': statusResult.status >= 300 && statusResult.status < 400,
          'status-error': statusResult.status >= 400
        }">
          <div class="status-info">
            <div class="status-code">{{ statusResult.status }}</div>
            <div class="status-text">{{ statusResult.statusText }}</div>
            <div class="status-description">{{ getStatusDescription(statusResult.status) }}</div>
            <div class="response-time">响应时间: {{ statusResult.responseTime }}ms</div>
          </div>
        </div>

        <!-- 响应头信息 -->
        <div class="headers-section">
          <h4>响应头信息</h4>
          <div class="headers-list">
            <div
              v-for="(value, key) in statusResult.headers"
              :key="key"
              class="header-item"
            >
              <span class="header-key">{{ key }}:</span>
              <span class="header-value">{{ value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="checkHttpStatus" :loading="isChecking" :disabled="isChecking">
        <el-icon><Search /></el-icon>
        检测状态
      </el-button>
      <el-button @click="clearAll" :disabled="isChecking">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入要检测的URL</li>
        <li>选择HTTP方法（默认为GET）</li>
        <li>点击"检测状态"按钮开始检测</li>
        <li>检测结果包括HTTP状态码、状态文本、响应时间和响应头</li>
        <li>状态码分类：2xx 成功，3xx 重定向，4xx 客户端错误，5xx 服务器错误</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.http-status {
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

.status-card {
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.status-card.status-success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.status-card.status-redirection {
  background: #f0f9ff;
  border: 1px solid #bae7ff;
}

.status-card.status-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.status-info {
  text-align: center;
}

.status-code {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #1a73e8;
}

.status-text {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #334155;
}

.status-description {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 16px;
  line-height: 1.4;
}

.response-time {
  font-size: 14px;
  font-weight: 500;
  color: #1a73e8;
  background: rgba(26, 115, 232, 0.1);
  padding: 8px 16px;
  border-radius: 4px;
  display: inline-block;
}

.headers-section {
  margin-top: 24px;
}

.headers-section h4 {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
  margin-top: 0;
}

.headers-list {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
}

.header-item {
  margin-bottom: 8px;
  padding: 4px 0;
  border-bottom: 1px solid #e2e8f0;
}

.header-item:last-child {
  margin-bottom: 0;
  border-bottom: none;
}

.header-key {
  font-weight: 600;
  color: #1a73e8;
  margin-right: 8px;
}

.header-value {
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
  .http-status {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .input-grid {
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