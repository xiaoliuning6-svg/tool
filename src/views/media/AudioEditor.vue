<template>
  <div class="audio-editor">
    <h2>音频剪辑工具</h2>
    <div class="editor-container">
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :multiple="false"
          :on-change="handleFileChange"
          :file-list="fileList"
          accept=".mp3,.wav,.aac,.flac,.ogg,.wma,.m4a"
        >
          <el-button type="primary">选择音频文件</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持 MP3、WAV、AAC、FLAC、OGG、WMA、M4A 格式文件
            </div>
          </template>
        </el-upload>
        <el-button
          type="danger"
          @click="clearFile"
          :disabled="fileList.length === 0"
        >
          清空文件
        </el-button>
      </div>

      <div class="editor-section" v-if="fileList.length > 0">
        <div class="player-controls">
          <el-button
            type="primary"
            @click="togglePlay"
            :icon="isPlaying ? 'el-icon-video-pause' : 'el-icon-video-play'"
          >
            {{ isPlaying ? '暂停' : '播放' }}
          </el-button>
          <el-button
            type="info"
            @click="stopPlay"
          >
            停止
          </el-button>
          <el-button
            type="warning"
            @click="resetPlay"
          >
            重置
          </el-button>
        </div>

        <div class="waveform-container">
          <div class="waveform" ref="waveformRef">
            <!-- 波形将在这里显示 -->
            <div class="waveform-placeholder">
              <div class="waveform-bars">
                <div v-for="i in 50" :key="i" class="waveform-bar" :style="{ height: Math.random() * 100 + 20 + 'px' }"></div>
              </div>
            </div>
          </div>
          <div class="time-slider">
            <el-slider
              v-model="currentTime"
              :min="0"
              :max="duration"
              :step="0.1"
              @change="seekTo"
            ></el-slider>
            <div class="time-display">
              {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
            </div>
          </div>
        </div>

        <div class="clip-controls">
          <el-form label-position="top">
            <el-form-item label="剪辑设置">
              <div class="clip-inputs">
                <el-input
                  v-model="clipStart"
                  type="number"
                  placeholder="开始时间 (秒)"
                  min="0"
                ></el-input>
                <span class="clip-separator">-</span>
                <el-input
                  v-model="clipEnd"
                  type="number"
                  placeholder="结束时间 (秒)"
                  min="0"
                ></el-input>
              </div>
            </el-form-item>

            <el-form-item label="效果设置">
              <el-checkbox v-model="effects.fadeIn">淡入</el-checkbox>
              <el-checkbox v-model="effects.fadeOut">淡出</el-checkbox>
              <el-checkbox v-model="effects.normalize">音量归一化</el-checkbox>
            </el-form-item>

            <el-form-item v-if="effects.fadeIn || effects.fadeOut" label="淡入/淡出时长">
              <el-slider
                v-model="fadeDuration"
                :min="0.1"
                :max="5"
                :step="0.1"
              ></el-slider>
              <div class="slider-value">{{ fadeDuration }} 秒</div>
            </el-form-item>

            <el-form-item label="输出设置">
              <el-select v-model="outputFormat" placeholder="选择输出格式">
                <el-option label="MP3" value="mp3"></el-option>
                <el-option label="WAV" value="wav"></el-option>
                <el-option label="AAC" value="aac"></el-option>
                <el-option label="FLAC" value="flac"></el-option>
              </el-select>
              <el-select v-model="outputQuality" placeholder="选择输出质量">
                <el-option label="低质量" value="low"></el-option>
                <el-option label="中等质量" value="medium"></el-option>
                <el-option label="高质量" value="high"></el-option>
              </el-select>
            </el-form-item>
          </el-form>

          <el-button
            type="success"
            @click="startEdit"
            :disabled="!clipStart || !clipEnd || clipStart >= clipEnd"
            :loading="isEditing"
          >
            开始剪辑
          </el-button>
        </div>
      </div>
    </div>

    <div class="result-section" v-if="editResults.length > 0">
      <h3>剪辑结果</h3>
      <el-table :data="editResults" style="width: 100%">
        <el-table-column prop="name" label="文件名" width="200"></el-table-column>
        <el-table-column prop="duration" label="时长"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="消息"></el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'success' && scope.row.downloadUrl"
              type="primary"
              size="small"
              @click="downloadFile(scope.row)"
            >
              下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

const fileList = ref<Array<any>>([])
const waveformRef = ref<HTMLElement>()
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(100)
const clipStart = ref(0)
const clipEnd = ref(30)
const fadeDuration = ref(1)
const isEditing = ref(false)
const editResults = ref<Array<{
  name: string
  duration: string
  status: 'success' | 'error'
  message: string
  downloadUrl?: string
}>>([])

const effects = ref({
  fadeIn: true,
  fadeOut: true,
  normalize: false
})

const outputFormat = ref('mp3')
const outputQuality = ref('medium')

let audioElement: HTMLAudioElement | null = null
let playInterval: number | null = null

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
  if (fileList.length > 0) {
    initAudioPlayer(file.raw)
  }
}

