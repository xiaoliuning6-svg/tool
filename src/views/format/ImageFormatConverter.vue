<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const uploadedImage = ref('')
const targetFormat = ref<'jpeg' | 'png' | 'webp' | 'gif'>('png')
const isConverting = ref(false)

const triggerFileInput = () => {
  fileInput.value?.click()
}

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
    ElMessage.success('图片上传成功')
  }
  reader.readAsDataURL(file)
}

const convertImage = async () => {
  if (!uploadedImage.value) {
    ElMessage.warning('请先上传图片')
    return
  }

  isConverting.value = true

  const img = new Image()
  img.src = uploadedImage.value

  img.onload = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      ElMessage.error('无法创建canvas上下文')
      isConverting.value = false
      return
    }

    canvas.width = img.width
    canvas.height = img.height
    ctx.drawImage(img, 0, 0)

    let mimeType = 'image/png'
    switch (targetFormat.value) {
      case 'jpeg':
        mimeType = 'image/jpeg'
        break
      case 'webp':
        mimeType = 'image/webp'
        break
      case 'gif':
        mimeType = 'image/gif'
        break
    }

    const convertedDataUrl = canvas.toDataURL(mimeType, 0.9)

    const link = document.createElement('a')
    link.download = `converted.${targetFormat.value}`
    link.href = convertedDataUrl
    link.click()

    isConverting.value = false
    ElMessage.success('转换完成')
  }
}

const clearAll = () => {
  uploadedImage.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  ElMessage.success('已清空')
}
</script>

<template>
  <div class="image-format-converter">
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="handleFileUpload"
    />

    <div class="toolbar">
      <el-button type="primary" @click="triggerFileInput">
        <el-icon><Upload /></el-icon>
        选择图片
      </el-button>

      <div class="toolbar-right">
        <el-select v-model="targetFormat" style="width: 120px">
          <el-option label="JPEG" value="jpeg" />
          <el-option label="PNG" value="png" />
          <el-option label="WebP" value="webp" />
          <el-option label="GIF" value="gif" />
        </el-select>

        <el-button :disabled="!uploadedImage || isConverting" type="success" @click="convertImage">
          <el-icon><Refresh /></el-icon>
          {{ isConverting ? '转换中...' : '转换格式' }}
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!uploadedImage" class="upload-placeholder">
        <el-icon :size="48"><Picture /></el-icon>
        <p>点击上传图片</p>
        <p class="upload-hint">支持 JPG、PNG、GIF、WebP、BMP 格式</p>
      </div>
      <img v-else :src="uploadedImage" alt="Preview" />
    </div>

    <div class="info-panel">
      <h3>📋 使用说明</h3>
      <ul>
        <li>支持多种图片格式相互转换</li>
        <li>JPEG适合照片，文件较小但有损压缩</li>
        <li>PNG支持透明背景，无损压缩</li>
        <li>WebP现代格式，压缩率更高</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.image-format-converter {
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
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
  margin-bottom: 24px;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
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
  max-height: 400px;
  border-radius: 8px;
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
