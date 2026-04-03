<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const deduplicateMode = ref('line') // 'line' | 'word' | 'paragraph'
const caseSensitive = ref(false)
const result = ref('')

// 统计信息
const statistics = computed(() => {
  const originalLines = inputText.value.split('\n').length
  const originalWords = inputText.value.match(/\b\w+\b/g)?.length || 0
  const originalChars = inputText.value.length

  const resultLines = result.value.split('\n').length
  const resultWords = result.value.match(/\b\w+\b/g)?.length || 0
  const resultChars = result.value.length

  const removedLines = originalLines - resultLines
  const removedWords = originalWords - resultWords
  const removedChars = originalChars - resultChars

  return {
    original: { lines: originalLines, words: originalWords, chars: originalChars },
    result: { lines: resultLines, words: resultWords, chars: resultChars },
    removed: { lines: removedLines, words: removedWords, chars: removedChars }
  }
})

// 去重函数
const deduplicateText = () => {
  if (!inputText.value) {
    result.value = ''
    return
  }

  let deduplicated = ''

  switch (deduplicateMode.value) {
    case 'line':
      deduplicated = deduplicateByLine(inputText.value)
      break
    case 'word':
      deduplicated = deduplicateByWord(inputText.value)
      break
    case 'paragraph':
      deduplicated = deduplicateByParagraph(inputText.value)
      break
  }

  result.value = deduplicated
}

// 按行去重
const deduplicateByLine = (text: string): string => {
  const lines = text.split('\n')
  const seen = new Set<string>()

  return lines
    .filter(line => {
      const key = caseSensitive.value ? line : line.toLowerCase()
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
    .join('\n')
}

// 按单词去重
const deduplicateByWord = (text: string): string => {
  const words = text.match(/\b\w+\b/g) || []
  const seen = new Set<string>()

  return words
    .filter(word => {
      const key = caseSensitive.value ? word : word.toLowerCase()
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
    .join(' ')
}

// 按段落去重
const deduplicateByParagraph = (text: string): string => {
  const paragraphs = text.split(/\n\s*\n/)
  const seen = new Set<string>()

  return paragraphs
    .filter(paragraph => {
      const key = caseSensitive.value ? paragraph : paragraph.toLowerCase()
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
    .join('\n\n')
}

// 复制结果
const copyResult = async () => {
  if (!result.value) {
    ElMessage.warning('没有结果可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(result.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  inputText.value = ''
  result.value = ''
}

// 预设示例
const loadExample = () => {
  inputText.value = 'Hello\nWorld\nHello\nHello\nWorld\nThis is a test\nThis is a test'
  deduplicateText()
}

// 实时去重
watch([inputText, deduplicateMode, caseSensitive], deduplicateText)
</script>

<template>
  <div class="text-deduplicate">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔍</span>
        文本去重
      </h1>
      <p class="tool-description">去除文本中的重复内容</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">去重方式：</label>
            <el-select v-model="deduplicateMode" size="large">
              <el-option label="按行去重" value="line" />
              <el-option label="按单词去重" value="word" />
              <el-option label="按段落去重" value="paragraph" />
            </el-select>
          </div>
          <div class="option-item">
            <el-checkbox v-model="caseSensitive">
              区分大小写
            </el-checkbox>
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
          placeholder="请输入要去重的文本..."
          resize="vertical"
        />
      </div>

      <!-- 统计信息 -->
      <div class="stats-section">
        <div class="stats-grid">
          <div class="stat-group">
            <div class="stat-label">原始</div>
            <div class="stat-item">行数: {{ statistics.original.lines }}</div>
            <div class="stat-item">单词: {{ statistics.original.words }}</div>
            <div class="stat-item">字符: {{ statistics.original.chars }}</div>
          </div>
          <div class="stat-group">
            <div class="stat-label">去重后</div>
            <div class="stat-item">行数: {{ statistics.result.lines }}</div>
            <div class="stat-item">单词: {{ statistics.result.words }}</div>
            <div class="stat-item">字符: {{ statistics.result.chars }}</div>
          </div>
          <div class="stat-group">
            <div class="stat-label">移除</div>
            <div class="stat-item">行数: {{ statistics.removed.lines }}</div>
            <div class="stat-item">单词: {{ statistics.removed.words }}</div>
            <div class="stat-item">字符: {{ statistics.removed.chars }}</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>去重结果</h3>
          <el-button type="success" size="small" @click="copyResult" :disabled="!result">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <el-input
          v-model="result"
          type="textarea"
          :rows="6"
          readonly
          placeholder="去重结果将显示在这里..."
          resize="vertical"
          class="result-input"
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="loadExample">
        <el-icon><Document /></el-icon>
        加载示例
      </el-button>
      <el-button type="primary" @click="deduplicateText">
        <el-icon><Refresh /></el-icon>
        重新去重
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
        <li>按行去重：去除重复的行</li>
        <li>按单词去重：去除重复的单词</li>
        <li>按段落去重：去除重复的段落</li>
        <li>区分大小写：勾选后会区分大小写进行去重</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-deduplicate {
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
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.stat-group {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
}

.stat-label {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 8px;
  text-align: center;
}

.stat-item {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
}

.result-input {
  background: #f8fafc;
  border-color: #e2e8f0;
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
  .text-deduplicate {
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