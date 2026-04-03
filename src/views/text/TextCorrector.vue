<template>
  <div class="tool-container">
    <h2 class="tool-title">文本纠错工具</h2>
    <div class="tool-description">
      输入一段文本，自动检测并纠正其中的拼写错误和语法问题。
    </div>

    <div class="tool-content">
      <!-- 文本输入输出 -->
      <div class="corrector-container">
        <div class="input-section">
          <div class="section-header">
            <span>输入文本</span>
            <div class="input-stats">
              {{ inputText.length }} 字符
              <el-button type="text" size="small" @click="clearInput" class="clear-button">
                清空
              </el-button>
            </div>
          </div>
          <el-input
            type="textarea"
            :rows="8"
            v-model="inputText"
            placeholder="请输入要纠错的文本..."
            class="text-input"
          />
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="correctText" :loading="loading" :disabled="loading || !inputText.trim()">
            纠错
          </el-button>
        </div>

        <div v-if="result" class="output-section">
          <div class="section-header">
            <span>纠错结果</span>
            <div class="output-actions">
              <el-button type="text" size="small" @click="copyResult">
                复制
              </el-button>
              <el-button type="text" size="small" @click="clearOutput">
                清空
              </el-button>
            </div>
          </div>

          <div class="result-content">
            <div class="corrected-text">
              <span class="text-label">纠正后的文本：</span>
              <p class="corrected-content">{{ result.correctedText }}</p>
            </div>

            <div v-if="result.errors.length > 0" class="error-list">
              <span class="error-label">检测到的错误：</span>
              <el-divider />
              <el-list>
                <el-list-item v-for="(error, index) in result.errors" :key="index">
                  <div class="error-item">
                    <span class="error-original">{{ error.original }}</span>
                    <span class="error-arrow">→</span>
                    <span class="error-corrected">{{ error.corrected }}</span>
                    <span class="error-type">{{ error.type }}</span>
                  </div>
                </el-list-item>
              </el-list>
            </div>

            <div v-else class="no-errors">
              <el-tag type="success">未检测到错误</el-tag>
              <span class="no-errors-text">文本质量良好，未发现需要纠正的问题。</span>
            </div>
          </div>
        </div>
        <div v-else class="output-section">
          <div class="section-header">
            <span>纠错结果</span>
          </div>
          <div class="no-result">
            请输入文本并点击纠错按钮
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const inputText = ref('')
const loading = ref(false)
const result = ref<{
  correctedText: string
  errors: Array<{
    original: string
    corrected: string
    type: string
  }>
} | null>(null)

// 纠错文本
const correctText = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要纠错的文本')
    return
  }

  loading.value = true

  // 模拟纠错过程
  setTimeout(() => {
    result.value = simulateTextCorrection(inputText.value)
    loading.value = false
    ElMessage.success('文本纠错完成')
  }, 1000)
}

// 模拟文本纠错
const simulateTextCorrection = (text: string): {
  correctedText: string
  errors: Array<{
    original: string
    corrected: string
    type: string
  }>
} => {
  // 简单的模拟纠错逻辑
  const errorMap: Record<string, string> = {
    '地到': '地道',
    '以经': '已经',
    '在见': '再见',
    '身分': '身份',
    '好象': '好像',
    '真的吗': '真的吗',
    '你好吗': '你好吗'
  }

  let correctedText = text
  const errors: Array<{
    original: string
    corrected: string
    type: string
  }> = []

  // 检测并纠正错误
  Object.entries(errorMap).forEach(([original, corrected]) => {
    if (text.includes(original)) {
      correctedText = correctedText.replace(new RegExp(original, 'g'), corrected)
      errors.push({
        original: original,
        corrected: corrected,
        type: '拼写错误'
      })
    }
  })

  // 模拟添加一些随机错误检测
  if (Math.random() > 0.5 && text.length > 10) {
    const randomIndex = Math.floor(Math.random() * (text.length - 3))
    const randomError = text.substring(randomIndex, randomIndex + 3)
    const randomCorrection = randomError.split('').reverse().join('')

    correctedText = correctedText.replace(randomError, randomCorrection)
    errors.push({
      original: randomError,
      corrected: randomCorrection,
      type: '语法错误'
    })
  }

  return {
    correctedText: correctedText,
    errors: errors
  }
}

// 复制结果
const copyResult = () => {
  if (!result.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }

  navigator.clipboard.writeText(result.value.correctedText)
    .then(() => {
      ElMessage.success('纠正后的文本已复制到剪贴板')
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制')
    })
}

// 清空输入
const clearInput = () => {
  inputText.value = ''
}

// 清空输出
const clearOutput = () => {
  result.value = null
}
</script>

<style scoped>
.tool-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.tool-title {
  color: #333;
  font-size: 24px;
  margin-bottom: 10px;
  text-align: center;
}

.tool-description {
  color: #666;
  margin-bottom: 30px;
  text-align: center;
  line-height: 1.5;
}

.tool-content {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
}

.corrector-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-section,
.output-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  border: 1px solid #e4e7ed;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  color: #333;
  font-weight: 500;
}

.input-stats,
.output-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: #909399;
}

.clear-button {
  color: #909399;
}

.text-input {
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
}

.action-buttons {
  display: flex;
  justify-content: center;
  margin: 10px 0;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 10px 0;
}

.corrected-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.text-label {
  font-weight: 500;
  color: #333;
}

.corrected-content {
  margin: 0;
  line-height: 1.5;
  color: #333;
  padding: 10px;
  background: #f0f9eb;
  border-radius: 4px;
  border-left: 3px solid #67c23a;
}

.error-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.error-label {
  font-weight: 500;
  color: #333;
}

.error-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background: #fef0f0;
  border-radius: 4px;
  border-left: 3px solid #f56c6c;
}

.error-original {
  color: #f56c6c;
  font-weight: 500;
}

.error-arrow {
  color: #909399;
}

.error-corrected {
  color: #67c23a;
  font-weight: 500;
}

.error-type {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 10px;
}

.no-errors {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f0f9eb;
  border-radius: 4px;
  border-left: 3px solid #67c23a;
}

.no-errors-text {
  color: #67c23a;
  font-weight: 500;
}

.no-result {
  color: #909399;
  text-align: center;
  padding: 20px;
  font-style: italic;
}

@media (max-width: 768px) {
  .tool-container {
    padding: 10px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .input-stats,
  .output-actions {
    align-self: flex-end;
  }

  .error-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .error-type {
    margin-left: 0;
    align-self: flex-end;
  }
}
</style>