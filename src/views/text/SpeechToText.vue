<template>
  <div class="tool-container">
    <h2 class="tool-title">语音转文本工具</h2>
    <div class="tool-description">
      点击开始按钮，使用麦克风输入语音，系统会自动将语音转换为文本。
    </div>

    <div class="tool-content">
      <!-- 语言选择 -->
      <div class="settings-section">
        <div class="section-header">
          <span>设置</span>
        </div>
        <div class="settings-grid">
          <div class="setting-item">
            <span class="setting-label">语言:</span>
            <el-select v-model="recognitionOptions.lang" class="setting-select">
              <el-option label="中文" value="zh-CN" />
              <el-option label="英文" value="en-US" />
              <el-option label="日语" value="ja-JP" />
              <el-option label="韩语" value="ko-KR" />
              <el-option label="法语" value="fr-FR" />
              <el-option label="德语" value="de-DE" />
            </el-select>
          </div>

          <div class="setting-item">
            <span class="setting-label">连续识别:</span>
            <el-switch v-model="recognitionOptions.continuous" />
          </div>

          <div class="setting-item">
            <span class="setting-label"> interim 结果:</span>
            <el-switch v-model="recognitionOptions.interimResults" />
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button
          type="primary"
          @click="startRecognition"
          :loading="isRecording"
          :disabled="isRecording || !hasPermission"
        >
          <el-icon v-if="!isRecording"><CameraFilled /></el-icon>
          <el-icon v-else><Loading /></el-icon>
          {{ isRecording ? '正在录音...' : '开始录音' }}
        </el-button>
        <el-button
          @click="stopRecognition"
          :disabled="!isRecording"
        >
          <el-icon><Close /></el-icon>
          停止录音
        </el-button>
        <el-button @click="clearResult" :disabled="!transcript">
          <el-icon><Delete /></el-icon>
          清空结果
        </el-button>
      </div>

      <!-- 结果显示 -->
      <div class="result-section">
        <div class="section-header">
          <span>识别结果</span>
          <div class="result-actions">
            <el-button type="text" size="small" @click="copyResult" :disabled="!transcript">
              复制
            </el-button>
          </div>
        </div>
        <div class="result-content">
          <div v-if="transcript" class="transcript">
            {{ transcript }}
          </div>
          <div v-else class="no-result">
            请点击开始录音按钮，说出您想转换的内容
          </div>
        </div>
      </div>

      <!-- 状态显示 -->
      <div class="status-section">
        <el-alert
          v-if="statusMessage"
          :title="statusMessage"
          :type="statusType"
          show-icon
          :closable="false"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

// 添加SpeechRecognition类型声明
declare interface SpeechRecognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: any) => void) | null
  onerror: ((event: any) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

declare interface Window {
  SpeechRecognition?: new () => SpeechRecognition
  webkitSpeechRecognition?: new () => SpeechRecognition
}
import { CameraFilled, Loading, Close, Delete } from '@element-plus/icons-vue'

// 响应式数据
const isRecording = ref(false)
const hasPermission = ref(false)
const transcript = ref('')
const statusMessage = ref('')
const statusType = ref<'success' | 'warning' | 'error' | 'info'>('info')

// 语音识别参数
const recognitionOptions = reactive({
  lang: 'zh-CN',
  continuous: false,
  interimResults: true
})

// 语音识别实例
let recognition: SpeechRecognition | null = null

// 初始化语音识别
const initRecognition = () => {
  // 检查浏览器是否支持语音识别
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

  if (!SpeechRecognition) {
    statusMessage.value = '您的浏览器不支持语音识别功能'
    statusType.value = 'error'
    return false
  }

  // 创建语音识别实例
  recognition = new SpeechRecognition()

  // 设置参数
  if (recognition) {
    recognition.lang = recognitionOptions.lang
    recognition.continuous = recognitionOptions.continuous
    recognition.interimResults = recognitionOptions.interimResults

    // 处理识别结果
    recognition.onresult = (event) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      if (finalTranscript) {
        transcript.value = finalTranscript
      } else if (interimTranscript) {
        transcript.value = interimTranscript
      }
    }

    // 处理错误
    recognition.onerror = (event) => {
      statusMessage.value = `语音识别错误: ${event.error}`
      statusType.value = 'error'
      isRecording.value = false
      setTimeout(() => {
        statusMessage.value = ''
      }, 3000)
    }

    // 处理结束
    recognition.onend = () => {
      isRecording.value = false
      if (!transcript.value) {
        statusMessage.value = '语音识别已结束，但未识别到内容'
        statusType.value = 'warning'
        setTimeout(() => {
          statusMessage.value = ''
        }, 3000)
      } else {
        statusMessage.value = '语音识别已完成'
        statusType.value = 'success'
        setTimeout(() => {
          statusMessage.value = ''
        }, 3000)
      }
    }
  }

  return true
}

// 请求麦克风权限
const requestPermission = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    stream.getTracks().forEach(track => track.stop())
    hasPermission.value = true
    return true
  } catch (error) {
    statusMessage.value = '麦克风权限被拒绝，请在浏览器设置中允许麦克风访问'
    statusType.value = 'error'
    setTimeout(() => {
      statusMessage.value = ''
    }, 3000)
    return false
  }
}

// 开始录音
const startRecognition = async () => {
  // 请求权限
  const granted = await requestPermission()
  if (!granted) return

  // 初始化识别
  const initialized = initRecognition()
  if (!initialized) return

  // 开始识别
  if (recognition) {
    isRecording.value = true
    statusMessage.value = '正在录音，请说出您想转换的内容...'
    statusType.value = 'info'
    recognition.start()
  }
}

// 停止录音
const stopRecognition = () => {
  if (recognition && isRecording.value) {
    recognition.stop()
    isRecording.value = false
  }
}

// 清空结果
const clearResult = () => {
  transcript.value = ''
}

// 复制结果
const copyResult = () => {
  if (!transcript.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }

  navigator.clipboard.writeText(transcript.value)
    .then(() => {
      ElMessage.success('识别结果已复制到剪贴板')
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制')
    })
}

// 组件挂载时
onMounted(() => {
  // 检查浏览器支持
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SpeechRecognition) {
    statusMessage.value = '您的浏览器不支持语音识别功能'
    statusType.value = 'error'
  }
})

// 组件卸载时
onUnmounted(() => {
  if (recognition && isRecording.value) {
    recognition.stop()
  }
})
</script>

<style scoped>
.tool-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.tool-title {
  color: #333;
  font-size: 24px;
  margin-bottom: 10px;
  text-align: center;
}

.tool-description {
  color: #666;
  margin-bottom: 30px;
  text-align: center;
  line-height: 1.5;
}

.tool-content {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settings-section,
.result-section,
.status-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  border: 1px solid #e4e7ed;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  color: #333;
  font-weight: 500;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.setting-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.setting-select {
  width: 100%;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin: 10px 0;
}

.result-content {
  min-height: 120px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  border-left: 3px solid #409eff;
}

.transcript {
  line-height: 1.5;
  color: #333;
  white-space: pre-wrap;
}

.no-result {
  color: #909399;
  text-align: center;
  padding: 20px;
  font-style: italic;
}

.result-actions {
  display: flex;
  gap: 5px;
}

.status-section {
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .tool-container {
    padding: 10px;
  }

  .settings-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons button {
    width: 100%;
  }
}
</style>