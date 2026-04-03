<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const domain = ref('')
const recordType = ref('A') // A, AAAA, CNAME, MX, TXT, NS
const dnsResults = ref<{ type: string; value: string; ttl: number }[]>([])
const isQuerying = ref(false)

// 验证输入
const isValidInput = (): boolean => {
  if (!domain.value) {
    ElMessage.error('请输入域名')
    return false
  }

  return true
}

// DNS查询
const queryDns = async () => {
  if (!isValidInput()) return

  isQuerying.value = true
  dnsResults.value = []

  try {
    // 模拟DNS查询（实际项目中应该调用真实的DNS查询API）
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 模拟不同记录类型的结果
    switch (recordType.value) {
      case 'A':
        dnsResults.value = [
          { type: 'A', value: '93.184.216.34', ttl: 3600 },
          { type: 'A', value: '93.184.216.35', ttl: 3600 }
        ]
        break
      case 'AAAA':
        dnsResults.value = [
          { type: 'AAAA', value: '2606:2800:220:1:248:1893:25c8:1946', ttl: 3600 }
        ]
        break
      case 'CNAME':
        dnsResults.value = [
          { type: 'CNAME', value: 'example.com.cdn.example.net', ttl: 1800 }
        ]
        break
      case 'MX':
        dnsResults.value = [
          { type: 'MX', value: 'mx1.example.com', ttl: 3600 },
          { type: 'MX', value: 'mx2.example.com', ttl: 3600 }
        ]
        break
      case 'TXT':
        dnsResults.value = [
          { type: 'TXT', value: 'v=spf1 include:spf.example.com ~all', ttl: 3600 },
          { type: 'TXT', value: 'google-site-verification=abcdef123456', ttl: 3600 }
        ]
        break
      case 'NS':
        dnsResults.value = [
          { type: 'NS', value: 'ns1.example.com', ttl: 86400 },
          { type: 'NS', value: 'ns2.example.com', ttl: 86400 }
        ]
        break
    }

    ElMessage.success('DNS查询完成')
  } catch (error) {
    ElMessage.error('DNS查询失败')
    dnsResults.value = []
  } finally {
    isQuerying.value = false
  }
}

// 复制结果
const copyResults = async () => {
  if (dnsResults.value.length === 0) {
    ElMessage.warning('没有DNS结果可复制')
    return
  }

  try {
    const text = dnsResults.value.map(r => `${r.type}: ${r.value} (TTL: ${r.ttl}s)`).join('\n')
    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  domain.value = ''
  recordType.value = 'A'
  dnsResults.value = []
}

// 预设示例
const loadExample = () => {
  domain.value = 'example.com'
  recordType.value = 'A'
  queryDns()
}
</script>

<template>
  <div class="dns-lookup">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🌐</span>
        DNS查询
      </h1>
      <p class="tool-description">查询域名的DNS记录</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>DNS查询设置</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>

        <div class="input-grid">
          <div class="input-item">
            <label class="input-label">域名</label>
            <el-input
              v-model="domain"
              placeholder="请输入域名..."
              size="large"
              :disabled="isQuerying"
              @keyup.enter="queryDns"
            />
          </div>
          <div class="input-item">
            <label class="input-label">记录类型</label>
            <el-select
              v-model="recordType"
              size="large"
              :disabled="isQuerying"
            >
              <el-option label="A (IPv4地址)" value="A" />
              <el-option label="AAAA (IPv6地址)" value="AAAA" />
              <el-option label="CNAME (别名)" value="CNAME" />
              <el-option label="MX (邮件服务器)" value="MX" />
              <el-option label="TXT (文本记录)" value="TXT" />
              <el-option label="NS (名称服务器)" value="NS" />
            </el-select>
          </div>
        </div>

        <div class="query-button">
          <el-button type="primary" size="large" @click="queryDns" :loading="isQuerying" :disabled="isQuerying">
            <el-icon><Search /></el-icon>
            查询DNS
          </el-button>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="dnsResults.length > 0">
        <div class="section-header">
          <h3>DNS查询结果</h3>
          <el-button type="success" size="small" @click="copyResults">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="result-container">
          <div class="result-list">
            <div
              v-for="(result, index) in dnsResults"
              :key="index"
              class="result-item"
            >
              <div class="result-info">
                <div class="record-type">{{ result.type }}</div>
                <div class="record-value">{{ result.value }}</div>
              </div>
              <div class="record-ttl">TTL: {{ result.ttl }}s</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="queryDns" :loading="isQuerying" :disabled="isQuerying">
        <el-icon><Search /></el-icon>
        查询DNS
      </el-button>
      <el-button @click="clearAll" :disabled="isQuerying">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入要查询的域名</li>
        <li>选择DNS记录类型</li>
        <li>点击"查询DNS"按钮开始查询</li>
        <li>查询结果会显示DNS记录的详细信息</li>
        <li>TTL表示记录的生存时间（秒）</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.dns-lookup {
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

.query-button {
  display: flex;
  justify-content: center;
  margin-top: 8px;
}

.query-button .el-button {
  min-width: 200px;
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

.result-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-type {
  font-weight: 600;
  color: #1a73e8;
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.5px;
}

.record-value {
  color: #334155;
  word-break: break-all;
}

.record-ttl {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  background: #e2e8f0;
  padding: 4px 8px;
  border-radius: 4px;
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
  .dns-lookup {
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