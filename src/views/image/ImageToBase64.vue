<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const base64Output = ref('')
const imagePreview = ref('')
const fileInfo = ref({ name: '', size: 0, type: '' })

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    ElMessage.error('请上传图片文件')
    return
  }

  fileInfo.value = {
    name: file.name,
    size: file.size,
    type: file.type,
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    const result = e.target?.result as string
    base64Output.value = result
    imagePreview.value = result
    ElMessage.success('转换成功')
  }
  reader.readAsDataURL(file)
}

const copyBase64 = async () => {
  if (!base64Output.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(base64Output.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}

const clearAll = () => {
  base64Output.value = ''
  imagePreview.value = ''
  fileInfo.value = { name: '', size: 0, type: '' }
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
  <div class="image-to-base64">
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <el-button type="primary" @click="triggerFileInput">
        <el-icon><Upload /></el-icon>
        选择图片
      </el-button>

      <div class="toolbar-right">
        <el-button :disabled="!base64Output" @click="copyBase64">
          <el-icon><CopyDocument /></el-icon>
          复制Base64
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!imagePreview" class="upload-placeholder">
        <el-icon :size="48"><Picture /></el-icon>
        <p>点击或拖拽上传图片</p>
        <p class="upload-hint">支持 JPG、PNG、GIF、WebP 格式</p>
      </div>
      <img v-else :src="imagePreview" alt="Preview" />
    </div>

    <div v-if="fileInfo.name" class="file-info">
      <div class="info-item">
        <span class="info-label">文件名</span>
        <span class="info-value">{{ fileInfo.name }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">大小</span>
        <span class="info-value">{{ formatSize(fileInfo.size) }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">类型</span>
        <span class="info-value">{{ fileInfo.type }}</span>
      </div>
    </div>

    <div v-if="base64Output" class="output-section">
      <div class="panel-header">
        <span class="panel-title">📋 Base64 编码</span>
        <span class="output-size">{{ formatSize(base64Output.length) }}</span>
      </div>
      <el-input
        v-model="base64Output"
        type="textarea"
        :rows="8"
        readonly
        class="base64-output"
      />
    </div>
  </div>
</template>

<style scoped>
.image-to-base64 {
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

.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
  margin-bottom: 20px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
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

.upload-area img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
}

.file-info {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #909399;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.output-section {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #e4e7ed;
}

.panel-title {
  font-weight: 500;
  color: #303133;
}

.output-size {
  font-size: 13px;
  color: #909399;
}

.base64-output :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
  line-height: 1.6;
  word-break: break-all;
}

@media (max-width: 600px) {
  .file-info {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
