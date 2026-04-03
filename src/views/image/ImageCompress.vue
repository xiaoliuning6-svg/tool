<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const uploadedImage = ref('')
const compressedImage = ref('')
const originalSize = ref(0)
const compressedSize = ref(0)
const compressionQuality = ref(80)
const isProcessing = ref(false)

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

  originalSize.value = file.size

  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedImage.value = e.target?.result as string
    compressImage()
  }
  reader.readAsDataURL(file)
}

const compressImage = () => {
  if (!uploadedImage.value) return

  isProcessing.value = true

  const img = new Image()
  img.src = uploadedImage.value

  img.onload = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      ElMessage.error('无法创建canvas上下文')
      isProcessing.value = false
      return
    }

    canvas.width = img.width
    canvas.height = img.height
    ctx.drawImage(img, 0, 0)

    const quality = compressionQuality.value / 100
    compressedImage.value = canvas.toDataURL('image/jpeg', quality)

    // 计算压缩后大小（近似值）
    const base64Length = compressedImage.value ? compressedImage.value.split(',')[1]?.length || 0 : 0
    compressedSize.value = Math.floor(base64Length * 0.75)

    isProcessing.value = false
    ElMessage.success('压缩完成')
  }
}

const downloadImage = () => {
  if (!compressedImage.value) {
    ElMessage.warning('请先压缩图片')
    return
  }

  const link = document.createElement('a')
  link.download = 'compressed-image.jpg'
  link.href = compressedImage.value
  link.click()
}

const clearAll = () => {
  uploadedImage.value = ''
  compressedImage.value = ''
  originalSize.value = 0
  compressedSize.value = 0
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  ElMessage.success('已清空')
}

const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const compressionRatio = (): string => {
  if (originalSize.value === 0) return '0%'
  const ratio = ((originalSize.value - compressedSize.value) / originalSize.value * 100)
  return ratio.toFixed(1) + '%'
}
</script>

<template>
  <div class="image-compress">
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <div class="toolbar-left">
        <el-button type="primary" @click="triggerFileInput">
          <el-icon><Upload /></el-icon>
          选择图片
        </el-button>

        <div class="quality-control">
          <span>压缩质量:</span>
          <el-slider v-model="compressionQuality" :min="10" :max="100" style="width: 150px" />
          <span>{{ compressionQuality }}%</span>
        </div>
      </div>

      <div class="toolbar-right">
        <el-button :disabled="!compressedImage" @click="compressImage">
          <el-icon><Refresh /></el-icon>
          重新压缩
        </el-button>
        <el-button :disabled="!compressedImage" type="success" @click="downloadImage">
          <el-icon><Download /></el-icon>
          下载
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div v-if="uploadedImage" class="stats-bar">
      <div class="stat-item">
        <span class="stat-label">原始大小</span>
        <span class="stat-value">{{ formatSize(originalSize) }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">压缩后</span>
        <span class="stat-value">{{ formatSize(compressedSize) }}</span>
      </div>
      <div class="stat-item saving">
        <span class="stat-label">节省空间</span>
        <span class="stat-value">{{ compressionRatio() }}</span>
      </div>
    </div>

    <div class="image-comparison">
      <div class="image-panel">
        <div class="panel-header">
          <span class="panel-title">📷 原始图片</span>
        </div>
        <div class="image-container">
          <img v-if="uploadedImage" :src="uploadedImage" alt="Original" />
          <div v-else class="upload-placeholder" @click="triggerFileInput">
            <el-icon :size="48"><Picture /></el-icon>
            <p>点击上传图片</p>
          </div>
        </div>
      </div>

      <div class="image-panel">
        <div class="panel-header">
          <span class="panel-title">🗜️ 压缩后</span>
          <el-tag v-if="isProcessing" type="warning">处理中...</el-tag>
        </div>
        <div class="image-container">
          <img v-if="compressedImage" :src="compressedImage" alt="Compressed" />
          <div v-else class="placeholder">
            <p>压缩后的图片将显示在这里</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.image-compress {
  max-width: 1200px;
  margin: 0 auto;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.quality-control {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #606266;
}

.toolbar-right {
  display: flex;
  gap: 10px;
}

.stats-bar {
  display: flex;
  gap: 40px;
  margin-bottom: 20px;
  padding: 16px 24px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-item.saving .stat-value {
  color: #67c23a;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.image-comparison {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.image-panel {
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

.image-container {
  padding: 20px;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

.image-container img {
  max-width: 100%;
  max-height: 400px;
  border-radius: 8px;
}

.upload-placeholder,
.placeholder {
  text-align: center;
  color: #909399;
  cursor: pointer;
}

.upload-placeholder p {
  margin-top: 12px;
}

@media (max-width: 968px) {
  .image-comparison {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left {
    flex-direction: column;
    align-items: stretch;
  }

  .stats-bar {
    flex-direction: column;
    gap: 16px;
  }
}
</style>
