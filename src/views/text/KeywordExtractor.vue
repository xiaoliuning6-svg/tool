<template>
  <div class="tool-container">
    <h2 class="tool-title">关键词提取工具</h2>
    <div class="tool-description">
      输入一段文本，自动提取其中的关键词，帮助您快速了解文本的核心内容。
    </div>

    <div class="tool-content">
      <!-- 提取设置 -->
      <div class="settings-section">
        <el-form label-position="top">
          <el-form-item label="关键词数量">
            <el-slider
              v-model="keywordCount"
              :min="5"
              :max="50"
              :step="5"
              show-input
              input-size="small"
            />
            <div class="setting-hint">
              设置提取的关键词数量（{{ keywordCount }}个）
            </div>
          </el-form-item>
        </el-form>
      </div>

      <!-- 文本输入输出 -->
      <div class="extractor-container">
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
            placeholder="请输入要提取关键词的文本..."
            class="text-input"
          />
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="extractKeywords" :loading="loading" :disabled="loading || !inputText.trim()">
            提取关键词
          </el-button>
        </div>

        <div class="output-section">
          <div class="section-header">
            <span>提取结果</span>
            <div class="output-actions">
              <el-button type="text" size="small" @click="copyResult" :disabled="keywords.length === 0">
                复制
              </el-button>
              <el-button type="text" size="small" @click="clearOutput" :disabled="keywords.length === 0">
                清空
              </el-button>
            </div>
          </div>

          <div v-if="keywords.length > 0" class="keywords-container">
            <el-tag
              v-for="(keyword, index) in keywords"
              :key="index"
              :type="getTagType(index)"
              effect="plain"
              class="keyword-tag"
            >
              {{ keyword }}
            </el-tag>
          </div>
          <div v-else class="no-result">
            请输入文本并点击提取关键词按钮
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const inputText = ref('')
const keywords = ref<string[]>([])
const keywordCount = ref(10)
const loading = ref(false)

// 提取关键词
const extractKeywords = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要提取关键词的文本')
    return
  }

  loading.value = true

  // 模拟关键词提取过程
  setTimeout(() => {
    keywords.value = simulateKeywordExtraction(inputText.value, keywordCount.value)
    loading.value = false
    ElMessage.success(`成功提取 ${keywords.value.length} 个关键词`)
  }, 1000)
}

// 模拟关键词提取
const simulateKeywordExtraction = (text: string, count: number): string[] => {
  // 简单的模拟关键词提取逻辑
  const commonWords = ['的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']

  // 简单分词（按空格和标点符号）
  const words = text
    .replace(/[.,?!；，。？！]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 1 && !commonWords.includes(word))

  // 统计词频
  const wordCount: Record<string, number> = {}
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1
  })

  // 按词频排序并返回前N个
  return Object.entries(wordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([word]) => word)
}

// 获取标签类型
const getTagType = (index: number): string => {
  const types = ['primary', 'success', 'warning', 'danger', 'info']
  return types[Math.abs(index) % types.length] || 'info'
}

// 复制结果
const copyResult = () => {
  if (keywords.value.length === 0) {
    ElMessage.warning('没有可复制的内容')
    return
  }

  const result = keywords.value.join('、')
  navigator.clipboard.writeText(result)
    .then(() => {
      ElMessage.success('关键词已复制到剪贴板')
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
  keywords.value = []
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

.extractor-container {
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

.keywords-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 0;
}

.keyword-tag {
  margin-bottom: 8px;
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

  .keywords-container {
    justify-content: center;
  }
}
</style>