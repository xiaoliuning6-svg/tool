<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const domain = ref('')
const result = ref<{
  domain: string
  ip: string
  status: string
  registrar: string
  createdDate: string
  expireDate: string
} | null>(null)
const loading = ref(false)

// 域名验证函数
const isValidDomain = (domain: string): boolean => {
  const domainRegex = /^([a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.)+[a-zA-Z]{2,}$/
  return domainRegex.test(domain)
}

// 查询域名信息
const lookupDomain = async () => {
  if (!domain.value) {
    result.value = null
    return
  }

  if (!isValidDomain(domain.value)) {
    ElMessage.error('请输入有效的域名')
    result.value = null
    return
  }

  loading.value = true

  try {
    // 模拟域名查询（实际项目中应该调用真实的域名查询API）
    await new Promise(resolve => setTimeout(resolve, 1000))

    result.value = {
      domain: domain.value,
      ip: '192.168.1.1',
      status: '已注册',
      registrar: '阿里云',
      createdDate: '2020-01-01',
      expireDate: '2025-01-01'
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
    const text = `域名: ${result.value.domain}
IP地址: ${result.value.ip}
状态: ${result.value.status}
注册商: ${result.value.registrar}
注册日期: ${result.value.createdDate}
过期日期: ${result.value.expireDate}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  domain.value = ''
  result.value = null
}

// 预设示例
const loadExample = () => {
  domain.value = 'example.com'
  lookupDomain()
}
</script>

<template>
  <div class="domain-lookup">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔍</span>
        域名查询
      </h1>
      <p class="tool-description">查询域名的详细信息</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>域名</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>
        <div class="input-group">
          <el-input
            v-model="domain"
            placeholder="请输入域名..."
            size="large"
            @keyup.enter="lookupDomain"
          />
          <el-button type="primary" size="large" @click="lookupDomain" :loading="loading">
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
            <div class="result-label">域名</div>
            <div class="result-value">{{ result.domain }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">IP地址</div>
            <div class="result-value">{{ result.ip }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">状态</div>
            <div class="result-value">{{ result.status }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">注册商</div>
            <div class="result-value">{{ result.registrar }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">注册日期</div>
            <div class="result-value">{{ result.createdDate }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">过期日期</div>
            <div class="result-value">{{ result.expireDate }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="lookupDomain" :loading="loading">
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
        <li>输入域名进行查询</li>
        <li>支持常见的顶级域名（.com, .cn, .org等）</li>
        <li>查询结果包括IP地址、注册状态、注册商等信息</li>
        <li>域名格式：example.com</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.domain-lookup {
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
  .domain-lookup {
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