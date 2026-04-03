<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const text1 = ref('')
const text2 = ref('')
const ignoreWhitespace = ref(false)
const showLineNumbers = ref(true)
const diffResult = ref<{ line: number; type: 'equal' | 'added' | 'removed' | 'modified'; content: string }[]>([])

// 文本对比函数
const compareTexts = () => {
  if (!text1.value || !text2.value) {
    diffResult.value = []
    return
  }

  let lines1 = text1.value.split('\n')
  let lines2 = text2.value.split('\n')

  // 忽略空白字符
  if (ignoreWhitespace.value) {
    lines1 = lines1.map(line => line.trim())
    lines2 = lines2.map(line => line.trim())
  }

  const result: { line: number; type: 'equal' | 'added' | 'removed' | 'modified'; content: string }[] = []
  const maxLines = Math.max(lines1.length, lines2.length)

  for (let i = 0; i < maxLines; i++) {
    const line1 = lines1[i] || ''
    const line2 = lines2[i] || ''

    if (line1 === line2) {
      result.push({ line: i + 1, type: 'equal', content: line1 })
    } else if (!line1) {
      result.push({ line: i + 1, type: 'added', content: line2 })
    } else if (!line2) {
      result.push({ line: i + 1, type: 'removed', content: line1 })
    } else {
      result.push({ line: i + 1, type: 'modified', content: `原: ${line1}\n新: ${line2}` })
    }
  }

  diffResult.value = result
}

// 复制差异结果
const copyDiffResult = async () => {
  if (diffResult.value.length === 0) {
    ElMessage.warning('没有差异结果可复制')
    return
  }

  try {
    const text = diffResult.value
      .map(item => {
        let prefix = ''
        switch (item.type) {
          case 'added':
            prefix = '+ '
            break
          case 'removed':
            prefix = '- '
            break
          case 'modified':
            prefix = '~ '
            break
          default:
            prefix = '  '
        }
        return `${prefix}${item.content}`
      })
      .join('\n')

    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  text1.value = ''
  text2.value = ''
  diffResult.value = []
}

// 预设示例
const loadExample = () => {
  text1.value = 'Hello, World!\nThis is a test.\nLine 3.\nLine 4.'
  text2.value = 'Hello, World!\nThis is an updated test.\nLine 3.\nLine 5.'
  compareTexts()
}

// 实时对比
watch([text1, text2, ignoreWhitespace], compareTexts)
</script>

<template>
  <div class="text-diff">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📊</span>
        文本对比
      </h1>
      <p class="tool-description">对比两个文本的差异</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <el-checkbox v-model="ignoreWhitespace">
              忽略空白字符
            </el-checkbox>
          </div>
          <div class="option-item">
            <el-checkbox v-model="showLineNumbers">
              显示行号
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- 文本输入区域 -->
      <div class="input-section">
        <div class="input-grid">
          <!-- 文本1 -->
          <div class="input-item">
            <div class="input-header">
              <h3>文本 1</h3>
            </div>
            <el-input
              v-model="text1"
              type="textarea"
              :rows="8"
              placeholder="请输入第一个文本..."
              resize="vertical"
            />
          </div>

          <!-- 文本2 -->
          <div class="input-item">
            <div class="input-header">
              <h3>文本 2</h3>
            </div>
            <el-input
              v-model="text2"
              type="textarea"
              :rows="8"
              placeholder="请输入第二个文本..."
              resize="vertical"
            />
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>差异结果</h3>
          <el-button type="success" size="small" @click="copyDiffResult" :disabled="diffResult.length === 0">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="diff-container">
          <div v-if="diffResult.length === 0" class="no-result">
            输入文本以查看差异
          </div>
          <div v-else class="diff-list">
            <div
              v-for="(item, index) in diffResult"
              :key="index"
              :class="['diff-item', item.type]"
            >
              <span v-if="showLineNumbers" class="line-number">{{ item.line }}</span>
              <span class="diff-content">{{ item.content }}</span>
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
      <el-button type="primary" @click="compareTexts">
        <el-icon><Refresh /></el-icon>
        重新对比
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
        <li>输入两个文本进行对比</li>
        <li>绿色表示新增内容</li>
        <li>红色表示删除内容</li>
        <li>黄色表示修改内容</li>
        <li>白色表示相同内容</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-diff {
  max-width: 1000px;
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

.input-section {
  margin-bottom: 24px;
}

.input-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.input-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-header {
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
}

.input-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  margin: 0;
}

.result-section {
  margin-top: 24px;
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

.diff-container {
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

.diff-list {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
}

.diff-item {
  display: flex;
  align-items: flex-start;
  padding: 8px 12px;
  border-bottom: 1px solid #e2e8f0;
}

.diff-item.equal {
  background: white;
}

.diff-item.added {
  background: #f0fdf4;
  border-left: 3px solid #22c55e;
}

.diff-item.removed {
  background: #fef2f2;
  border-left: 3px solid #ef4444;
}

.diff-item.modified {
  background: #fffbeb;
  border-left: 3px solid #eab308;
}

.line-number {
  width: 40px;
  text-align: right;
  color: #94a3b8;
  margin-right: 12px;
  font-size: 12px;
  flex-shrink: 0;
}

.diff-content {
  flex: 1;
  white-space: pre-wrap;
  word-break: break-all;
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
  .text-diff {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .input-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>