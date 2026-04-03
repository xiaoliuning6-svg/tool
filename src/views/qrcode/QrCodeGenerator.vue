<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import QRCode from 'qrcode'

const text = ref('')
const qrSize = ref(256)
const qrColor = ref('#000000')
const qrBgColor = ref('#ffffff')
const qrLevel = ref<'L' | 'M' | 'Q' | 'H'>('M')
const qrImage = ref('')

const generateQR = async () => {
  if (!text.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }

  try {
    const canvas = document.createElement('canvas')
    await QRCode.toCanvas(canvas, text.value, {
      width: qrSize.value,
      margin: 2,
      color: {
        dark: qrColor.value,
        light: qrBgColor.value,
      },
      errorCorrectionLevel: qrLevel.value,
    })
    qrImage.value = canvas.toDataURL('image/png')
  } catch (error) {
    ElMessage.error('生成失败：' + (error as Error).message)
  }
}

const downloadQR = () => {
  if (!qrImage.value) {
    ElMessage.warning('请先生成二维码')
    return
  }
  const link = document.createElement('a')
  link.download = 'qrcode.png'
  link.href = qrImage.value
  link.click()
}

const clearAll = () => {
  text.value = ''
  qrImage.value = ''
  ElMessage.success('已清空')
}

const loadExample = () => {
  text.value = 'https://www.example.com'
  generateQR()
}

watch([qrSize, qrColor, qrBgColor, qrLevel], () => {
  if (text.value && qrImage.value) {
    generateQR()
  }
})
</script>

<template>
  <div class="qr-generator">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="text"
          placeholder="输入文本或URL..."
          style="width: 300px"
          @keyup.enter="generateQR"
        />
        <el-button type="primary" @click="generateQR">
          <el-icon><Plus /></el-icon>
          生成二维码
        </el-button>
      </div>

      <div class="toolbar-right">
        <el-button @click="loadExample">
          <el-icon><Document /></el-icon>
          示例
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="settings-panel">
        <h3 class="panel-title">⚙️ 设置</h3>

        <div class="setting-item">
          <label>尺寸</label>
          <el-slider v-model="qrSize" :min="128" :max="512" :step="16" show-stops />
          <span class="setting-value">{{ qrSize }}px</span>
        </div>

        <div class="setting-item">
          <label>前景色</label>
          <el-color-picker v-model="qrColor" />
          <span class="setting-value">{{ qrColor }}</span>
        </div>

        <div class="setting-item">
          <label>背景色</label>
          <el-color-picker v-model="qrBgColor" />
          <span class="setting-value">{{ qrBgColor }}</span>
        </div>

        <div class="setting-item">
          <label>纠错级别</label>
          <el-radio-group v-model="qrLevel">
            <el-radio-button label="L">低</el-radio-button>
            <el-radio-button label="M">中</el-radio-button>
            <el-radio-button label="Q">较高</el-radio-button>
            <el-radio-button label="H">高</el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <div class="preview-panel">
        <h3 class="panel-title">👁️ 预览</h3>
        <div class="qr-preview">
          <img v-if="qrImage" :src="qrImage" alt="QR Code" />
          <div v-else class="qr-placeholder">
            <el-icon :size="64"><Picture /></el-icon>
            <p>二维码将显示在这里</p>
          </div>
        </div>
        <el-button
          v-if="qrImage"
          type="primary"
          size="large"
          @click="downloadQR"
          class="download-btn"
        >
          <el-icon><Download /></el-icon>
          下载二维码
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.qr-generator {
  max-width: 1000px;
  margin: 0 auto;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.toolbar-right {
  display: flex;
  gap: 10px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.settings-panel,
.preview-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.panel-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 20px;
}

.setting-item {
  margin-bottom: 24px;
}

.setting-item label {
  display: block;
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.setting-value {
  font-size: 13px;
  color: #909399;
  margin-left: 8px;
}

.qr-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
}

.qr-preview img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}

.qr-placeholder {
  text-align: center;
  color: #909399;
}

.qr-placeholder p {
  margin-top: 12px;
}

.download-btn {
  width: 100%;
}

@media (max-width: 768px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left {
    flex-direction: column;
  }

  .toolbar-left .el-input {
    width: 100% !important;
  }
}
</style>
