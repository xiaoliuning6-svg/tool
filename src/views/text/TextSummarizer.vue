<template>
  <div class="tool-container">
    <h2 class="tool-title">文本摘要工具</h2>
    <div class="tool-description">
      输入一段文本，自动生成简洁的摘要，帮助您快速理解文本内容。
    </div>

    <div class="tool-content">
      <!-- 摘要设置 -->
      <div class="settings-section">
        <el-form label-position="top">
          <el-form-item label="摘要长度">
            <el-slider
              v-model="summaryLength"
              :min="50"
              :max="500"
              :step="50"
              show-input
              input-size="small"
            />
            <div class="setting-hint">
              设置摘要的大致字数（{{ summaryLength }}字）
            </div>
          </el-form-item>
        </el-form>
      </div>

      <!-- 文本输入输出 -->
      <div class="summary-container">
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
            placeholder="请输入要生成摘要的文本..."
            class="text-input"
          />
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="generateSummary" :loading="loading" :disabled="loading || !inputText.trim()">
            生成摘要
          </el-button>
        </div>

        <div class="output-section">
          <div class="section-header">
            <span>摘要结果</span>
            <div class="output-actions">
              <el-button type="text" size="small" @click="copyResult" :disabled="!summaryText">
                复制
              </el-button>
              <el-button type="text" size="small" @click="clearOutput" :disabled="!summaryText">
                清空
              </el-button>
            </div>
          </div>
          <el-input
            type="textarea"
            :rows="6"
            v-model="summaryText"
            readonly
            class="text-output"
          />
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
const summaryText = ref('')
const summaryLength = ref(150)
const loading = ref(false)

// 生成摘要
const generateSummary = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要生成摘要的文本')
    return
  }

  loading.value = true

  // 模拟摘要生成过程
  setTimeout(() => {
    summaryText.value = simulateSummary(inputText.value, summaryLength.value)
    loading.value = false
    ElMessage.success('摘要生成完成')
  }, 1000)
}

// 模拟摘要生成
const simulateSummary = (text: string, length: number): string => {
  // 简单的模拟摘要逻辑
  const sentences = text.split(/[。！？.!?]/).filter(s => s.trim())

  if (sentences.length === 0) {
    return '无法生成摘要，请输入有效的文本'
  }

  // 取前几个句子作为摘要
  let summary = ''
  let currentLength = 0

  for (const sentence of sentences) {
    if (currentLength + sentence.length > length) {
      break
    }
    summary += sentence + '。'
    currentLength += sentence.length + 1
  }

  if (summary) {
    return summary
  }

  // 如果文本太短，直接返回
  return text.substring(0, length) + '...'
}

// 复制结果
const copyResult = () => {
  if (!summaryText.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }

  navigator.clipboard.writeText(summaryText.value)
    .then(() => {
      ElMessage.success('摘要已复制到剪贴板')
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
  summaryText.value = ''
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

.settings-section {
  margin-bottom: 30px;
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.setting-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.summary-container {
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

.text-input,
.text-output {
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
}

.action-buttons {
  display: flex;
  justify-content: center;
  margin: 10px 0;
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
}
</style>