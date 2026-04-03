<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')

// 统计结果
const statistics = computed(() => {
  const text = inputText.value

  // 总字数（按中文计算，英文单词算一个字）
  const totalWords = text.length

  // 字符数（包括空格）
  const totalCharsWithSpaces = text.length

  // 字符数（不包括空格）
  const totalCharsWithoutSpaces = text.replace(/\s/g, '').length

  // 行数
  const lines = text.split('\n')
  const totalLines = lines.length

  // 段落数
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0)
  const totalParagraphs = paragraphs.length

  // 单词数（英文）
  const words = text.match(/\b\w+\b/g)
  const totalWordsEnglish = words ? words.length : 0

  // 句子数
  const sentences = text.match(/[.!?]+/g)
  const totalSentences = sentences ? sentences.length : 0

  // 平均每行字符数
  const avgCharsPerLine = totalCharsWithSpaces > 0 ? Math.round(totalCharsWithSpaces / totalLines) : 0

  return {
    totalWords,
    totalCharsWithSpaces,
    totalCharsWithoutSpaces,
    totalLines,
    totalParagraphs,
    totalWordsEnglish,
    totalSentences,
    avgCharsPerLine
  }
})

// 复制统计结果
const copyStatistics = async () => {
  if (!inputText.value) {
    ElMessage.warning('没有统计结果可复制')
    return
  }

  try {
    const stats = statistics.value
    const text = `文本统计结果：
总字数：${stats.totalWords}
字符数（含空格）：${stats.totalCharsWithSpaces}
字符数（不含空格）：${stats.totalCharsWithoutSpaces}
行数：${stats.totalLines}
段落数：${stats.totalParagraphs}
单词数（英文）：${stats.totalWordsEnglish}
句子数：${stats.totalSentences}
平均每行字符数：${stats.avgCharsPerLine}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  inputText.value = ''
}

// 预设示例
const loadExample = () => {
  inputText.value = 'Hello, World!\n这是一个测试文本。\n\nThis is a test paragraph.\n包含中英文混合内容。'
}
</script>

<template>
  <div class="text-statistics">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📈</span>
        文本统计
      </h1>
      <p class="tool-description">统计文本的各种指标</p>
    </div>

    <div class="tool-content">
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
          :rows="8"
          placeholder="请输入要统计的文本..."
          resize="vertical"
        />
      </div>

      <!-- 统计结果 -->
      <div class="result-section">
        <div class="section-header">
          <h3>统计结果</h3>
          <el-button type="success" size="small" @click="copyStatistics" :disabled="!inputText">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalWords }}</div>
            <div class="stat-label">总字数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalCharsWithSpaces }}</div>
            <div class="stat-label">字符数（含空格）</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalCharsWithoutSpaces }}</div>
            <div class="stat-label">字符数（不含空格）</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalLines }}</div>
            <div class="stat-label">行数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalParagraphs }}</div>
            <div class="stat-label">段落数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalWordsEnglish }}</div>
            <div class="stat-label">单词数（英文）</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.totalSentences }}</div>
            <div class="stat-label">句子数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.avgCharsPerLine }}</div>
            <div class="stat-label">平均每行字符数</div>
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
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>统计说明</h3>
      <ul class="info-list">
        <li>总字数：按字符数计算</li>
        <li>字符数（含空格）：包括所有空格和换行符</li>
        <li>字符数（不含空格）：不包括空格和换行符</li>
        <li>行数：按换行符计算</li>
        <li>段落数：按空行分隔计算</li>
        <li>单词数（英文）：按英文单词边界计算</li>
        <li>句子数：按句号、感叹号、问号计算</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-statistics {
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

.input-section,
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
  line-height: 1.4;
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
  .text-statistics {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>