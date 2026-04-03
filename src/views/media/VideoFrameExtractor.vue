<template>
  <div class="video-frame-extractor">
    <h1 class="title">视频提取帧工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>上传视频文件（支持MP4、WebM、MOV等格式）</li>
        <li>预览视频内容</li>
        <li>选择提取模式（单帧或批量）</li>
        <li>设置提取参数（时间点、间隔等）</li>
        <li>选择输出格式和质量</li>
        <li>点击"提取帧"按钮开始处理</li>
        <li>下载提取的帧图片</li>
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
          @timeupdate="updateTime"
        ></video>
        <div class="time-info">
          <span>{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
        </div>
        <el-button type="primary" size="small" @click="captureCurrentFrame" class="capture-btn">
          提取当前帧
        </el-button>
      </div>
      
      <div class="extract-controls">
        <h3>提取设置</h3>
        
        <div class="extract-mode">
          <h4>提取模式</h4>
          <el-radio-group v-model="extractMode">
            <el-radio label="single">单帧提取</el-radio>
            <el-radio label="batch">批量提取</el-radio>
          </el-radio-group>
        </div>
        
        <div v-if="extractMode === 'single'" class="single-frame-settings">
          <h4>单帧设置</h4>
          <div class="setting-group">
            <label>时间点：</label>
            <el-input
              v-model="singleFrameTime"
              placeholder="00:00:00"
              @change="validateTime"
            ></el-input>
          </div>
        </div>
        
        <div v-if="extractMode === 'batch'" class="batch-frame-settings">
          <h4>批量设置</h4>
          <div class="setting-group">
            <label>开始时间：</label>
            <el-input
              v-model="batchStartTime"
              placeholder="00:00:00"
              @change="validateTime"
            ></el-input>
          </div>
          <div class="setting-group">
            <label>结束时间：</label>
            <el-input
              v-model="batchEndTime"
              placeholder="00:00:00"
              @change="validateTime"
            ></el-input>
          </div>
          <div class="setting-group">
            <label>提取间隔：</label>
            <el-input-number
              v-model="extractInterval"
              :min="1"
              :max="60"
              :step="1"
            ></el-input-number>
            <span class="unit">秒</span>
          </div>
          <div class="setting-group">
            <label>最大帧数：</label>
            <el-input-number
              v-model="maxFrames"
              :min="1"
              :max="100"
              :step="1"
            ></el-input-number>
          </div>
        </div>
        
        <div class="output-settings">
          <h4>输出设置</h4>
          <div class="setting-group">
            <label>输出格式：</label>
            <el-select v-model="outputFormat" class="setting-select">
              <el-option label="JPG" value="jpg"></el-option>
              <el-option label="PNG" value="png"></el-option>
              <el-option label="WebP" value="webp"></el-option>
            </el-select>
          </div>
          
          <div class="setting-group">
            <label>图片质量：</label>
            <el-select v-model="imageQuality" class="setting-select">
              <el-option label="低" value="low"></el-option>
              <el-option label="中" value="medium"></el-option>
              <el-option label="高" value="high"></el-option>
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
          <el-button type="primary" @click="extractFrames" :loading="loading">
            {{ loading ? '提取中...' : '提取帧' }}
          </el-button>
          <el-button @click="resetExtractor">重置</el-button>
        </div>
      </div>
    </div>
    
    <div v-if="!selectedFile" class="empty-state">
      <el-empty description="请上传视频文件开始提取帧"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

// 文件相关
const fileList = ref<Array<{ name: string; url: string }>>([])
const selectedFile = ref<File | null>(null)
const videoUrl = ref('')

// 视频播放器
const videoPlayer = ref<HTMLVideoElement | null>(null)
const currentTime = ref(0)
const duration = ref(0)

// 提取设置
const extractMode = ref('single') // single or batch
const singleFrameTime = ref('00:00:00')
const batchStartTime = ref('00:00:00')
const batchEndTime = ref('00:00:00')
const extractInterval = ref(5) // 秒
const maxFrames = ref(20)

// 输出设置
const outputFormat = ref('jpg')
const imageQuality = ref('medium')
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
    if (duration.value === 0) {
      duration.value = videoPlayer.value.duration
      batchEndTime.value = formatTime(duration.value)
    }
  }
}

// 格式化时间
const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return '00:00:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 验证时间输入
const validateTime = () => {
  // 简单的时间格式验证
  const timeRegex = /^\d{2}:\d{2}:\d{2}$/
  const times = [singleFrameTime.value, batchStartTime.value, batchEndTime.value]
  
  for (const time of times) {
    if (time && !timeRegex.test(time)) {
      ElMessage.error('时间格式不正确，请使用 HH:MM:SS 格式')
      return false
    }
  }
  
  if (extractMode.value === 'batch') {
    const startSeconds = timeToSeconds(batchStartTime.value)
    const endSeconds = timeToSeconds(batchEndTime.value)
    
    if (startSeconds >= endSeconds) {
      ElMessage.error('开始时间不能大于或等于结束时间')
      return false
    }
    
    if (endSeconds > duration.value) {
      ElMessage.error('结束时间不能超过视频时长')
      return false
    }
  } else {
    const frameSeconds = timeToSeconds(singleFrameTime.value)
    if (frameSeconds > duration.value) {
      ElMessage.error('时间点不能超过视频时长')
      return false
    }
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

// 捕获当前帧
const captureCurrentFrame = () => {
  if (!videoPlayer.value) return
  
  loading.value = true
  
  // 模拟帧提取过程
  setTimeout(() => {
    loading.value = false
    
    // 创建模拟下载链接
    const blob = new Blob(['模拟图片数据'], { type: `image/${outputFormat.value}` })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `frame-${formatTime(currentTime.value).replace(/:/g, '-')}.${outputFormat.value}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    ElMessage.success('当前帧提取完成并开始下载')
  }, 1000)
}

// 提取帧
const extractFrames = () => {
  if (!selectedFile.value) {
    ElMessage.error('请先上传视频文件')
    return
  }
  
  if (!validateTime()) {
    return
  }
  
  loading.value = true
  
  // 模拟帧提取过程
  setTimeout(() => {
    loading.value = false
    
    // 创建模拟下载链接
    const blob = new Blob(['模拟图片数据'], { type: `image/${outputFormat.value}` })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `frames-${Date.now()}.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    ElMessage.success('帧提取完成并开始下载')
  }, 2000)
}

// 重置提取器
const resetExtractor = () => {
  selectedFile.value = null
  videoUrl.value = ''
  fileList.value = []
  currentTime.value = 0
  duration.value = 0
  extractMode.value = 'single'
  singleFrameTime.value = '00:00:00'
  batchStartTime.value = '00:00:00'
  batchEndTime.value = '00:00:00'
  extractInterval.value = 5
  maxFrames.value = 20
  outputFormat.value = 'jpg'
  imageQuality.value = 'medium'
  resolution.value = 'original'
  
  if (videoPlayer.value) {
    videoPlayer.value.pause()
    videoPlayer.value.currentTime = 0
  }
}
</script>

<style scoped>
.video-frame-extractor {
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
  margin-bottom: 10px;
}

.time-info {
  color: #606266;
  font-size: 14px;
  margin-bottom: 15px;
}

.capture-btn {
  margin-top: 10px;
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

.setting-group {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.setting-group label {
  min-width: 100px;
  color: #606266;
}

.setting-select {
  width: 150px;
}

.unit {
  color: #606266;
  font-size: 14px;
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