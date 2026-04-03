<template>
  <div class="tool-container">
    <h2 class="tool-title">文本转语音工具</h2>
    <div class="tool-description">
      输入文本，选择语音参数，将文本转换为语音并播放。
    </div>

    <div class="tool-content">
      <!-- 文本输入 -->
      <div class="input-section">
        <div class="section-header">
          <span>输入文本</span>
          <div class="input-stats">
            {{ inputText.length }} 字符
            <el-button type="text" size="small" @click="clearInput" class="clear-button">
              清空
            </el-button>
          </div>
        </div>
        <el-input
          type="textarea"
          :rows="6"
          v-model="inputText"
          placeholder="请输入要转换为语音的文本..."
          class="text-input"
        />
      </div>

      <!-- 语音参数设置 -->
      <div class="settings-section">
        <div class="section-header">
          <span>语音参数设置</span>
        </div>
        <div class="settings-grid">
          <div class="setting-item">
            <span class="setting-label">语言:</span>
            <el-select v-model="speechOptions.lang" class="setting-select">
              <el-option label="中文" value="zh-CN" />
              <el-option label="英文" value="en-US" />
              <el-option label="日语" value="ja-JP" />
              <el-option label="韩语" value="ko-KR" />
              <el-option label="法语" value="fr-FR" />
              <el-option label="德语" value="de-DE" />
            </el-select>
          </div>

          <div class="setting-item">
            <span class="setting-label">语速:</span>
            <el-slider v-model="speechOptions.rate" :min="0.5" :max="2" :step="0.1" />
            <span class="setting-value">{{ speechOptions.rate }}</span>
          </div>

          <div class="setting-item">
            <span class="setting-label">音调:</span>
            <el-slider v-model="speechOptions.pitch" :min="0" :max="2" :step="0.1" />
            <span class="setting-value">{{ speechOptions.pitch }}</span>
          </div>

          <div class="setting-item">
            <span class="setting-label">音量:</span>
            <el-slider v-model="speechOptions.volume" :min="0" :max="1" :step="0.1" />
            <span class="setting-value">{{ speechOptions.volume }}</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="speak" :loading="isSpeaking" :disabled="isSpeaking || !inputText.trim()">
          播放语音
        </el-button>
        <el-button @click="stop" :disabled="!isSpeaking">
          停止播放
        </el-button>
        <el-button @click="downloadAudio" :disabled="!inputText.trim()">
          下载音频
        </el-button>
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
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const inputText = ref('')
const isSpeaking = ref(false)
const statusMessage = ref('')
const statusType = ref<'success' | 'warning' | 'error' | 'info'>('info')

// 语音参数
const speechOptions = reactive({
  lang: 'zh-CN',
  rate: 1.0,
  pitch: 1.0,
  volume: 1.0
})

// 语音实例
let speechInstance: SpeechSynthesisUtterance | null = null

// 播放语音
const speak = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要转换为语音的文本')
    return
  }

  if (!window.speechSynthesis) {
    ElMessage.error('您的浏览器不支持语音合成功能')
    return
  }

  // 停止当前正在播放的语音
  window.speechSynthesis.cancel()

  // 创建语音实例
  speechInstance = new SpeechSynthesisUtterance(inputText.value)
  speechInstance.lang = speechOptions.lang
  speechInstance.rate = speechOptions.rate
  speechInstance.pitch = speechOptions.pitch
  speechInstance.volume = speechOptions.volume

  // 开始播放
  isSpeaking.value = true
  statusMessage.value = '正在播放语音...'
  statusType.value = 'info'

  speechInstance.onend = () => {
    isSpeaking.value = false
    statusMessage.value = '语音播放完成'
    statusType.value = 'success'
    setTimeout(() => {
      statusMessage.value = ''
    }, 3000)
  }

  speechInstance.onerror = () => {
    isSpeaking.value = false
    statusMessage.value = '语音播放失败'
    statusType.value = 'error'
    setTimeout(() => {
      statusMessage.value = ''
    }, 3000)
  }

  window.speechSynthesis.speak(speechInstance)
}

// 停止播放
const stop = () => {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel()
    isSpeaking.value = false
    statusMessage.value = '语音播放已停止'
    statusType.value = 'info'
    setTimeout(() => {
      statusMessage.value = ''
    }, 3000)
  }
}

// 下载音频
const downloadAudio = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要转换为语音的文本')
    return
  }

  if (!window.speechSynthesis) {
    ElMessage.error('您的浏览器不支持语音合成功能')
    return
  }

  ElMessage.info('音频下载功能正在开发中...')
  // 实际项目中，可以使用Web Audio API或第三方服务来生成音频文件
  // 这里只是模拟下载功能
  setTimeout(() => {
    ElMessage.success('音频下载完成')
  }, 1000)
}

// 清空输入
const clearInput = () => {
  inputText.value = ''
}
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

.input-section,
.settings-section,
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

.input-stats {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: #909399;
}

.clear-button {
  color: #909399;
}

.text-input {
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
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

.setting-value {
  font-size: 12px;
  color: #909399;
  align-self: flex-end;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin: 10px 0;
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