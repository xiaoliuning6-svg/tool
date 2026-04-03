<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const encodeMode = ref('utf8') // 'utf8' | 'base64' | 'url' | 'html'
const result = ref('')

// 编码转换函数
const convertEncoding = () => {
  if (!inputText.value) {
    result.value = ''
    return
  }

  let converted = ''

  try {
    switch (encodeMode.value) {
      case 'utf8':
        // UTF-8编码（默认）
        converted = inputText.value
        break
      case 'base64':
        // Base64编码
        converted = btoa(unescape(encodeURIComponent(inputText.value)))
        break
      case 'url':
        // URL编码
        converted = encodeURIComponent(inputText.value)
        break
      case 'html':
        // HTML实体编码
        converted = inputText.value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#039;')
        break
    }
  } catch (error) {
    ElMessage.error('编码转换失败')
    converted = ''
  }

  result.value = converted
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
  inputText.value = 'Hello, 世界！'
  encodeMode.value = 'base64'
  convertEncoding()
}

// 实时转换
watch([inputText, encodeMode], convertEncoding)
</script>

<template>
  <div class="text-encoding">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔤</span>
        文本编码转换
      </h1>
      <p class="tool-description">不同编码间的转换</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">编码方式：</label>
            <el-select v-model="encodeMode" size="large">
              <el-option label="UTF-8" value="utf8" />
              <el-option label="Base64" value="base64" />
              <el-option label="URL编码" value="url" />
              <el-option label="HTML实体" value="html" />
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
          placeholder="请输入要转换的文本..."
          resize="vertical"
        />
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>转换结果</h3>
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
          placeholder="转换结果将显示在这里..."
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
      <el-button type="primary" @click="convertEncoding">
        <el-icon><Refresh /></el-icon>
        重新转换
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
        <li>UTF-8：默认编码格式</li>
        <li>Base64：将文本转换为Base64编码</li>
        <li>URL编码：将文本转换为URL安全的编码</li>
        <li>HTML实体：将特殊字符转换为HTML实体</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.text-encoding {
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
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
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
  .text-encoding {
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