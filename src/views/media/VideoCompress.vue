<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const uploadedFile = ref<File | null>(null)
const compressionLevel = ref<'low' | 'medium' | 'high'>('medium')
const isProcessing = ref(false)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('video/')) {
    ElMessage.error('请上传视频文件')
    return
  }

  uploadedFile.value = file
  ElMessage.success('视频上传成功')
}

const compressVideo = async () => {
  if (!uploadedFile.value) {
    ElMessage.warning('请先上传视频文件')
    return
  }

  isProcessing.value = true

  // 模拟压缩过程
  // 实际项目中需要使用FFmpeg或其他视频处理库
  setTimeout(() => {
    isProcessing.value = false
    ElMessage.success('压缩完成（演示模式）')

    // 模拟下载
    const link = document.createElement('a')
    link.download = `compressed_${uploadedFile.value!.name}`
    link.href = '#'
    link.click()
  }, 3000)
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
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<template>
  <div class="video-compress">
    <input
      ref="fileInput"
      type="file"
      accept="video/*"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <el-button type="primary" @click="triggerFileInput">
        <el-icon><Upload /></el-icon>
        选择视频
      </el-button>

      <div class="toolbar-right">
        <el-radio-group v-model="compressionLevel">
          <el-radio-button label="low">轻度压缩</el-radio-button>
          <el-radio-button label="medium">中度压缩</el-radio-button>
          <el-radio-button label="high">高度压缩</el-radio-button>
        </el-radio-group>

        <el-button :disabled="!uploadedFile || isProcessing" type="success" @click="compressVideo">
          <el-icon><VideoCamera /></el-icon>
          {{ isProcessing ? '压缩中...' : '开始压缩' }}
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!uploadedFile" class="upload-placeholder">
        <el-icon :size="48"><VideoCamera /></el-icon>
        <p>点击上传视频文件</p>
        <p class="upload-hint">支持 MP4、AVI、MOV、MKV 等格式</p>
      </div>
      <div v-else class="file-info">
        <el-icon :size="32" class="file-icon"><VideoCamera /></el-icon>
        <div class="file-details">
          <p class="file-name">{{ uploadedFile.name }}</p>
          <p class="file-size">{{ formatSize(uploadedFile.size) }}</p>
        </div>
      </div>
    </div>

    <div class="info-panel">
      <h3>📋 使用说明</h3>
      <ul>
        <li>支持多种视频格式压缩</li>
        <li>轻度压缩：画质损失小，文件减小约20-30%</li>
        <li>中度压缩：平衡画质和大小，文件减小约40-60%</li>
        <li>高度压缩：画质损失较大，文件减小约70-90%</li>
        <li>大文件处理可能需要较长时间</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.video-compress {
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
  color: #e6a23c;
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
