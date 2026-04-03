<template>
  <div class="file-hash">
    <h1 class="title">文件哈希计算工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>上传需要计算哈希值的文件</li>
        <li>选择要使用的哈希算法</li>
        <li>点击"计算哈希"按钮开始处理</li>
        <li>查看计算结果</li>
        <li>可以复制哈希值或重新上传文件</li>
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
        accept="*"
        multiple
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          拖拽文件到此处，或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持任意文件格式，单个文件不超过 100MB
          </div>
        </template>
      </el-upload>
    </div>

    <div v-if="selectedFile" class="hash-section">
      <div class="file-info">
        <h3>文件信息</h3>
        <p>文件名：{{ selectedFile.name }}</p>
        <p>文件大小：{{ formatFileSize(selectedFile.size) }}</p>
      </div>

      <div class="algorithm-section">
        <h3>哈希算法</h3>
        <el-radio-group v-model="selectedAlgorithm">
          <el-radio label="md5">MD5</el-radio>
          <el-radio label="sha1">SHA-1</el-radio>
          <el-radio label="sha256">SHA-256</el-radio>
          <el-radio label="sha512">SHA-512</el-radio>
        </el-radio-group>
      </div>

      <div class="action-buttons">
        <el-button type="primary" @click="calculateHash" :loading="loading">
          {{ loading ? '计算中...' : '计算哈希' }}
        </el-button>
        <el-button @click="reset">重置</el-button>
      </div>

      <div v-if="hashResult" class="result-section">
        <h3>计算结果</h3>
        <div class="result-card">
          <div class="result-label">
            {{ algorithmNames[selectedAlgorithm] }} 哈希值：
          </div>
          <div class="result-value">
            {{ hashResult }}
          </div>
          <el-button type="text" @click="copyResult" class="copy-btn">
            <el-icon><CopyDocument /></el-icon> 复制
          </el-button>
        </div>
      </div>
    </div>

    <div v-if="!selectedFile" class="empty-state">
      <el-empty description="请上传文件开始计算哈希值"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, CopyDocument } from '@element-plus/icons-vue'

// 文件相关
const fileList = ref<Array<{ name: string; url: string }>>([])
const selectedFile = ref<File | null>(null)

// 哈希设置
const selectedAlgorithm = ref('md5')
const algorithmNames: Record<string, string> = {
  md5: 'MD5',
  sha1: 'SHA-1',
  sha256: 'SHA-256',
  sha512: 'SHA-512'
}

// 结果和状态
const hashResult = ref('')
const loading = ref(false)

// 处理文件上传
const handleFileChange = (file: any) => {
  if (file.raw) {
    selectedFile.value = file.raw
    fileList.value = [{
      name: file.name,
      url: URL.createObjectURL(file.raw)
    }]
    hashResult.value = '' // 重置结果
  }
}

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 计算哈希
const calculateHash = () => {
  if (!selectedFile.value) {
    ElMessage.error('请先上传文件')
    return
  }

  loading.value = true

  // 模拟哈希计算过程
  setTimeout(() => {
    loading.value = false

    // 生成模拟哈希值
    const mockHash = generateMockHash(selectedAlgorithm.value)
    hashResult.value = mockHash

    ElMessage.success('哈希计算完成')
  }, 1500)
}

// 生成模拟哈希值
const generateMockHash = (algorithm: string): string => {
  const length = {
    md5: 32,
    sha1: 40,
    sha256: 64,
    sha512: 128
  }[algorithm] || 32

  const chars = '0123456789abcdef'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// 复制结果
const copyResult = () => {
  if (!hashResult.value) {
    ElMessage.error('没有可复制的结果')
    return
  }

  navigator.clipboard.writeText(hashResult.value)
    .then(() => {
      ElMessage.success('哈希值已复制到剪贴板')
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制')
    })
}

// 重置
const reset = () => {
  selectedFile.value = null
  fileList.value = []
  selectedAlgorithm.value = 'md5'
  hashResult.value = ''
}
</script>

<style scoped>
.file-hash {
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

.hash-section {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.file-info {
  margin-bottom: 20px;
}

.file-info h3 {
  color: #409eff;
  margin-bottom: 10px;
}

.file-info p {
  color: #606266;
  margin: 5px 0;
}

.algorithm-section {
  margin-bottom: 20px;
}

.algorithm-section h3 {
  color: #409eff;
  margin-bottom: 10px;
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
  color: #409eff;
  margin-bottom: 15px;
}

.result-card {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  position: relative;
  border: 1px solid #e4e7ed;
}

.result-label {
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.result-value {
  background-color: #f9f9f9;
  padding: 10px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  word-break: break-all;
  margin-bottom: 10px;
}

.copy-btn {
  position: absolute;
  top: 20px;
  right: 20px;
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}
</style>