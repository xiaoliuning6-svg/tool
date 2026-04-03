<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const inputJson = ref('')
const outputJson = ref('')
const indentSize = ref(2)

const formatJson = () => {
  try {
    if (!inputJson.value.trim()) {
      ElMessage.warning('请输入JSON内容')
      return
    }
    const parsed = JSON.parse(inputJson.value)
    outputJson.value = JSON.stringify(parsed, null, indentSize.value)
    ElMessage.success('格式化成功')
  } catch (error) {
    ElMessage.error('JSON格式错误：' + (error as Error).message)
  }
}

const compressJson = () => {
  try {
    if (!inputJson.value.trim()) {
      ElMessage.warning('请输入JSON内容')
      return
    }
    const parsed = JSON.parse(inputJson.value)
    outputJson.value = JSON.stringify(parsed)
    ElMessage.success('压缩成功')
  } catch (error) {
    ElMessage.error('JSON格式错误：' + (error as Error).message)
  }
}

const validateJson = () => {
  try {
    if (!inputJson.value.trim()) {
      ElMessage.warning('请输入JSON内容')
      return
    }
    JSON.parse(inputJson.value)
    ElMessage.success('JSON格式有效')
  } catch (error) {
    ElMessage.error('JSON格式错误：' + (error as Error).message)
  }
}

const copyResult = async () => {
  if (!outputJson.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(outputJson.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}

const clearAll = () => {
  inputJson.value = ''
  outputJson.value = ''
  ElMessage.success('已清空')
}

const loadExample = () => {
  inputJson.value = JSON.stringify({
    "name": "张三",
    "age": 28,
    "email": "zhangsan@example.com",
    "address": {
      "city": "北京",
      "street": "朝阳区"
    },
    "hobbies": ["读书", "旅游", "编程"]
  }, null, 2)
}
</script>

<template>
  <div class="json-formatter">
    <div class="toolbar">
      <el-button-group>
        <el-button type="primary" @click="formatJson">
          <el-icon><Magic /></el-icon>
          格式化
        </el-button>
        <el-button type="success" @click="compressJson">
          <el-icon><Compress /></el-icon>
          压缩
        </el-button>
        <el-button type="warning" @click="validateJson">
          <el-icon><Check /></el-icon>
          验证
        </el-button>
      </el-button-group>

      <div class="toolbar-right">
        <el-select v-model="indentSize" style="width: 100px">
          <el-option label="2空格" :value="2" />
          <el-option label="4空格" :value="4" />
          <el-option label="Tab" :value="1" />
        </el-select>

        <el-button @click="loadExample">
          <el-icon><Document /></el-icon>
          示例
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
        <el-button type="info" @click="copyResult">
          <el-icon><CopyDocument /></el-icon>
          复制结果
        </el-button>
      </div>
    </div>

    <div class="editor-container">
      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">📥 输入 JSON</span>
        </div>
        <el-input
          v-model="inputJson"
          type="textarea"
          :rows="20"
          placeholder="请输入JSON内容..."
          class="json-input"
        />
      </div>

      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">📤 输出结果</span>
        </div>
        <el-input
          v-model="outputJson"
          type="textarea"
          :rows="20"
          readonly
          placeholder="格式化后的JSON将显示在这里..."
          class="json-output"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.json-formatter {
  max-width: 1400px;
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
  align-items: center;
  flex-wrap: wrap;
}

.editor-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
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

.json-input :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
}

.json-output :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  background: #f5f7fa;
}

@media (max-width: 968px) {
  .editor-container {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-right {
    justify-content: center;
  }
}
</style>
