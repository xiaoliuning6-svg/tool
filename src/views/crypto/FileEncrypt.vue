<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileInput = ref<HTMLInputElement | null>(null)
const password = ref('')
const isEncrypting = ref(false)
const isDecrypting = ref(false)

// 处理文件选择
const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    if (target.files[0]) {
      ElMessage.success(`选择了文件: ${target.files[0].name}`)
    }
  }
}

// 加密文件
const encryptFile = async () => {
  const fileInputElement = fileInput.value
  if (!fileInputElement || !fileInputElement.files || fileInputElement.files.length === 0) {
    ElMessage.error('请选择要加密的文件')
    return
  }

  if (!password.value) {
    ElMessage.error('请输入密码')
    return
  }

  isEncrypting.value = true

  try {
    const file = fileInputElement.files[0]
    const reader = new FileReader()

    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer
      const data = new Uint8Array(arrayBuffer)

      // 简单的XOR加密
      const encryptedData = new Uint8Array(data.length)
      for (let i = 0; i < data.length; i++) {
        encryptedData[i] = (data[i] || 0) ^ password.value.charCodeAt(i % password.value.length)
      }

      // 创建加密后的文件
      if (file) {
        const encryptedBlob = new Blob([encryptedData], { type: file.type })
        const downloadLink = document.createElement('a')
        downloadLink.href = URL.createObjectURL(encryptedBlob)
        downloadLink.download = `${file.name}.encrypted`
        document.body.appendChild(downloadLink)
        downloadLink.click()
        document.body.removeChild(downloadLink)

        ElMessage.success('文件加密成功')
      }
      isEncrypting.value = false
    }

    reader.onerror = () => {
      ElMessage.error('文件读取失败')
      isEncrypting.value = false
    }

    if (file) {
      reader.readAsArrayBuffer(file)
    }
  } catch (error) {
    ElMessage.error('加密失败')
    isEncrypting.value = false
  }
}

// 解密文件
const decryptFile = async () => {
  const fileInputElement = fileInput.value
  if (!fileInputElement || !fileInputElement.files || fileInputElement.files.length === 0) {
    ElMessage.error('请选择要解密的文件')
    return
  }

  if (!password.value) {
    ElMessage.error('请输入密码')
    return
  }

  isDecrypting.value = true

  try {
    const file = fileInputElement.files[0]
    const reader = new FileReader()

    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer
      const data = new Uint8Array(arrayBuffer)

      // 简单的XOR解密
      const decryptedData = new Uint8Array(data.length)
      for (let i = 0; i < data.length; i++) {
        decryptedData[i] = (data[i] || 0) ^ password.value.charCodeAt(i % password.value.length)
      }

      // 创建解密后的文件
      if (file) {
        const decryptedBlob = new Blob([decryptedData])
        const downloadLink = document.createElement('a')
        downloadLink.href = URL.createObjectURL(decryptedBlob)
        downloadLink.download = file.name.replace('.encrypted', '')
        document.body.appendChild(downloadLink)
        downloadLink.click()
        document.body.removeChild(downloadLink)

        ElMessage.success('文件解密成功')
      }
      isDecrypting.value = false
    }

    reader.onerror = () => {
      ElMessage.error('文件读取失败')
      isDecrypting.value = false
    }

    if (file) {
      reader.readAsArrayBuffer(file)
    }
  } catch (error) {
    ElMessage.error('解密失败，可能是密码错误')
    isDecrypting.value = false
  }
}

// 清除文件选择
const clearFile = () => {
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  password.value = ''
  ElMessage.success('已清除文件选择')
}
</script>

<template>
  <div class="file-encrypt">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔒</span>
        文件加密工具
      </h1>
      <p class="tool-description">加密和解密文件</p>
    </div>

    <div class="tool-content">
      <!-- 文件选择 -->
      <div class="file-section">
        <div class="section-header">
          <h3>选择文件</h3>
        </div>
        <div class="file-input-container">
          <el-upload
            class="file-upload"
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :show-file-list="false"
          >
            <el-button type="primary" size="large">
              <el-icon><Upload /></el-icon>
              选择文件
            </el-button>
          </el-upload>
          <input
            ref="fileInput"
            type="file"
            class="file-input"
            @change="handleFileChange"
          />
        </div>
      </div>

      <!-- 密码输入 -->
      <div class="password-section">
        <div class="section-header">
          <h3>密码设置</h3>
        </div>
        <el-input
          v-model="password"
          type="password"
          placeholder="请输入加密/解密密码"
          class="password-input"
          show-password
        />
      </div>

      <!-- 操作按钮 -->
      <div class="action-section">
        <div class="section-header">
          <h3>操作</h3>
        </div>
        <div class="action-buttons">
          <el-button
            type="primary"
            @click="encryptFile"
            :loading="isEncrypting"
            :disabled="isEncrypting || isDecrypting"
          >
            <el-icon><Lock /></el-icon>
            加密文件
          </el-button>
          <el-button
            type="success"
            @click="decryptFile"
            :loading="isDecrypting"
            :disabled="isEncrypting || isDecrypting"
          >
            <el-icon><Unlock /></el-icon>
            解密文件
          </el-button>
          <el-button
            type="danger"
            @click="clearFile"
            :disabled="isEncrypting || isDecrypting"
          >
            <el-icon><Delete /></el-icon>
            清除
          </el-button>
        </div>
      </div>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>选择要加密或解密的文件</li>
        <li>输入加密/解密密码</li>
        <li>点击"加密文件"按钮加密文件</li>
        <li>点击"解密文件"按钮解密文件</li>
        <li>加密后的文件会添加.encrypted后缀</li>
        <li>解密时会移除.encrypted后缀</li>
        <li>请注意保存好密码，密码丢失将无法解密文件</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.file-encrypt {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.tool-header {
  text-align: center;
  margin-bottom: 30px;
}

.tool-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a73e8;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.tool-icon {
  font-size: 32px;
}

.tool-description {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.tool-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 24px;
  margin-bottom: 20px;
}

.file-section,
.password-section,
.action-section {
  margin-bottom: 24px;
}

.section-header {
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e2e8f0;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  margin: 0;
}

.file-input-container {
  position: relative;
}

.file-upload {
  width: 100%;
  text-align: center;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.password-input {
  width: 100%;
  max-width: 400px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  min-width: 120px;
  border-radius: 8px;
}

.info-section {
  background: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #bae7ff;
  padding: 16px;
  margin-top: 20px;
}

.info-section h3 {
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 12px;
  margin-top: 0;
}

.info-list {
  margin: 0;
  padding-left: 20px;
}

.info-list li {
  font-size: 13px;
  color: #334155;
  margin-bottom: 4px;
  line-height: 1.4;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .file-encrypt {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    width: 100%;
  }

  .password-input {
    max-width: 100%;
  }
}
</style>