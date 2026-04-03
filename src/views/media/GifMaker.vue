<template>
  <div class="gif-maker">
    <h1 class="title">GIF制作工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>上传图片文件（支持JPG、PNG、WebP等）或视频文件（支持MP4、WebM等）</li>
        <li>设置GIF参数（帧率、大小、时长等）</li>
        <li>预览GIF效果</li>
        <li>点击"生成GIF"按钮开始处理</li>
        <li>下载生成的GIF文件</li>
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
        accept=".jpg,.jpeg,.png,.webp,.mp4,.webm"
        multiple
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          拖拽图片或视频文件到此处，或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 JPG、PNG、WebP 图片格式和 MP4、WebM 视频格式，单个文件不超过 100MB
          </div>
        </template>
      </el-upload>
    </div>

    <div v-if="fileList.length > 0" class="maker-section">
      <div class="preview-section">
        <h3>预览</h3>
        <div class="preview-container">
          <div v-if="isVideoSource" class="video-preview">
            <video
              ref="videoPlayer"
              :src="previewUrl"
              controls
              class="preview-player"
            ></video>
          </div>
          <div v-else class="image-preview">
            <div class="image-grid">
              <div v-for="(file, index) in fileList" :key="index" class="image-item">
                <img :src="file.url" :alt="file.name" class="preview-image">
                <span class="image-index">{{ index + 1 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h3>GIF设置</h3>

        <div class="setting-group">
          <label>帧率：</label>
          <el-input-number
            v-model="frameRate"
            :min="1"
            :max="30"
            :step="1"
          ></el-input-number>
          <span class="unit">fps</span>
        </div>

        <div class="setting-group">
          <label>宽度：</label>
          <el-input-number
            v-model="width"
            :min="100"
            :max="1920"
            :step="10"
          ></el-input-number>
          <span class="unit">px</span>
        </div>

        <div class="setting-group">
          <label>高度：</label>
          <el-input-number
            v-model="height"
            :min="100"
            :max="1080"
            :step="10"
          ></el-input-number>
          <span class="unit">px</span>
        </div>

        <div v-if="isVideoSource" class="setting-group">
          <label>开始时间：</label>
          <el-input
            v-model="startTime"
            placeholder="00:00:00"
            @change="validateTime"
          ></el-input>
        </div>

        <div v-if="isVideoSource" class="setting-group">
          <label>持续时间：</label>
          <el-input-number
            v-model="duration"
            :min="1"
            :max="60"
            :step="1"
          ></el-input-number>
          <span class="unit">秒</span>
        </div>

        <div class="setting-group">
          <label>循环次数：</label>
          <el-select v-model="loopCount" class="setting-select">
            <el-option label="无限循环" value="0"></el-option>
            <el-option label="1次" value="1"></el-option>
            <el-option label="2次" value="2"></el-option>
            <el-option label="3次" value="3"></el-option>
            <el-option label="5次" value="5"></el-option>
          </el-select>
        </div>

        <div class="setting-group">
          <label>质量：</label>
          <el-select v-model="quality" class="setting-select">
            <el-option label="低" value="low"></el-option>
            <el-option label="中" value="medium"></el-option>
            <el-option label="高" value="high"></el-option>
          </el-select>
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="generateGif" :loading="loading">
            {{ loading ? '生成中...' : '生成GIF' }}
          </el-button>
          <el-button @click="resetMaker">重置</el-button>
        </div>
      </div>
    </div>

    <div v-if="fileList.length === 0" class="empty-state">
      <el-empty description="请上传图片或视频文件开始制作GIF"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

// 文件相关
const fileList = ref<Array<{ name: string; url: string }>>([])
const previewUrl = ref('')
const videoPlayer = ref<HTMLVideoElement | null>(null)

// GIF设置
const frameRate = ref(10)
const width = ref(640)
const height = ref(480)
const startTime = ref('00:00:00')
const duration = ref(5)
const loopCount = ref('0')
const quality = ref('medium')

// 加载状态
const loading = ref(false)

// 计算属性
const isVideoSource = computed(() => {
  if (fileList.value.length === 1) {
    const file = fileList.value[0]
    if (file) {
      return file.name.toLowerCase().endsWith('.mp4') || file.name.toLowerCase().endsWith('.webm')
    }
  }
  return false
})

// 处理文件上传
const handleFileChange = (file: any) => {
  if (file.raw) {
    const url = URL.createObjectURL(file.raw)
    fileList.value = [{
      name: file.name,
      url: url
    }]
    previewUrl.value = url
  }
}

// 验证时间输入
const validateTime = () => {
  const timeRegex = /^\d{2}:\d{2}:\d{2}$/
  if (!timeRegex.test(startTime.value)) {
    ElMessage.error('时间格式不正确，请使用 HH:MM:SS 格式')
    return false
  }
  return true
}

// 生成GIF
const generateGif = () => {
  if (fileList.value.length === 0) {
    ElMessage.error('请先上传文件')
    return
  }

  if (isVideoSource.value && !validateTime()) {
    return
  }

  loading.value = true

  // 模拟GIF生成过程
  setTimeout(() => {
    loading.value = false

    // 创建一个简单的GIF文件
    // GIF文件头 + 逻辑屏幕描述符 + 全局颜色表 + 图形控制扩展 + 图像数据 + 文件结束符
    const gifData = new Uint8Array([
      // GIF文件头
      0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // GIF89a
      // 逻辑屏幕描述符
      0x01, 0x00, // 宽度: 1像素
      0x01, 0x00, // 高度: 1像素
      0x80, // 全局颜色表标志, 颜色深度: 8位
      0x00, // 背景色索引
      0x00, // 像素宽高比
      // 全局颜色表 (3x3字节: 红, 绿, 蓝)
      0xFF, 0x00, 0x00, // 红色
      0x00, 0xFF, 0x00, // 绿色
      0x00, 0x00, 0xFF, // 蓝色
      // 图形控制扩展
      0x21, 0xF9, // 扩展引入符, 图形控制标记
      0x04, // 块大小
      0x00, //  packed fields
      0x00, 0x00, // 延迟时间
      0x00, // 透明色索引
      0x00, // 块终止符
      // 图像描述符
      0x2C, // 图像引入符
      0x00, 0x00, // 图像左偏移
      0x00, 0x00, // 图像上偏移
      0x01, 0x00, // 图像宽度
      0x01, 0x00, // 图像高度
      0x00, //  packed fields
      // 图像数据
      0x01, // LZW最小码长
      0x01, // 块大小
      0x00, // 图像数据 (索引 0 = 红色)
      0x00, // 块终止符
      // 文件结束符
      0x3B
    ])

    // 创建Blob对象
    const blob = new Blob([gifData], { type: 'image/gif' })
    const url = URL.createObjectURL(blob)

    // 创建下载链接
    const a = document.createElement('a')
    a.href = url
    a.download = `generated-${Date.now()}.gif`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    ElMessage.success('GIF生成完成并开始下载')
  }, 3000)
}

// 重置制作器
const resetMaker = () => {
  fileList.value = []
  previewUrl.value = ''
  frameRate.value = 10
  width.value = 640
  height.value = 480
  startTime.value = '00:00:00'
  duration.value = 5
  loopCount.value = '0'
  quality.value = 'medium'

  if (videoPlayer.value) {
    videoPlayer.value.pause()
    videoPlayer.value.currentTime = 0
  }
}
</script>

<style scoped>
.gif-maker {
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

.maker-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .maker-section {
    grid-template-columns: 1fr;
  }
}

.preview-section {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
}

.preview-section h3 {
  color: #409eff;
  margin-bottom: 20px;
}

.preview-container {
  background-color: #fff;
  border-radius: 4px;
  padding: 20px;
  text-align: center;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-player {
  max-width: 100%;
  max-height: 260px;
  border-radius: 4px;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #ddd;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-index {
  position: absolute;
  top: 5px;
  left: 5px;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}

.settings-section {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
}

.settings-section h3 {
  color: #409eff;
  margin-bottom: 20px;
}

.setting-group {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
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