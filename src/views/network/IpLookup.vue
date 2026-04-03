<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

const ipAddress = ref('')
const result = ref<{
  ip: string
  version: string
  type: string
  location: string
  isp: string
} | null>(null)
const loading = ref(false)

// IP验证函数
const isValidIP = (ip: string): boolean => {
  // IPv4验证
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
  // IPv6验证
  const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^(?:[0-9a-fA-F]{1,4}:){1,7}:$|^(?:[0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}$|^(?:[0-9a-fA-F]{1,4}:){1,5}(?::[0-9a-fA-F]{1,4}){1,2}$|^(?:[0-9a-fA-F]{1,4}:){1,4}(?::[0-9a-fA-F]{1,4}){1,3}$|^(?:[0-9a-fA-F]{1,4}:){1,3}(?::[0-9a-fA-F]{1,4}){1,4}$|^(?:[0-9a-fA-F]{1,4}:){1,2}(?::[0-9a-fA-F]{1,4}){1,5}$|^[0-9a-fA-F]{1,4}:(?::[0-9a-fA-F]{1,4}){1,6}$|^:(?::[0-9a-fA-F]{1,4}){1,7}$|^::$/

  return ipv4Regex.test(ip) || ipv6Regex.test(ip)
}

// 获取IP信息
const lookupIP = async () => {
  if (!ipAddress.value) {
    result.value = null
    return
  }

  if (!isValidIP(ipAddress.value)) {
    ElMessage.error('请输入有效的IP地址')
    result.value = null
    return
  }

  loading.value = true

  try {
    // 模拟IP查询（实际项目中应该调用真实的IP查询API）
    await new Promise(resolve => setTimeout(resolve, 1000))

    const isIPv6 = ipAddress.value.includes(':')

    result.value = {
      ip: ipAddress.value,
      version: isIPv6 ? 'IPv6' : 'IPv4',
      type: isIPv6 ? '公网地址' : '公网地址',
      location: '中国 北京',
      isp: '中国电信'
    }

    ElMessage.success('查询成功')
  } catch (error) {
    ElMessage.error('查询失败')
    result.value = null
  } finally {
    loading.value = false
  }
}

// 复制结果
const copyResult = async () => {
  if (!result.value) {
    ElMessage.warning('没有结果可复制')
    return
  }

  try {
    const text = `IP地址: ${result.value.ip}
版本: ${result.value.version}
类型: ${result.value.type}
位置: ${result.value.location}
ISP: ${result.value.isp}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  ipAddress.value = ''
  result.value = null
}

// 获取本机IP
const getLocalIP = () => {
  // 模拟获取本机IP
  ipAddress.value = '192.168.1.1'
  lookupIP()
}

// 预设示例
const loadExample = () => {
  ipAddress.value = '8.8.8.8'
  lookupIP()
}
</script>

<template>
  <div class="ip-lookup">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📍</span>
        IP查询
      </h1>
      <p class="tool-description">查询IP地址的详细信息</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>IP地址</h3>
          <div class="button-group">
            <el-button type="primary" size="small" @click="loadExample">
              <el-icon><Document /></el-icon>
              加载示例
            </el-button>
            <el-button size="small" @click="getLocalIP">
              <el-icon><Location /></el-icon>
              本机IP
            </el-button>
          </div>
        </div>
        <div class="input-group">
          <el-input
            v-model="ipAddress"
            placeholder="请输入IP地址..."
            size="large"
            @keyup.enter="lookupIP"
          />
          <el-button type="primary" size="large" @click="lookupIP" :loading="loading">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="result">
        <div class="section-header">
          <h3>查询结果</h3>
          <el-button type="success" size="small" @click="copyResult">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="result-grid">
          <div class="result-item">
            <div class="result-label">IP地址</div>
            <div class="result-value">{{ result.ip }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">版本</div>
            <div class="result-value">{{ result.version }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">类型</div>
            <div class="result-value">{{ result.type }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">位置</div>
            <div class="result-value">{{ result.location }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">ISP</div>
            <div class="result-value">{{ result.isp }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="lookupIP" :loading="loading">
        <el-icon><Search /></el-icon>
        查询
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入IP地址进行查询</li>
        <li>支持IPv4和IPv6地址</li>
        <li>点击"本机IP"可查询本机IP地址</li>
        <li>查询结果包括IP版本、类型、位置和ISP信息</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.ip-lookup {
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

.button-group {
  display: flex;
  gap: 8px;
}

.input-group {
  display: flex;
  gap: 12px;
}

.input-group .el-input {
  flex: 1;
}

.result-section {
  margin-top: 24px;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 16px;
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
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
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
  .ip-lookup {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .input-group {
    flex-direction: column;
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