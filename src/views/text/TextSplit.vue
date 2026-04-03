<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const splitMode = ref('line') // 'line' | 'space' | 'comma' | 'custom'
const customSeparator = ref(',')
const result = ref<string[]>([])

// 统计信息
const statistics = computed(() => {
  return {
    originalLength: inputText.value.length,
    splitCount: result.value.length,
    averageLength: result.value.length > 0 ? Math.round(result.value.reduce((sum, item) => sum + item.length, 0) / result.value.length) : 0
  }
})

// 分割函数
const splitText = () => {
  if (!inputText.value) {
    result.value = []
    return
  }

  let splitResult: string[] = []

  switch (splitMode.value) {
    case 'line':
      splitResult = inputText.value.split('\n').filter(item => item.trim().length > 0)
      break
    case 'space':
      splitResult = inputText.value.split(/\s+/).filter(item => item.trim().length > 0)
      break
    case 'comma':
      splitResult = inputText.value.split(/[,，]/).filter(item => item.trim().length > 0)
      break
    case 'custom':
      if (customSeparator.value) {
        splitResult = inputText.value.split(customSeparator.value).filter(item => item.trim().length > 0)
      } else {
        splitResult = [inputText.value]
      }
      break
  }

  result.value = splitResult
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
  inputText.value = 'Apple,Banana,Cherry,Date\nElderberry,Fig,Grape,Honeydew'
  splitMode.value = 'comma'
  splitText()
}

// 实时分割
watch([inputText, splitMode, customSeparator], splitText)
</script>

<template>
  <div class="text-split">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">✂️</span>
        文本分割
      </h1>
      <p class="tool-description">按指定规则分割文本</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">分割方式：</label>
            <el-select v-model="splitMode" size="large">
              <el-option label="按换行符" value="line" />
              <el-option label="按空格" value="space" />
              <el-option label="按逗号" value="comma" />
              <el-option label="自定义" value="custom" />
            </el-select>
          </div>
          <div class="option-item" v-if="splitMode === 'custom'">
            <label class="option-label">自定义分隔符：</label>
            <el-input
              v-model="customSeparator"
              placeholder="请输入分隔符..."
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
          placeholder="请输入要分割的文本..."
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
            <div class="stat-value">{{ statistics.splitCount }}</div>
            <div class="stat-label">分割数量</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.averageLength }}</div>
            <div class="stat-label">平均长度</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>分割结果</h3>
          <el-button type="success" size="small" @click="copyResult" :disabled="result.length === 0">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="result-container">
          <div v-if="result.length === 0" class="no-result">
            输入文本以查看分割结果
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
      <el-button type="primary" @click="splitText">
        <el-icon><Refresh /></el-icon>
        重新分割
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
        <li>选择分割方式：按换行符、空格、逗号或自定义</li>
        <li>自定义分隔符可以是任意字符</li>
        <li>分割结果会自动过滤空项</li>
        <li>支持实时分割，输入变化时自动更新结果</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-split {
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
  .text-split {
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