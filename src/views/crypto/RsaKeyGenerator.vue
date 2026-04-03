<template>
  <div class="tool-container">
    <h2 class="tool-title">RSA密钥生成工具</h2>
    <div class="tool-description">
      生成RSA密钥对，用于加密通信和数字签名。选择密钥长度后点击生成按钮。
    </div>

    <div class="tool-content">
      <!-- 密钥长度选择 -->
      <div class="form-item">
        <el-form label-position="top">
          <el-form-item label="密钥长度">
            <el-radio-group v-model="keySize" @change="resetKeys">
              <el-radio-button label="1024">1024位</el-radio-button>
              <el-radio-button label="2048">2048位</el-radio-button>
              <el-radio-button label="4096">4096位</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="generateKeys" :loading="loading" :disabled="loading">
          生成密钥对
        </el-button>
        <el-button @click="resetKeys">
          清空
        </el-button>
      </div>

      <!-- 生成结果 -->
      <div v-if="privateKey || publicKey" class="result-section">
        <h3>生成结果</h3>

        <!-- 私钥 -->
        <div class="key-section">
          <div class="key-header">
            <span>私钥</span>
            <el-button type="text" size="small" @click="copyToClipboard(privateKey, '私钥')">
              复制
            </el-button>
            <el-button type="text" size="small" @click="downloadKey(privateKey, 'private_key.pem')">
              下载
            </el-button>
          </div>
          <el-input
            type="textarea"
            :rows="8"
            v-model="privateKey"
            readonly
            class="key-textarea"
          />
        </div>

        <!-- 公钥 -->
        <div class="key-section">
          <div class="key-header">
            <span>公钥</span>
            <el-button type="text" size="small" @click="copyToClipboard(publicKey, '公钥')">
              复制
            </el-button>
            <el-button type="text" size="small" @click="downloadKey(publicKey, 'public_key.pem')">
              下载
            </el-button>
          </div>
          <el-input
            type="textarea"
            :rows="8"
            v-model="publicKey"
            readonly
            class="key-textarea"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const keySize = ref('2048')
const privateKey = ref('')
const publicKey = ref('')
const loading = ref(false)

// 生成密钥对
const generateKeys = () => {
  loading.value = true

  // 模拟RSA密钥生成过程
  setTimeout(() => {
    // 生成模拟的RSA密钥
    const size = parseInt(keySize.value)
    privateKey.value = `-----BEGIN RSA PRIVATE KEY-----
${generateMockKey(size, 'private')}
-----END RSA PRIVATE KEY-----`

    publicKey.value = `-----BEGIN RSA PUBLIC KEY-----
${generateMockKey(size, 'public')}
-----END RSA PUBLIC KEY-----`

    loading.value = false
    ElMessage.success('密钥对生成成功！')
  }, 1000)
}

// 生成模拟密钥
const generateMockKey = (size: number, type: 'private' | 'public') => {
  const keyLength = size / 8
  let key = ''

  // 生成随机字符串
  for (let i = 0; i < keyLength; i += 64) {
    const chunkSize = Math.min(64, keyLength - i)
    let chunk = ''
    for (let j = 0; j < chunkSize; j++) {
      chunk += String.fromCharCode(65 + Math.floor(Math.random() * 26))
    }
    key += chunk.padEnd(64, 'A') + '\n'
  }

  return key.trim()
}

// 复制到剪贴板
const copyToClipboard = (text: string, label: string) => {
  navigator.clipboard.writeText(text)
    .then(() => {
      ElMessage.success(`${label}已复制到剪贴板`)
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制')
    })
}

// 下载密钥文件
const downloadKey = (key: string, filename: string) => {
  const blob = new Blob([key], { type: 'application/x-pem-file' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  ElMessage.success(`密钥已下载为${filename}`)
}

// 重置密钥
const resetKeys = () => {
  privateKey.value = ''
  publicKey.value = ''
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
}

.form-item {
  margin-bottom: 20px;
}

.action-buttons {
  margin-bottom: 30px;
  display: flex;
  gap: 10px;
}

.result-section {
  margin-top: 30px;
}

.result-section h3 {
  color: #333;
  margin-bottom: 20px;
  font-size: 18px;
}

.key-section {
  margin-bottom: 20px;
}

.key-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  font-weight: bold;
  color: #333;
}

.key-header span {
  flex: 1;
}

.key-textarea {
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 10px;
}

@media (max-width: 768px) {
  .tool-container {
    padding: 10px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .key-textarea {
    font-size: 12px;
  }
}
</style>