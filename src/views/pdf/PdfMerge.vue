<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const pdfFiles = ref<File[]>([])
const isProcessing = ref(false)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = Array.from(target.files || [])

  const pdfFilesList = files.filter(file => file.type === 'application/pdf')

  if (pdfFilesList.length === 0) {
    ElMessage.error('请上传PDF文件')
    return
  }

  pdfFiles.value.push(...pdfFilesList)
  ElMessage.success(`成功添加 ${pdfFilesList.length} 个文件`)
}

const removeFile = (index: number) => {
  pdfFiles.value.splice(index, 1)
}

const moveFile = (index: number, direction: 'up' | 'down') => {
  if (direction === 'up' && index > 0) {
    const temp = pdfFiles.value[index]
    if (temp && pdfFiles.value[index - 1]) {
      pdfFiles.value[index] = pdfFiles.value[index - 1] as any
      pdfFiles.value[index - 1] = temp as any
    }
  } else if (direction === 'down' && index < pdfFiles.value.length - 1) {
    const temp = pdfFiles.value[index]
    if (temp && pdfFiles.value[index + 1]) {
      pdfFiles.value[index] = pdfFiles.value[index + 1] as any
      pdfFiles.value[index + 1] = temp as any
    }
  }
}

const mergePdfs = async () => {
  if (pdfFiles.value.length < 2) {
    ElMessage.warning('请至少上传2个PDF文件')
    return
  }

  isProcessing.value = true

  // 模拟合并过程
  // 实际项目中需要调用后端API进行合并
  setTimeout(() => {
    isProcessing.value = false
    ElMessage.success('合并完成（演示模式）')

    // 模拟下载
    const link = document.createElement('a')
    link.download = 'merged.pdf'
    link.href = '#'
    link.click()
  }, 2000)
}

const clearAll = () => {
  pdfFiles.value = []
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
  <div class="pdf-merge">
    <input
      ref="fileInput"
      type="file"
      accept=".pdf"
      multiple
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <el-button type="primary" @click="triggerFileInput">
        <el-icon><Plus /></el-icon>
        添加PDF文件
      </el-button>

      <div class="toolbar-right">
        <el-button :disabled="pdfFiles.length < 2 || isProcessing" type="success" @click="mergePdfs">
          <el-icon><DocumentChecked /></el-icon>
          {{ isProcessing ? '合并中...' : '合并PDF' }}
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div v-if="pdfFiles.length === 0" class="empty-state">
      <el-icon :size="64"><Document /></el-icon>
      <p>还没有添加PDF文件</p>
      <p class="hint">点击"添加PDF文件"按钮开始</p>
    </div>

    <div v-else class="file-list">
      <div
        v-for="(file, index) in pdfFiles"
        :key="index"
        class="file-item"
      >
        <div class="file-info">
          <span class="file-index">{{ index + 1 }}</span>
          <el-icon class="file-icon"><Document /></el-icon>
          <div class="file-details">
            <span class="file-name">{{ file.name }}</span>
            <span class="file-size">{{ formatSize(file.size) }}</span>
          </div>
        </div>
        <div class="file-actions">
          <el-button
            :disabled="index === 0"
            size="small"
            @click="moveFile(index, 'up')"
          >
            <el-icon><ArrowUp /></el-icon>
          </el-button>
          <el-button
            :disabled="index === pdfFiles.length - 1"
            size="small"
            @click="moveFile(index, 'down')"
          >
            <el-icon><ArrowDown /></el-icon>
          </el-button>
          <el-button type="danger" size="small" @click="removeFile(index)">
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
      </div>
    </div>

    <div class="info-panel">
      <h3>📋 使用说明</h3>
      <ul>
        <li>支持合并多个PDF文件为一个文件</li>
        <li>使用上下箭头调整文件顺序</li>
        <li>点击删除按钮移除不需要的文件</li>
        <li>合并后的文件将按照列表顺序排列</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.pdf-merge {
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
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
  background: #fafafa;
  border-radius: 12px;
  margin-bottom: 24px;
}

.empty-state p {
  margin: 12px 0 0;
  font-size: 16px;
}

.empty-state .hint {
  font-size: 13px;
  color: #c0c4cc;
}

.file-list {
  margin-bottom: 24px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.file-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-index {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1a73e8;
  color: white;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
}

.file-icon {
  color: #f56c6c;
  font-size: 24px;
}

.file-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-name {
  font-weight: 500;
  color: #303133;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

.file-actions {
  display: flex;
  gap: 8px;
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
