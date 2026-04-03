<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const uploadedFile = ref<File | null>(null)
const targetFormat = ref<'csv' | 'json'>('csv')
const isConverting = ref(false)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  const validTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.xlsx',
    '.xls'
  ]

  if (!validTypes.some(type => file.name.endsWith(type) || file.type.includes(type))) {
    ElMessage.error('请上传Excel文件')
    return
  }

  uploadedFile.value = file
  ElMessage.success('文件上传成功')
}

const convertFile = async () => {
  if (!uploadedFile.value) {
    ElMessage.warning('请先上传Excel文件')
    return
  }

  isConverting.value = true

  // 模拟转换过程
  setTimeout(() => {
    isConverting.value = false
    ElMessage.success(`转换完成（演示模式）`)

    const extension = targetFormat.value
    const link = document.createElement('a')
    link.download = uploadedFile.value!.name.replace(/\.xlsx?$/, `.${extension}`)
    link.href = '#'
    link.click()
  }, 2000)
}

const clearAll = () => {
  uploadedFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  ElMessage.success('已清空')
}

const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<template>
  <div class="excel-converter">
    <input
      ref="fileInput"
      type="file"
      accept=".xlsx,.xls"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <el-button type="primary" @click="triggerFileInput">
        <el-icon><Upload /></el-icon>
        选择Excel文件
      </el-button>

      <div class="toolbar-right">
        <el-radio-group v-model="targetFormat">
          <el-radio-button label="csv">CSV</el-radio-button>
          <el-radio-button label="json">JSON</el-radio-button>
        </el-radio-group>

        <el-button :disabled="!uploadedFile || isConverting" type="success" @click="convertFile">
          <el-icon><Document /></el-icon>
          {{ isConverting ? '转换中...' : '开始转换' }}
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!uploadedFile" class="upload-placeholder">
        <el-icon :size="48"><Document /></el-icon>
        <p>点击上传Excel文件</p>
        <p class="upload-hint">支持 .xlsx, .xls 格式</p>
      </div>
      <div v-else class="file-info">
        <el-icon :size="32" class="file-icon"><Document /></el-icon>
        <div class="file-details">
          <p class="file-name">{{ uploadedFile.name }}</p>
          <p class="file-size">{{ formatSize(uploadedFile.size) }}</p>
        </div>
      </div>
    </div>

    <div class="info-panel">
      <h3>📋 使用说明</h3>
      <ul>
        <li>支持将Excel文件转换为CSV或JSON格式</li>
        <li>CSV格式适合在表格软件中打开</li>
        <li>JSON格式适合程序处理和数据交换</li>
        <li>多工作表的Excel将只转换第一个工作表</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.excel-converter {
  max-width: 800px;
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
}

.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 12px;
  padding: 60px 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
  margin-bottom: 24px;
}

.upload-area:hover {
  border-color: #1a73e8;
  background: #f5f7fa;
}

.upload-placeholder {
  color: #909399;
}

.upload-placeholder p {
  margin: 8px 0 0;
  font-size: 16px;
}

.upload-hint {
  font-size: 13px !important;
  color: #c0c4cc;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border-radius: 8px;
}

.file-icon {
  color: #67c23a;
}

.file-details {
  text-align: left;
}

.file-name {
  font-weight: 500;
  color: #303133;
  margin: 0 0 4px;
}

.file-size {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

.info-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.info-panel h3 {
  margin: 0 0 16px;
  color: #303133;
}

.info-panel ul {
  margin: 0;
  padding-left: 20px;
  color: #606266;
  line-height: 2;
}

.info-panel li {
  margin-bottom: 8px;
}
</style>
