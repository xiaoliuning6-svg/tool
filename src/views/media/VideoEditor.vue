<template>
  <div class="video-editor">
    <h1 class="title">视频剪辑工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>上传视频文件（支持MP4、WebM、MOV等格式）</li>
        <li>使用播放器控制视频预览</li>
        <li>设置剪辑的开始和结束时间</li>
        <li>添加视频效果（可选）</li>
        <li>选择输出格式和质量</li>
        <li>点击"剪辑并下载"按钮处理视频</li>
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
        :accept="'.mp4,.webm,.mov,.avi,.wmv'"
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

    <div v-if="selectedFile" class="editor-section">
      <div class="video-preview">
        <video
          ref="videoPlayer"
          :src="videoUrl"
          controls
          class="video-player"
          @timeupdate="updateTime"
          @loadedmetadata="updateDuration"
        ></video>
        <div class="time-info">
          <span>{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
        </div>
      </div>

      <div class="clip-controls">
        <h3>剪辑设置</h3>
        <div class="time-inputs">
          <div class="time-input-group">
            <label>开始时间：</label>
            <el-input
              v-model="clipStart"
              placeholder="00:00:00"
              @change="validateTime"
            ></el-input>
          </div>
          <div class="time-input-group">
            <label>结束时间：</label>
            <el-input
              v-model="clipEnd"
              placeholder="00:00:00"
              @change="validateTime"
            ></el-input>
          </div>
        </div>

        <div class="video-effects">
          <h4>视频效果</h4>
          <div class="effects-grid">
            <el-checkbox v-model="effects.grayscale">黑白效果</el-checkbox>
            <el-checkbox v-model="effects.sepia">复古效果</el-checkbox>
            <el-checkbox v-model="effects.brightness">亮度调整</el-checkbox>
            <el-checkbox v-model="effects.contrast">对比度调整</el-checkbox>
          </div>

          <div v-if="effects.brightness" class="effect-slider">
            <label>亮度：{{ brightnessValue }}%</label>
            <el-slider v-model="brightnessValue" :min="-100" :max="100"></el-slider>
          </div>

          <div v-if="effects.contrast" class="effect-slider">
            <label>对比度：{{ contrastValue }}%</label>
            <el-slider v-model="contrastValue" :min="-100" :max="200"></el-slider>
          </div>
        </div>

        <div class="output-settings">
          <h4>输出设置</h4>
          <div class="setting-group">
            <label>输出格式：</label>
            <el-select v-model="outputFormat" class="setting-select">
              <el-option label="MP4" value="mp4"></el-option>
              <el-option label="WebM" value="webm"></el-option>
              <el-option label="MOV" value="mov"></el-option>
            </el-select>
          </div>

          <div class="setting-group">
            <label>视频质量：</label>
            <el-select v-model="videoQuality" class="setting-select">
              <el-option label="低" value="low"></el-option>
              <el-option label="中" value="medium"></el-option>
              <el-option label="高" value="high"></el-option>
              <el-option label="原始" value="original"></el-option>
            </el-select>
          </div>

          <div class="setting-group">
            <label>分辨率：</label>
            <el-select v-model="resolution" class="setting-select">
              <el-option label="原始" value="original"></el-option>
              <el-option label="720p (1280x720)" value="720p"></el-option>
              <el-option label="480p (854x480)" value="480p"></el-option>
              <el-option label="360p (640x360)" value="360p"></el-option>
            </el-select>
          </div>
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="clipVideo" :loading="loading">
            {{ loading ? '剪辑中...' : '剪辑并下载' }}
          </el-button>
          <el-button @click="resetEditor">重置</el-button>
        </div>
      </div>
    </div>

    <div v-if="!selectedFile" class="empty-state">
      <el-empty description="请上传视频文件开始剪辑"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

// 文件相关
const fileList = ref<Array<{ name: string; url: string }>>([])
const selectedFile = ref<File | null>(null)
const videoUrl = ref('')

// 视频相关
const videoPlayer = ref<HTMLVideoElement | null>(null)
const currentTime = ref(0)
const duration = ref(0)

// 剪辑设置
const clipStart = ref('00:00:00')
const clipEnd = ref('00:00:00')

// 效果设置
const effects = ref({
  grayscale: false,
  sepia: false,
  brightness: false,
  contrast: false
})
const brightnessValue = ref(0)
const contrastValue = ref(0)

// 输出设置
const outputFormat = ref('mp4')
const videoQuality = ref('medium')
const resolution = ref('original')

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

// 更新当前时间
const updateTime = () => {
  if (videoPlayer.value) {
    currentTime.value = videoPlayer.value.currentTime
  }
}

// 更新视频时长
const updateDuration = () => {
  if (videoPlayer.value) {
    duration.value = videoPlayer.value.duration
    clipEnd.value = formatTime(duration.value)
  }
}

// 格式化时间
const formatTime = (seconds: number): string => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 验证时间输入
const validateTime = () => {
  // 简单的时间格式验证
  const timeRegex = /^\d{2}:\d{2}:\d{2}$/
  if (!timeRegex.test(clipStart.value) || !timeRegex.test(clipEnd.value)) {
    ElMessage.error('时间格式不正确，请使用 HH:MM:SS 格式')
    return false
  }

  // 转换为秒数进行比较
  const startSeconds = timeToSeconds(clipStart.value)
  const endSeconds = timeToSeconds(clipEnd.value)

  if (startSeconds >= endSeconds) {
    ElMessage.error('开始时间不能大于或等于结束时间')
    return false
  }

  if (endSeconds > duration.value) {
    ElMessage.error('结束时间不能超过视频时长')
    return false
  }

  return true
}

// 时间字符串转秒数
const timeToSeconds = (time: string): number => {
  const parts = time.split(':').map(Number)
  const h = parts[0] || 0
  const m = parts[1] || 0
  const s = parts[2] || 0
  return h * 3600 + m * 60 + s
}

// 剪辑视频
const clipVideo = () => {
  if (!selectedFile.value) {
    ElMessage.error('请先上传视频文件')
    return
  }

  if (!validateTime()) {
    return
  }

  loading.value = true

  // 模拟视频剪辑过程
  setTimeout(() => {
    loading.value = false

    // 创建模拟下载链接
    const blob = new Blob(['模拟视频数据'], { type: `video/${outputFormat.value}` })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `clipped-video.${outputFormat.value}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    ElMessage.success('视频剪辑完成并开始下载')
  }, 2000)
}

// 重置编辑器
const resetEditor = () => {
  selectedFile.value = null
  videoUrl.value = ''
  fileList.value = []
  currentTime.value = 0
  duration.value = 0
  clipStart.value = '00:00:00'
  clipEnd.value = '00:00:00'
  effects.value = {
    grayscale: false,
    sepia: false,
    brightness: false,
    contrast: false
  }
  brightnessValue.value = 0
  contrastValue.value = 0
  outputFormat.value = 'mp4'
  videoQuality.value = 'medium'
  resolution.value = 'original'

  if (videoPlayer.value) {
    videoPlayer.value.pause()
    videoPlayer.value.currentTime = 0
  }
}
</script>

<style scoped>
.video-editor {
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

.editor-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .editor-section {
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
  margin-bottom: 10px;
}

.time-info {
  color: #606266;
  font-size: 14px;
}

.clip-controls {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
}

.clip-controls h3 {
  color: #409eff;
  margin-bottom: 20px;
}

.clip-controls h4 {
  color: #333;
  margin: 15px 0 10px;
}

.time-inputs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}

.time-input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-input-group label {
  min-width: 80px;
  color: #606266;
}

.effects-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 15px;
}

.effect-slider {
  margin: 10px 0;
}

.effect-slider label {
  display: block;
  margin-bottom: 5px;
  color: #606266;
}

.output-settings {
  margin-top: 20px;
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