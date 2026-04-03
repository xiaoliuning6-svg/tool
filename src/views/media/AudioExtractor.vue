<template>
  <div class="audio-extractor">
    <h1 class="title">音频提取工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>上传视频文件（支持MP4、WebM、MOV等格式）</li>
        <li>预览视频内容</li>
        <li>选择输出音频格式和质量</li>
        <li>点击"提取音频"按钮开始处理</li>
        <li>下载提取后的音频文件</li>
      </ul>
    </div>

    <div class="upload-section">
      <el-upload
        class="upload-demo"
        drag
        action=""
        :auto-upload="false"
        :on-change="handleFileChange"
        :file-list="fileList"
        accept=".mp4,.webm,.mov,.avi,.wmv"
        multiple
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          拖拽视频文件到此处，或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 MP4、WebM、MOV、AVI、WMV 格式，单个文件不超过 500MB
          </div>
        </template>
      </el-upload>
    </div>

    <div v-if="selectedFile" class="extractor-section">
      <div class="video-preview">
        <video
          ref="videoPlayer"
          :src="videoUrl"
          controls
          class="video-player"
        ></video>
        <div class="video-info">
          <p>文件名：{{ selectedFile.name }}</p>
          <p>文件大小：{{ formatFileSize(selectedFile.size) }}</p>
        </div>
      </div>

      <div class="extract-controls">
        <h3>提取设置</h3>

        <div class="format-settings">
          <h4>输出格式</h4>
          <div class="format-options">
            <el-radio-group v-model="outputFormat">
              <el-radio label="mp3">MP3</el-radio>
              <el-radio label="wav">WAV</el-radio>
              <el-radio label="aac">AAC</el-radio>
              <el-radio label="ogg">OGG</el-radio>
              <el-radio label="flac">FLAC</el-radio>
            </el-radio-group>
          </div>
        </div>

        <div class="quality-settings">
          <h4>音频质量</h4>
          <div class="setting-group">
            <label>比特率：</label>
            <el-select v-model="bitrate" class="setting-select">
              <el-option label="低 (128kbps)" value="128"></el-option>
              <el-option label="中 (192kbps)" value="192"></el-option>
              <el-option label="高 (256kbps)" value="256"></el-option>
              <el-option label="无损 (320kbps)" value="320"></el-option>
            </el-select>
          </div>

          <div class="setting-group">
            <label>采样率：</label>
            <el-select v-model="sampleRate" class="setting-select">
              <el-option label="44.1kHz" value="44100"></el-option>
              <el-option label="48kHz" value="48000"></el-option>
              <el-option label="96kHz" value="96000"></el-option>
            </el-select>
          </div>
        </div>

        <div class="advanced-settings">
          <h4>高级设置</h4>
          <div class="setting-group">
            <label>声道：</label>
            <el-select v-model="channels" class="setting-select">
              <el-option label="立体声 (2声道)" value="2"></el-option>
              <el-option label="单声道 (1声道)" value="1"></el-option>
            </el-select>
          </div>

          <div class="setting-group">
            <el-checkbox v-model="normalizeAudio">音频归一化</el-checkbox>
          </div>
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="extractAudio" :loading="loading">
            {{ loading ? '提取中...' : '提取音频' }}
          </el-button>
          <el-button @click="resetExtractor">重置</el-button>
        </div>
      </div>
    </div>

    <div v-if="!selectedFile" class="empty-state">
      <el-empty description="请上传视频文件开始提取音频"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

// 文件相关
const fileList = ref<Array<{ name: string; url: string }>>([])
const selectedFile = ref<File | null>(null)
const videoUrl = ref('')

// 视频播放器
const videoPlayer = ref<HTMLVideoElement | null>(null)

// 提取设置
const outputFormat = ref('mp3')
const bitrate = ref('192')
const sampleRate = ref('44100')
const channels = ref('2')
const normalizeAudio = ref(false)

// 加载状态
const loading = ref(false)

// 处理文件上传
const handleFileChange = (file: any) => {
  if (file.raw) {
    selectedFile.value = file.raw
    videoUrl.value = URL.createObjectURL(file.raw)
    fileList.value = [{
      name: file.name,
      url: videoUrl.value
    }]
  }
}

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 提取音频
const extractAudio = () => {
  if (!selectedFile.value) {
    ElMessage.error('请先上传视频文件')
    return
  }

  loading.value = true

  // 模拟音频提取过程
  setTimeout(() => {
    loading.value = false

    // 创建模拟下载链接
    const blob = new Blob(['模拟音频数据'], { type: `audio/${outputFormat.value}` })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `extracted-audio.${outputFormat.value}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    ElMessage.success('音频提取完成并开始下载')
  }, 2000)
}

// 重置提取器
const resetExtractor = () => {
  selectedFile.value = null
  videoUrl.value = ''
  fileList.value = []
  outputFormat.value = 'mp3'
  bitrate.value = '192'
  sampleRate.value = '44100'
  channels.value = '2'
  normalizeAudio.value = false

  if (videoPlayer.value) {
    videoPlayer.value.pause()
    videoPlayer.value.currentTime = 0
  }
}
</script>

<style scoped>
.audio-extractor {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.instructions {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.instructions h3 {
  color: #409eff;
  margin-bottom: 10px;
}

.instructions ul {
  list-style-type: disc;
  padding-left: 20px;
  color: #606266;
}

.instructions li {
  margin-bottom: 5px;
}

.upload-section {
  margin-bottom: 30px;
}

.extractor-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .extractor-section {
    grid-template-columns: 1fr;
  }
}

.video-preview {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
}

.video-player {
  width: 100%;
  max-width: 500px;
  height: auto;
  border-radius: 4px;
  margin-bottom: 15px;
}

.video-info {
  text-align: left;
  color: #606266;
  font-size: 14px;
}

.video-info p {
  margin: 5px 0;
}

.extract-controls {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
}

.extract-controls h3 {
  color: #409eff;
  margin-bottom: 20px;
}

.extract-controls h4 {
  color: #333;
  margin: 15px 0 10px;
}

.format-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.quality-settings,
.advanced-settings {
  margin-bottom: 20px;
}

.setting-group {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.setting-group label {
  min-width: 80px;
  color: #606266;
}

.setting-select {
  width: 150px;
}

.action-buttons {
  margin-top: 30px;
  display: flex;
  gap: 10px;
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}
</style>