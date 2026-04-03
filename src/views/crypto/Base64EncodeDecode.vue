<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const mode = ref('encode') // 'encode' or 'decode'
const result = ref('')

// Base64编码
const base64Encode = (str: string): string => {
  try {
    return btoa(unescape(encodeURIComponent(str)))
  } catch (error) {
    ElMessage.error('编码失败')
    return ''
  }
}

// Base64解码
const base64Decode = (str: string): string => {
  try {
    return decodeURIComponent(escape(atob(str)))
  } catch (error) {
    ElMessage.error('解码失败，请检查输入格式')
    return ''
  }
}

// 计算结果
const calculateResult = () => {
  if (!inputText.value) {
    result.value = ''
    return
  }

  if (mode.value === 'encode') {
    result.value = base64Encode(inputText.value)
  } else {
    result.value = base64Decode(inputText.value)
  }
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

// 切换模式
const switchMode = () => {
  mode.value = mode.value === 'encode' ? 'decode' : 'encode'
  calculateResult()
}

// 实时计算
watch([inputText, mode], calculateResult)

// 预设示例
const loadExample = () => {
  if (mode.value === 'encode') {
    inputText.value = 'Hello, World!'
  } else {
    inputText.value = 'SGVsbG8sIFdvcmxkIQ=='
  }
}
</script>

<template>
  <div class="base64-encode-decode">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔑</span>
        Base64编解码
      </h1>
      <p class="tool-description">Base64编码与解码工具</p>
    </div>

    <div class="tool-content">
      <!-- 模式切换 -->
      <div class="mode-section">
        <el-radio-group v-model="mode" @change="switchMode">
          <el-radio-button label="encode">编码</el-radio-button>
          <el-radio-button label="decode">解码</el-radio-button>
        </el-radio-group>
      </div>

      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>{{ mode === 'encode' ? '输入文本' : '输入Base64' }}</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>
        <el-input
          v-model="inputText"
          type="textarea"
          :rows="4"
          :placeholder="mode === 'encode' ? '请输入要编码的文本...' : '请输入要解码的Base64...'"
          resize="vertical"
        />
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>{{ mode === 'encode' ? 'Base64结果' : '解码结果' }}</h3>
          <el-button type="success" size="small" @click="copyResult" :disabled="!result">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <el-input
          v-model="result"
          readonly
          :placeholder="mode === 'encode' ? 'Base64结果将显示在这里...' : '解码结果将显示在这里...'"
          class="result-input"
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="calculateResult">
        <el-icon><Refresh /></el-icon>
        重新计算
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>Base64介绍</h3>
      <ul class="info-list">
        <li>Base64是一种编码方式，将二进制数据转换为可打印字符</li>
        <li>常用于URL参数、Cookie、数据传输等场景</li>
        <li>编码后的数据长度会增加约33%</li>
        <li>Base64不是加密算法，只是一种编码方式</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.base64-encode-decode {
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

.mode-section {
  margin-bottom: 24px;
  text-align: center;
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
  .base64-encode-decode {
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