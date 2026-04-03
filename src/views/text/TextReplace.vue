<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const findText = ref('')
const replaceText = ref('')
const useRegex = ref(false)
const caseSensitive = ref(false)
const result = ref('')

// 统计信息
const statistics = computed(() => {
  if (!inputText.value || !findText.value) {
    return { count: 0, originalLength: inputText.value.length, resultLength: 0 }
  }

  let count = 0
  let searchText = findText.value
  let text = inputText.value

  if (!caseSensitive.value) {
    text = text.toLowerCase()
    searchText = searchText.toLowerCase()
  }

  if (useRegex.value) {
    try {
      const regex = new RegExp(searchText, caseSensitive.value ? '' : 'i')
      const matches = inputText.value.match(regex)
      count = matches ? matches.length : 0
    } catch (error) {
      count = 0
    }
  } else {
    let pos = 0
    while ((pos = text.indexOf(searchText, pos)) !== -1) {
      count++
      pos += searchText.length
    }
  }

  return {
    count,
    originalLength: inputText.value.length,
    resultLength: result.value.length
  }
})

// 替换函数
const replaceTextContent = () => {
  if (!inputText.value) {
    result.value = ''
    return
  }

  if (!findText.value) {
    result.value = inputText.value
    return
  }

  let replaced = inputText.value

  try {
    if (useRegex.value) {
      const regex = new RegExp(findText.value, caseSensitive.value ? '' : 'i')
      replaced = replaced.replace(regex, replaceText.value)
    } else {
      const searchText = findText.value
      if (caseSensitive.value) {
        replaced = replaced.split(searchText).join(replaceText.value)
      } else {
        const regex = new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
        replaced = replaced.replace(regex, replaceText.value)
      }
    }
  } catch (error) {
    ElMessage.error('正则表达式错误')
    replaced = inputText.value
  }

  result.value = replaced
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
  findText.value = ''
  replaceText.value = ''
  result.value = ''
}

// 预设示例
const loadExample = () => {
  inputText.value = 'Hello, World!\nHello, World!\nHello, World!'
  findText.value = 'Hello'
  replaceText.value = 'Hi'
  replaceTextContent()
}

// 实时替换
watch([inputText, findText, replaceText, useRegex, caseSensitive], replaceTextContent)
</script>

<template>
  <div class="text-replace">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔄</span>
        文本替换
      </h1>
      <p class="tool-description">批量替换文本中的内容</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <el-checkbox v-model="useRegex">
              使用正则表达式
            </el-checkbox>
          </div>
          <div class="option-item">
            <el-checkbox v-model="caseSensitive">
              区分大小写
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- 查找替换设置 -->
      <div class="find-replace-section">
        <div class="find-replace-grid">
          <div class="find-replace-item">
            <label class="find-replace-label">查找：</label>
            <el-input
              v-model="findText"
              placeholder="请输入要查找的内容..."
              size="large"
            />
          </div>
          <div class="find-replace-item">
            <label class="find-replace-label">替换为：</label>
            <el-input
              v-model="replaceText"
              placeholder="请输入要替换的内容..."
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
          placeholder="请输入要处理的文本..."
          resize="vertical"
        />
      </div>

      <!-- 统计信息 -->
      <div class="stats-section">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ statistics.count }}</div>
            <div class="stat-label">替换次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.originalLength }}</div>
            <div class="stat-label">原始长度</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ statistics.resultLength }}</div>
            <div class="stat-label">结果长度</div>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>替换结果</h3>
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
          placeholder="替换结果将显示在这里..."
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
      <el-button type="primary" @click="replaceTextContent">
        <el-icon><Refresh /></el-icon>
        重新替换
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
        <li>输入要查找的内容和替换的内容</li>
        <li>勾选"使用正则表达式"可以使用正则表达式进行查找</li>
        <li>勾选"区分大小写"可以区分大小写进行查找</li>
        <li>支持实时替换，输入变化时自动更新结果</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-replace {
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
  align-items: center;
}

.find-replace-section {
  margin-bottom: 24px;
}

.find-replace-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.find-replace-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.find-replace-label {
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
  .text-replace {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .find-replace-grid {
    grid-template-columns: 1fr;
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