const clearFile = () => {
  fileList.value = []
  editResults.value = []
  stopPlay()
  if (audioElement) {
    audioElement = null
  }
}

const initAudioPlayer = (file: File) => {
  if (audioElement) {
    audioElement.pause()
    audioElement = null
  }

  audioElement = new Audio(URL.createObjectURL(file))
  audioElement.addEventListener('loadedmetadata', () => {
    duration.value = audioElement?.duration || 100
    clipEnd.value = Math.min(30, duration.value)
  })
  audioElement.addEventListener('timeupdate', () => {
    if (audioElement) {
      currentTime.value = audioElement.currentTime
    }
  })
  audioElement.addEventListener('ended', () => {
    isPlaying.value = false
    if (playInterval) {
      clearInterval(playInterval)
      playInterval = null
    }
  })
}

const togglePlay = () => {
  if (!audioElement) return

  if (isPlaying.value) {
    audioElement.pause()
  } else {
    audioElement.play()
  }
  isPlaying.value = !isPlaying.value
}

const stopPlay = () => {
  if (!audioElement) return

  audioElement.pause()
  audioElement.currentTime = 0
  currentTime.value = 0
  isPlaying.value = false
  if (playInterval) {
    clearInterval(playInterval)
    playInterval = null
  }
}

const resetPlay = () => {
  stopPlay()
}

const seekTo = (value: number) => {
  if (!audioElement) return
  audioElement.currentTime = value
  currentTime.value = value
}

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const startEdit = async () => {
  if (!fileList.value.length) {
    ElMessage.warning('请先选择音频文件')
    return
  }

  if (!clipStart.value || !clipEnd.value || clipStart.value >= clipEnd.value) {
    ElMessage.error('请输入有效的剪辑时间范围')
    return
  }

  isEditing.value = true
  editResults.value = []

  // 模拟剪辑过程
  try {
    // 模拟剪辑延迟
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 生成模拟结果
    const originalFile = fileList.value[0]
    const baseName = originalFile.name.replace(/\.[^/.]+$/, '')
    const clipDuration = clipEnd.value - clipStart.value

    editResults.value.push({
      name: `${baseName}_edited.${outputFormat.value}`,
      duration: formatTime(clipDuration),
      status: 'success',
      message: '剪辑成功',
      downloadUrl: URL.createObjectURL(originalFile.raw)
    })

    isEditing.value = false
    ElMessage.success('音频剪辑完成')
  } catch (error) {
    isEditing.value = false
    ElMessage.error('剪辑失败')
    editResults.value.push({
      name: fileList.value[0].name,
      duration: '',
      status: 'error',
      message: '剪辑失败'
    })
  }
}

const downloadFile = (result: any) => {
  if (result.downloadUrl) {
    const link = document.createElement('a')
    link.href = result.downloadUrl
    link.download = result.name
    link.click()
  }
}

onUnmounted(() => {
  stopPlay()
})
</script>

<style scoped>
.audio-editor {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.editor-container {
  margin-bottom: 30px;
}

.upload-section {
  margin-bottom: 20px;
}

.editor-section {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  background-color: #f9f9f9;
}

.player-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.waveform-container {
  margin-bottom: 20px;
}

.waveform {
  height: 100px;
  background-color: #f0f2f5;
  border-radius: 4px;
  margin-bottom: 10px;
  overflow: hidden;
}

.waveform-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.waveform-bars {
  display: flex;
  align-items: center;
  gap: 2px;
  width: 90%;
  height: 80%;
}

.waveform-bar {
  width: 4px;
  background-color: #409eff;
  border-radius: 2px;
  animation: wave 1.5s infinite ease-in-out;
}

@keyframes wave {
  0%, 100% {
    transform: scaleY(0.5);
  }
  50% {
    transform: scaleY(1);
  }
}

.time-slider {
  margin-top: 10px;
}

.time-display {
  text-align: center;
  font-size: 14px;
  color: #606266;
  margin-top: 5px;
}

.clip-controls {
  margin-top: 20px;
}

.clip-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.clip-separator {
  font-size: 16px;
  font-weight: bold;
  color: #606266;
}

.slider-value {
  text-align: center;
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

.result-section {
  margin-top: 30px;
}

@media (max-width: 768px) {
  .clip-inputs {
    flex-direction: column;
    align-items: stretch;
  }

  .clip-separator {
    text-align: center;
  }
}
</style>