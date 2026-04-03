<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const formatMode = ref('trim') // 'trim' | 'uppercase' | 'lowercase' | 'capitalize' | 'titlecase'
const result = ref('')

// 格式化函数
const formatText = () => {
  if (!inputText.value) {
    result.value = ''
    return
  }

  let formatted = inputText.value

  switch (formatMode.value) {
    case 'trim':
      // 去除多余空格和换行
      formatted = formatted
        .replace(/\s+/g, ' ') // 多个空格替换为单个空格
        .replace(/^\s+|\s+$/g, '') // 去除首尾空格
        .replace(/\s*\n\s*/g, '\n') // 去除行首行尾空格
      break
    case 'uppercase':
      formatted = formatted.toUpperCase()
      break
    case 'lowercase':
      formatted = formatted.toLowerCase()
      break
    case 'capitalize':
      // 首字母大写
      formatted = formatted
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ')
      break
    case 'titlecase':
      // 标题格式（每个单词首字母大写）
      formatted = formatted
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ')
      break
  }

  result.value = formatted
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
  inputText.value = '  hello   world  \n  THIS IS A TEST  \n  how are you doing?  '
  formatMode.value = 'trim'
  formatText()
}

// 实时格式化
watch([inputText, formatMode], formatText)
</script>

<template>
  <div class="text-format">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">✨</span>
        文本格式化
      </h1>
      <p class="tool-description">格式化文本内容</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">格式化方式：</label>
            <el-select v-model="formatMode" size="large">
              <el-option label="去除多余空格" value="trim" />
              <el-option label="全部大写" value="uppercase" />
              <el-option label="全部小写" value="lowercase" />
              <el-option label="首字母大写" value="capitalize" />
              <el-option label="标题格式" value="titlecase" />
            </el-select>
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
          placeholder="请输入要格式化的文本..."
          resize="vertical"
        />
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>格式化结果</h3>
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
          placeholder="格式化结果将显示在这里..."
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
      <el-button type="primary" @click="formatText">
        <el-icon><Refresh /></el-icon>
        重新格式化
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
        <li>去除多余空格：去除文本中的多余空格和换行</li>
        <li>全部大写：将文本转换为全大写</li>
        <li>全部小写：将文本转换为全小写</li>
        <li>首字母大写：将文本首字母大写</li>
        <li>标题格式：将每个单词的首字母大写</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-format {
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
  grid-template-columns: 1fr;
  gap: 16px;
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
  .text-format {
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