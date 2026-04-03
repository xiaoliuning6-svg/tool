<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const longUrl = ref('')
const shortUrl = ref('')
const isShortening = ref(false)

// 验证URL
const isValidUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// 生成短URL
const shortenUrl = async () => {
  if (!longUrl.value) {
    ElMessage.error('请输入长URL')
    return
  }

  if (!isValidUrl(longUrl.value)) {
    ElMessage.error('请输入有效的URL')
    return
  }

  isShortening.value = true

  try {
    // 模拟URL缩短（实际项目中应该调用真实的URL缩短API）
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 生成随机短码
    const shortCode = Math.random().toString(36).substring(2, 8)
    shortUrl.value = `https://short.url/${shortCode}`

    ElMessage.success('URL缩短成功')
  } catch (error) {
    ElMessage.error('URL缩短失败')
    shortUrl.value = ''
  } finally {
    isShortening.value = false
  }
}

// 复制短URL
const copyShortUrl = async () => {
  if (!shortUrl.value) {
    ElMessage.warning('没有短URL可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(shortUrl.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  longUrl.value = ''
  shortUrl.value = ''
}

// 预设示例
const loadExample = () => {
  longUrl.value = 'https://www.example.com/very/long/url/that/needs/to/be/shortened'
}
</script>

<template>
  <div class="url-shortener">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔗</span>
        URL缩短
      </h1>
      <p class="tool-description">将长URL缩短为短链接</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>长URL</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>
        <el-input
          v-model="longUrl"
          type="textarea"
          :rows="3"
          placeholder="请输入要缩短的长URL..."
          resize="vertical"
          :disabled="isShortening"
          @keyup.enter="shortenUrl"
        />
      </div>

      <!-- 操作按钮 -->
      <div class="action-section">
        <el-button type="primary" size="large" @click="shortenUrl" :loading="isShortening" :disabled="isShortening">
          <el-icon><Refresh /></el-icon>
          {{ isShortening ? '缩短中...' : '缩短URL' }}
        </el-button>
      </div>

      <!-- 结果区域 -->
      <div class="result-section" v-if="shortUrl">
        <div class="section-header">
          <h3>短URL</h3>
          <el-button type="success" size="small" @click="copyShortUrl">
            <el-icon><CopyDocument /></el-icon>
            复制短链接
          </el-button>
        </div>
        <el-input
          v-model="shortUrl"
          readonly
          size="large"
          class="short-url-input"
        />
        <div class="result-info">
          <p>短链接已生成，可直接复制使用</p>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="shortenUrl" :loading="isShortening" :disabled="isShortening">
        <el-icon><Refresh /></el-icon>
        缩短URL
      </el-button>
      <el-button @click="clearAll" :disabled="isShortening">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入要缩短的长URL</li>
        <li>点击"缩短URL"按钮生成短链接</li>
        <li>复制生成的短链接使用</li>
        <li>短链接会自动跳转到原始长URL</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.url-shortener {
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

.action-section {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.action-section .el-button {
  min-width: 200px;
}

.result-section {
  margin-top: 24px;
}

.short-url-input {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  background: #f8fafc;
  border-color: #e2e8f0;
  margin-bottom: 12px;
}

.result-info {
  text-align: center;
  color: #64748b;
  font-size: 14px;
}

.result-info p {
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
  .url-shortener {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>