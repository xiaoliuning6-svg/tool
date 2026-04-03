<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const outputText = ref('')
const mode = ref<'encode' | 'decode'>('encode')

const process = () => {
  try {
    if (!inputText.value) {
      ElMessage.warning('请输入内容')
      return
    }

    if (mode.value === 'encode') {
      outputText.value = btoa(unescape(encodeURIComponent(inputText.value)))
    } else {
      outputText.value = decodeURIComponent(escape(atob(inputText.value)))
    }
    ElMessage.success(mode.value === 'encode' ? '编码成功' : '解码成功')
  } catch (error) {
    ElMessage.error('操作失败：' + (error as Error).message)
  }
}

const copyResult = async () => {
  if (!outputText.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(outputText.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}

const clearAll = () => {
  inputText.value = ''
  outputText.value = ''
  ElMessage.success('已清空')
}

const swapMode = () => {
  mode.value = mode.value === 'encode' ? 'decode' : 'encode'
  const temp = inputText.value
  inputText.value = outputText.value
  outputText.value = temp
}

const loadExample = () => {
  if (mode.value === 'encode') {
    inputText.value = 'Hello World! 你好世界！'
  } else {
    inputText.value = 'SGVsbG8gV29ybGQhIOS9oOWlvuS8lueggT8='
  }
}
</script>

<template>
  <div class="base64-codec">
    <div class="toolbar">
      <el-radio-group v-model="mode">
        <el-radio-button label="encode">编码</el-radio-button>
        <el-radio-button label="decode">解码</el-radio-button>
      </el-radio-group>

      <div class="toolbar-right">
        <el-button @click="loadExample">
          <el-icon><Document /></el-icon>
          示例
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="editor-container">
      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">
            {{ mode === 'encode' ? '📝 输入文本' : '📝 输入Base64' }}
          </span>
        </div>
        <el-input
          v-model="inputText"
          type="textarea"
          :rows="12"
          :placeholder="mode === 'encode' ? '请输入要编码的文本...' : '请输入要解码的Base64...'"
          class="text-input"
        />
      </div>

      <div class="swap-button">
        <el-button type="primary" circle @click="swapMode">
          <el-icon><Switch /></el-icon>
        </el-button>
      </div>

      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">
            {{ mode === 'encode' ? '📤 Base64编码结果' : '📤 解码结果' }}
          </span>
        </div>
        <el-input
          v-model="outputText"
          type="textarea"
          :rows="12"
          readonly
          :placeholder="mode === 'encode' ? 'Base64编码结果将显示在这里...' : '解码结果将显示在这里...'"
          class="text-output"
        />
      </div>
    </div>

    <div class="action-bar">
      <el-button type="primary" size="large" @click="process">
        <el-icon><ArrowRight /></el-icon>
        {{ mode === 'encode' ? '编码' : '解码' }}
      </el-button>
      <el-button type="info" size="large" @click="copyResult">
        <el-icon><CopyDocument /></el-icon>
        复制结果
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.base64-codec {
  max-width: 1200px;
  margin: 0 auto;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-right {
  display: flex;
  gap: 10px;
}

.editor-container {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 16px;
  align-items: center;
  margin-bottom: 20px;
}

.editor-panel {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.panel-header {
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #e4e7ed;
}

.panel-title {
  font-weight: 500;
  color: #303133;
}

.text-input :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  resize: none;
}

.text-output :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  resize: none;
  background: #f5f7fa;
}

.swap-button {
  display: flex;
  justify-content: center;
}

.swap-button .el-button {
  width: 48px;
  height: 48px;
  font-size: 20px;
}

.action-bar {
  display: flex;
  justify-content: center;
  gap: 16px;
}

@media (max-width: 768px) {
  .editor-container {
    grid-template-columns: 1fr;
  }

  .swap-button {
    order: -1;
  }

  .swap-button .el-button {
    transform: rotate(90deg);
  }
}
</style>
