<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const uploadedFile = ref<File | null>(null)
const targetFormat = ref<'mp3' | 'wav' | 'ogg' | 'aac'>('mp3')
const isConverting = ref(false)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('audio/')) {
    ElMessage.error('请上传音频文件')
    return
  }

  uploadedFile.value = file
  ElMessage.success('音频上传成功')
}

const convertAudio = async () => {
  if (!uploadedFile.value) {
    ElMessage.warning('请先上传音频文件')
    return
  }

  isConverting.value = true

  // 模拟转换过程
  // 实际项目中需要使用音频处理库
  setTimeout(() => {
    isConverting.value = false
    ElMessage.success('转换完成（演示模式）')

    // 模拟下载
    const link = document.createElement('a')
    link.download = `converted.${targetFormat.value}`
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
  <div class="audio-convert">
    <input
      ref="fileInput"
      type="file"
      accept="audio/*"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <el-button type="primary" @click="triggerFileInput">
        <el-icon><Upload /></el-icon>
        选择音频
      </el-button>

      <div class="toolbar-right">
        <el-select v-model="targetFormat" style="width: 120px">
          <el-option label="MP3" value="mp3" />
          <el-option label="WAV" value="wav" />
          <el-option label="OGG" value="ogg" />
          <el-option label="AAC" value="aac" />
        </el-select>

        <el-button :disabled="!uploadedFile || isConverting" type="success" @click="convertAudio">
          <el-icon><Headset /></el-icon>
          {{ isConverting ? '转换中...' : '转换格式' }}
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!uploadedFile" class="upload-placeholder">
        <el-icon :size="48"><Headset /></el-icon>
        <p>点击上传音频文件</p>
        <p class="upload-hint">支持 MP3、WAV、OGG、AAC、FLAC 等格式</p>
      </div>
      <div v-else class="file-info">
        <el-icon :size="32" class="file-icon"><Headset /></el-icon>
        <div class="file-details">
          <p class="file-name">{{ uploadedFile.name }}</p>
          <p class="file-size">{{ formatSize(uploadedFile.size) }}</p>
        </div>
      </div>
    </div>

    <div class="info-panel">
      <h3>📋 使用说明</h3>
      <ul>
        <li>支持多种音频格式相互转换</li>
        <li>MP3：通用格式，压缩率高，兼容性好</li>
        <li>WAV：无损格式，音质好但文件大</li>
        <li>OGG：开源格式，压缩率优于MP3</li>
        <li>AAC：高级音频编码，音质优秀</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.audio-convert {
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
