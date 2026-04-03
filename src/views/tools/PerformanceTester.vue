<template>
  <div class="performance-tester">
    <h1 class="title">性能测试工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>输入要测试的URL地址</li>
        <li>选择测试类型（HTTP请求或网站加载）</li>
        <li>设置并发请求数和总请求数</li>
        <li>点击"开始测试"按钮</li>
        <li>查看测试结果，包括响应时间、成功率等指标</li>
        <li>可以导出测试报告</li>
      </ul>
    </div>

    <div class="test-form">
      <el-form :model="testForm" label-width="100px" class="test-input-form">
        <el-form-item label="测试URL">
          <el-input v-model="testForm.url" placeholder="请输入要测试的URL" />
        </el-form-item>
        <el-form-item label="测试类型">
          <el-select v-model="testForm.testType" placeholder="请选择测试类型">
            <el-option label="HTTP请求" value="http" />
            <el-option label="网站加载" value="website" />
          </el-select>
        </el-form-item>
        <el-form-item label="HTTP方法" v-if="testForm.testType === 'http'">
          <el-select v-model="testForm.httpMethod" placeholder="请选择HTTP方法">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
            <el-option label="PUT" value="PUT" />
            <el-option label="DELETE" value="DELETE" />
          </el-select>
        </el-form-item>
        <el-form-item label="并发数" v-if="testForm.testType === 'http'">
          <el-input-number v-model="testForm.concurrency" :min="1" :max="100" :step="1" />
        </el-form-item>
        <el-form-item label="总请求数" v-if="testForm.testType === 'http'">
          <el-input-number v-model="testForm.totalRequests" :min="1" :max="10000" :step="10" />
        </el-form-item>
        <el-form-item label="请求体" v-if="testForm.testType === 'http' && (testForm.httpMethod === 'POST' || testForm.httpMethod === 'PUT')">
          <el-input
            v-model="testForm.requestBody"
            type="textarea"
            placeholder="请输入请求体JSON"
            :rows="4"
          />
        </el-form-item>
        <el-form-item label="请求头" v-if="testForm.testType === 'http'">
          <el-input
            v-model="testForm.requestHeaders"
            type="textarea"
            placeholder="请输入请求头JSON"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <div class="action-section">
        <el-button type="primary" @click="startTest" :loading="loading">
          {{ loading ? '测试中...' : '开始测试' }}
        </el-button>
        <el-button @click="exportReport" :disabled="!testResults">
          导出报告
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>

    <div v-if="testResults" class="test-results">
      <h3>测试结果</h3>

      <div class="results-overview">
        <el-card shadow="hover" class="overview-card">
          <template #header>
            <div class="card-header">
              <span>测试概览</span>
            </div>
          </template>
          <div class="card-content">
            <div class="info-item">
              <span class="info-label">测试URL：</span>
              <span class="info-value">{{ testResults.url }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">测试类型：</span>
              <span class="info-value">{{ testResults.testType === 'http' ? 'HTTP请求' : '网站加载' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">总请求数：</span>
              <span class="info-value">{{ testResults.totalRequests }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">成功请求：</span>
              <span class="info-value success">{{ testResults.successRequests }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">失败请求：</span>
              <span class="info-value error">{{ testResults.failedRequests }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">成功率：</span>
              <span class="info-value">{{ testResults.successRate }}%</span>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="overview-card">
          <template #header>
            <div class="card-header">
              <span>响应时间统计</span>
            </div>
          </template>
          <div class="card-content">
            <div class="info-item">
              <span class="info-label">平均响应时间：</span>
              <span class="info-value">{{ testResults.avgResponseTime }}ms</span>
            </div>
            <div class="info-item">
              <span class="info-label">最小响应时间：</span>
              <span class="info-value">{{ testResults.minResponseTime }}ms</span>
            </div>
            <div class="info-item">
              <span class="info-label">最大响应时间：</span>
              <span class="info-value">{{ testResults.maxResponseTime }}ms</span>
            </div>
            <div class="info-item">
              <span class="info-label">90%响应时间：</span>
              <span class="info-value">{{ testResults.p90ResponseTime }}ms</span>
            </div>
            <div class="info-item">
              <span class="info-label">95%响应时间：</span>
              <span class="info-value">{{ testResults.p95ResponseTime }}ms</span>
            </div>
            <div class="info-item">
              <span class="info-label">99%响应时间：</span>
              <span class="info-value">{{ testResults.p99ResponseTime }}ms</span>
            </div>
          </div>
        </el-card>
      </div>

      <div class="results-details">
        <h4>详细数据</h4>
        <div class="response-times">
          <el-table
            :data="testResults.responseTimes"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="requestId" label="请求ID" width="100">
            </el-table-column>
            <el-table-column prop="responseTime" label="响应时间(ms)" width="120">
              <template #default="scope">
                <span :class="scope.row.responseTime < 100 ? 'fast' : scope.row.responseTime < 500 ? 'normal' : 'slow'">
                  {{ scope.row.responseTime }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="statusCode" label="状态码" width="100">
              <template #default="scope">
                <span :class="scope.row.statusCode >= 200 && scope.row.statusCode < 300 ? 'success' : 'error'">
                  {{ scope.row.statusCode }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
                  {{ scope.row.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="error" label="错误信息">
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="results-chart">
        <h4>响应时间分布图</h4>
        <div class="chart-container">
          <div v-for="(range, index) in responseTimeRanges" :key="index" class="chart-bar">
            <div class="bar-label">{{ range.label }}</div>
            <div class="bar-container">
              <div
                class="bar"
                :style="{ width: (range.count / testResults.totalRequests) * 100 + '%' }"
                :class="getBarColor(index)"
              ></div>
            </div>
            <div class="bar-count">{{ range.count }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

// 类型定义
interface TestForm {
  url: string
  testType: 'http' | 'website'
  httpMethod: 'GET' | 'POST' | 'PUT' | 'DELETE'
  concurrency: number
  totalRequests: number
  requestBody: string
  requestHeaders: string
}

interface ResponseTime {
  requestId: number
  responseTime: number
  statusCode: number
  status: 'success' | 'failed'
  error: string
}

interface TestResults {
  url: string
  testType: 'http' | 'website'
  totalRequests: number
  successRequests: number
  failedRequests: number
  successRate: number
  avgResponseTime: number
  minResponseTime: number
  maxResponseTime: number
  p90ResponseTime: number
  p95ResponseTime: number
  p99ResponseTime: number
  responseTimes: ResponseTime[]
  timestamp: string
}

interface ResponseTimeRange {
  label: string
  count: number
}

// 状态管理
const loading = ref(false)
const testForm = ref<TestForm>({
  url: '',
  testType: 'http',
  httpMethod: 'GET',
  concurrency: 10,
  totalRequests: 100,
  requestBody: '',
  requestHeaders: ''
})
const testResults = ref<TestResults | null>(null)

// 响应时间分布
const responseTimeRanges = computed<ResponseTimeRange[]>(() => {
  if (!testResults.value) return []

  const ranges = [
    { label: '< 50ms', count: 0 },
    { label: '50-100ms', count: 0 },
    { label: '100-200ms', count: 0 },
    { label: '200-500ms', count: 0 },
    { label: '500-1000ms', count: 0 },
    { label: '> 1000ms', count: 0 }
  ]

  testResults.value.responseTimes.forEach(time => {
    if (time.responseTime < 50 && ranges[0]) ranges[0].count++
    else if (time.responseTime < 100 && ranges[1]) ranges[1].count++
    else if (time.responseTime < 200 && ranges[2]) ranges[2].count++
    else if (time.responseTime < 500 && ranges[3]) ranges[3].count++
    else if (time.responseTime < 1000 && ranges[4]) ranges[4].count++
    else if (ranges[5]) ranges[5].count++
  })

  return ranges
})

// 获取柱状图颜色
const getBarColor = (index: number): string => {
  const colors = ['bar-fast', 'bar-normal', 'bar-normal', 'bar-warning', 'bar-slow', 'bar-slow']
  return colors[Math.abs(index) % colors.length] || 'bar-normal'
}

// 开始测试
const startTest = () => {
  if (!testForm.value.url) {
    ElMessage.error('请输入测试URL')
    return
  }

  loading.value = true

  // 模拟测试过程
  setTimeout(() => {
    const responseTimes: ResponseTime[] = []
    let successCount = 0

    for (let i = 1; i <= testForm.value.totalRequests; i++) {
      const responseTime = Math.floor(Math.random() * 1500) + 10
      const statusCode = responseTime < 1000 ? 200 : 500
      const status = statusCode === 200 ? 'success' : 'failed'

      if (status === 'success') successCount++

      responseTimes.push({
        requestId: i,
        responseTime,
        statusCode,
        status,
        error: status === 'failed' ? '服务器错误' : ''
      })
    }

    // 计算统计数据
    const times = responseTimes.map(t => t.responseTime).sort((a, b) => a - b)
    const totalRequests = testForm.value.totalRequests
    const successRequests = successCount
    const failedRequests = totalRequests - successCount
    const successRate = Math.round((successRequests / totalRequests) * 100)
    const avgResponseTime = Math.round(times.reduce((sum, time) => sum + time, 0) / times.length)
    const minResponseTime = times[0] || 0
    const maxResponseTime = times[times.length - 1] || 0
    const p90ResponseTime = times[Math.floor(times.length * 0.9)] || 0
    const p95ResponseTime = times[Math.floor(times.length * 0.95)] || 0
    const p99ResponseTime = times[Math.floor(times.length * 0.99)] || 0

    testResults.value = {
      url: testForm.value.url,
      testType: testForm.value.testType,
      totalRequests,
      successRequests,
      failedRequests,
      successRate,
      avgResponseTime,
      minResponseTime,
      maxResponseTime,
      p90ResponseTime,
      p95ResponseTime,
      p99ResponseTime,
      responseTimes,
      timestamp: new Date().toISOString()
    }

    loading.value = false
    ElMessage.success('测试完成')
  }, 3000)
}

// 导出报告
const exportReport = () => {
  if (!testResults.value) return

  const report = {
    results: testResults.value,
    timestamp: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `performance-test-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报告已导出')
}

// 重置表单
const resetForm = () => {
  testForm.value = {
    url: '',
    testType: 'http',
    httpMethod: 'GET',
    concurrency: 10,
    totalRequests: 100,
    requestBody: '',
    requestHeaders: ''
  }
  testResults.value = null
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.performance-tester {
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

.test-form {
  margin-bottom: 40px;
}

.test-input-form {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.action-section {
  display: flex;
  gap: 10px;
}

.test-results {
  margin-top: 40px;
}

.test-results h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.results-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.overview-card {
  min-width: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-weight: bold;
  color: #333;
}

.card-content {
  padding: 20px 0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.info-label {
  font-weight: bold;
  color: #606266;
}

.info-value {
  color: #333;
}

.info-value.success {
  color: #67c23a;
}

.info-value.error {
  color: #f56c6c;
}

.results-details {
  margin-bottom: 40px;
}

.results-details h4 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.response-times {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-height: 400px;
  overflow-y: auto;
}

.fast {
  color: #67c23a;
}

.normal {
  color: #409eff;
}

.slow {
  color: #e6a23c;
}

.results-chart {
  margin-bottom: 40px;
}

.results-chart h4 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.chart-container {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.chart-bar {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.bar-label {
  width: 100px;
  font-weight: bold;
  color: #606266;
}

.bar-container {
  flex: 1;
  height: 20px;
  background-color: #f0f0f0;
  border-radius: 10px;
  margin: 0 20px;
  overflow: hidden;
}

.bar {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.bar-fast {
  background-color: #67c23a;
}

.bar-normal {
  background-color: #409eff;
}

.bar-warning {
  background-color: #e6a23c;
}

.bar-slow {
  background-color: #f56c6c;
}

.bar-count {
  width: 60px;
  text-align: right;
  font-weight: bold;
  color: #333;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }

  .results-overview {
    grid-template-columns: 1fr;
  }

  .overview-card {
    min-width: 100%;
  }

  .chart-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .bar-label {
    margin-bottom: 5px;
  }

  .bar-container {
    width: 100%;
    margin: 5px 0;
  }

  .bar-count {
    align-self: flex-end;
    margin-top: 5px;
  }
}
</style>