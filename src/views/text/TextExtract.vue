<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const extractMode = ref('email') // 'email' | 'url' | 'phone' | 'number' | 'custom'
const customPattern = ref('')
const result = ref<string[]>([])

// 提取模式配置
const extractPatterns = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  url: /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/g,
  phone: /1[3-9]\d{9}/g,
  number: /\d+(\.\d+)?/g
}

// 统计信息
const statistics = computed(() => {
  return {
    originalLength: inputText.value.length,
    extractCount: result.value.length
  }
})

// 提取函数
const extractText = () => {
  if (!inputText.value) {
    result.value = []
    return
  }

  let extractResult: string[] = []

  try {
    if (extractMode.value === 'custom' && customPattern.value) {
      const regex = new RegExp(customPattern.value, 'g')
      extractResult = inputText.value.match(regex) || []
    } else {
      const pattern = extractPatterns[extractMode.value as keyof typeof extractPatterns]
      if (pattern) {
        extractResult = inputText.value.match(pattern) || []
      }
    }
  } catch (error) {
    ElMessage.error('正则表达式错误')
    extractResult = []
  }

  // 去重
  result.value = [...new Set(extractResult)]
}

// 复制结果
const copyResult = async () => {
  if (result.value.length === 0) {
    ElMessage.warning('没有结果可复制')
    return
  }

  try {
    const text = result.value.join('\n')
    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  inputText.value = ''
  result.value = []
}

// 预设示例
const loadExample = () => {
  inputText.value = '联系邮箱：test@example.com，备用邮箱：info@company.org\n\n网站地址：https://www.example.com，文档地址：http://docs.example.org\n\n联系电话：13812345678，备用电话：13987654321\n\n价格：199.99元，数量：100个，折扣：8.5折'
  extractMode.value = 'email'
  extractText()
}

// 实时提取
watch([inputText, extractMode, customPattern], extractText)
</script>

<template>
  <div class="text-extract">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📋</span>
        文本提取
      </h1>
      <p class="tool-description">提取文本中的指定内容</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">提取类型：</label>
            <el-select v-model="extractMode" size="large">
              <el-option label="邮箱" value="email" />
              <el-option label="URL" value="url" />
              <el-option label="电话号码" value="phone" />
              <el-option label="数字" value="number" />
              <el-option label="自定义" value="custom" />
            </el-select>
          </div>
          <div class="option-item" v-if="extractMode === 'custom'">
            <label class="option-label">自定义正则：</label>
            <el-input
              v-model="customPattern"
              placeholder="请输入正则表达式..."
              size="large"
            />
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>输入文本</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>
        <el-input
          v-model="inputText"
          type="textarea"
          :rows="6"
          placeholder="请输入要提取的文本..."
          resize="vertical"
        />
      </div>

      <!-- 统计信息 -->
      <div class="stats-section">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.originalLength }}</div>
            <div class="stat-label">原始长度</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.extractCount }}</div>
            <div class="stat-label">提取数量</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>提取结果</h3>
          <el-button type="success" size="small" @click="copyResult" :disabled="result.length === 0">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="result-container">
          <div v-if="result.length === 0" class="no-result">
            输入文本以查看提取结果
          </div>
          <div v-else class="result-list">
            <div
              v-for="(item, index) in result"
              :key="index"
              class="result-item"
            >
              <span class="item-index">{{ index + 1 }}</span>
              <span class="item-content">{{ item }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="loadExample">
        <el-icon><Document /></el-icon>
        加载示例
      </el-button>
      <el-button type="primary" @click="extractText">
        <el-icon><Refresh /></el-icon>
        重新提取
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
        <li>选择提取类型：邮箱、URL、电话号码、数字或自定义</li>
        <li>自定义提取需要输入正则表达式</li>
        <li>提取结果会自动去重</li>
        <li>支持实时提取，输入变化时自动更新结果</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-extract {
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

.options-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.option-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.input-section,
.stats-section,
.result-section {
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.stat-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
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
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
}

.result-container {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  max-height: 400px;
  overflow-y: auto;
  background: #f8fafc;
}

.no-result {
  text-align: center;
  color: #94a3b8;
  padding: 64px;
  font-style: italic;
}

.result-list {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
}

.result-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
  transition: background-color 0.2s ease;
}

.result-item:hover {
  background: white;
}

.item-index {
  width: 40px;
  text-align: right;
  color: #94a3b8;
  margin-right: 12px;
  font-size: 12px;
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  white-space: pre-wrap;
  word-break: break-all;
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
  .text-extract {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr;
    gap: 16px;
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