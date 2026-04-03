<template>
  <div class="tool-container">
    <h2 class="tool-title">情感分析工具</h2>
    <div class="tool-description">
      输入一段文本，分析其情感倾向，判断是积极、消极还是中性。
    </div>

    <div class="tool-content">
      <!-- 文本输入输出 -->
      <div class="analyzer-container">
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
            placeholder="请输入要分析情感的文本..."
            class="text-input"
          />
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="analyzeSentiment" :loading="loading" :disabled="loading || !inputText.trim()">
            分析情感
          </el-button>
        </div>

        <div v-if="result" class="output-section">
          <div class="section-header">
            <span>分析结果</span>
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
            <div class="sentiment-score">
              <span class="score-label">情感得分：</span>
              <span class="score-value" :class="getScoreClass(result.score)">{{ result.score.toFixed(2) }}</span>
            </div>

            <div class="sentiment-label">
              <span class="label-text">情感倾向：</span>
              <el-tag :type="getSentimentType(result.sentiment)">
                {{ result.sentiment }}
              </el-tag>
            </div>

            <div class="sentiment-confidence">
              <span class="confidence-label">置信度：</span>
              <el-progress
                :percentage="result.confidence * 100"
                :color="getConfidenceColor(result.confidence)"
                :stroke-width="15"
              />
              <span class="confidence-value">{{ (result.confidence * 100).toFixed(1) }}%</span>
            </div>

            <div class="sentiment-analysis">
              <span class="analysis-label">分析结果：</span>
              <p class="analysis-text">{{ result.analysis }}</p>
            </div>
          </div>
        </div>
        <div v-else class="output-section">
          <div class="section-header">
            <span>分析结果</span>
          </div>
          <div class="no-result">
            请输入文本并点击分析情感按钮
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
  score: number
  sentiment: string
  confidence: number
  analysis: string
} | null>(null)

// 分析情感
const analyzeSentiment = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要分析情感的文本')
    return
  }

  loading.value = true

  // 模拟情感分析过程
  setTimeout(() => {
    result.value = simulateSentimentAnalysis(inputText.value)
    loading.value = false
    ElMessage.success('情感分析完成')
  }, 1000)
}

// 模拟情感分析
const simulateSentimentAnalysis = (text: string): {
  score: number
  sentiment: string
  confidence: number
  analysis: string
} => {
  // 简单的模拟情感分析逻辑
  const positiveWords = ['好', '优秀', '棒', '喜欢', '满意', '高兴', '快乐', '开心', '美好', '精彩']
  const negativeWords = ['坏', '糟糕', '差', '讨厌', '不满', '生气', '难过', '伤心', '痛苦', '失望']

  let score = 0
  let positiveCount = 0
  let negativeCount = 0

  // 统计情感词汇
  positiveWords.forEach(word => {
    const regex = new RegExp(word, 'gi')
    const matches = text.match(regex)
    if (matches) {
      positiveCount += matches.length
      score += matches.length
    }
  })

  negativeWords.forEach(word => {
    const regex = new RegExp(word, 'gi')
    const matches = text.match(regex)
    if (matches) {
      negativeCount += matches.length
      score -= matches.length
    }
  })

  // 计算情感得分和置信度
  const totalEmotionWords = positiveCount + negativeCount
  const confidence = totalEmotionWords > 0 ? Math.min(totalEmotionWords / 10, 0.95) : 0.5

  let sentiment: string
  if (score > 0) {
    sentiment = '积极'
  } else if (score < 0) {
    sentiment = '消极'
  } else {
    sentiment = '中性'
  }

  // 生成分析结果
  let analysis = ''
  if (sentiment === '积极') {
    analysis = '文本表达了积极的情感，包含较多正面词汇，整体情绪偏向乐观。'
  } else if (sentiment === '消极') {
    analysis = '文本表达了消极的情感，包含较多负面词汇，整体情绪偏向悲观。'
  } else {
    analysis = '文本情感较为中性，没有明显的情绪倾向。'
  }

  return {
    score: score,
    sentiment: sentiment,
    confidence: confidence,
    analysis: analysis
  }
}

// 获取得分样式类
const getScoreClass = (score: number): string => {
  if (score > 0) return 'positive-score'
  if (score < 0) return 'negative-score'
  return 'neutral-score'
}

// 获取情感类型标签类型
const getSentimentType = (sentiment: string): string => {
  switch (sentiment) {
    case '积极': return 'success'
    case '消极': return 'danger'
    case '中性': return 'info'
    default: return 'info'
  }
}

// 获取置信度颜色
const getConfidenceColor = (confidence: number): string => {
  if (confidence > 0.8) return '#67c23a'
  if (confidence > 0.6) return '#e6a23c'
  return '#909399'
}

// 复制结果
const copyResult = () => {
  if (!result.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }

  const resultText = `情感得分: ${result.value.score.toFixed(2)}\n情感倾向: ${result.value.sentiment}\n置信度: ${(result.value.confidence * 100).toFixed(1)}%\n分析结果: ${result.value.analysis}`

  navigator.clipboard.writeText(resultText)
    .then(() => {
      ElMessage.success('分析结果已复制到剪贴板')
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

.analyzer-container {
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

.sentiment-score {
  display: flex;
  align-items: center;
  gap: 10px;
}

.score-label {
  font-weight: 500;
  color: #333;
}

.score-value {
  font-size: 18px;
  font-weight: bold;
}

.positive-score {
  color: #67c23a;
}

.negative-score {
  color: #f56c6c;
}

.neutral-score {
  color: #909399;
}

.sentiment-label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.label-text {
  font-weight: 500;
  color: #333;
}

.sentiment-confidence {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.confidence-label {
  font-weight: 500;
  color: #333;
}

.confidence-value {
  align-self: flex-end;
  margin-top: -20px;
  font-size: 12px;
  color: #909399;
}

.sentiment-analysis {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.analysis-label {
  font-weight: 500;
  color: #333;
}

.analysis-text {
  margin: 0;
  line-height: 1.5;
  color: #666;
  text-align: justify;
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

  .confidence-value {
    margin-top: -15px;
  }
}
</style>