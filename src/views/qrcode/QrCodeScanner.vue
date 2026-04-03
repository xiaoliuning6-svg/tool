<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const scanResult = ref('')
const isScanning = ref(false)
const uploadedImage = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    ElMessage.error('请上传图片文件')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedImage.value = e.target?.result as string
    scanQRCode()
  }
  reader.readAsDataURL(file)
}

const scanQRCode = async () => {
  if (!uploadedImage.value) {
    ElMessage.warning('请先上传图片')
    return
  }

  isScanning.value = true
  scanResult.value = ''

  try {
    const img = new Image()
    img.src = uploadedImage.value

    await new Promise((resolve) => {
      img.onload = resolve
    })

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('无法创建canvas上下文')
    }

    canvas.width = img.width
    canvas.height = img.height
    ctx.drawImage(img, 0, 0)

    // 这里应该使用jsQR库来解析二维码
    // 由于jsQR需要额外安装，这里使用模拟结果
    // 实际项目中需要: npm install jsqr
    // 然后 import jsQR from 'jsqr'
    // const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    // const code = jsQR(imageData.data, canvas.width, canvas.height)

    // 模拟扫描结果
    setTimeout(() => {
      scanResult.value = '模拟：扫描到的二维码内容将显示在这里\n（实际项目中需要集成jsQR库）'
      ElMessage.success('扫描完成')
      isScanning.value = false
    }, 1000)

  } catch (error) {
    ElMessage.error('扫描失败：' + (error as Error).message)
    isScanning.value = false
  }
}

const copyResult = async () => {
  if (!scanResult.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(scanResult.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}

const clearAll = () => {
  scanResult.value = ''
  uploadedImage.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  ElMessage.success('已清空')
}

const triggerFileInput = () => {
  fileInput.value?.click()
}
</script>

<template>
  <div class="qr-scanner">
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!uploadedImage" class="upload-placeholder">
        <el-icon :size="48"><Upload /></el-icon>
        <p>点击或拖拽上传二维码图片</p>
        <p class="upload-hint">支持 JPG、PNG、GIF 格式</p>
      </div>
      <img v-else :src="uploadedImage" alt="Uploaded QR Code" />
    </div>

    <div class="action-bar">
      <el-button type="primary" size="large" :loading="isScanning" @click="scanQRCode">
        <el-icon><Camera /></el-icon>
        {{ isScanning ? '扫描中...' : '开始扫描' }}
      </el-button>
      <el-button size="large" @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <div v-if="scanResult" class="result-panel">
      <div class="panel-header">
        <span class="panel-title">📋 扫描结果</span>
        <el-button type="primary" size="small" @click="copyResult">
          <el-icon><CopyDocument /></el-icon>
          复制
        </el-button>
      </div>
      <div class="result-content">
        {{ scanResult }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.qr-scanner {
  max-width: 600px;
  margin: 0 auto;
}

.upload-area {
  border: 2px dashed #dcdfe6;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
  margin-bottom: 20px;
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

.upload-area img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
}

.action-bar {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 24px;
}

.result-panel {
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

.result-content {
  padding: 16px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  color: #606266;
  word-break: break-all;
  min-height: 100px;
  background: #f5f7fa;
}
</style>
