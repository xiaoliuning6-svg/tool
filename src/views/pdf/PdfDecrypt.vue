<template>
  <div class="pdf-decrypt">
    <h2>PDF解密工具</h2>
    <div class="decrypt-container">
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :multiple="false"
          :on-change="handleFileChange"
          :file-list="fileList"
          accept=".pdf"
        >
          <el-button type="primary">选择PDF文件</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持 PDF 格式文件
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

      <div class="decrypt-settings">
        <el-form label-position="top">
          <el-form-item label="解密密码">
            <el-input
              v-model="password"
              type="password"
              placeholder="请输入密码"
              show-password
            ></el-input>
          </el-form-item>

          <el-form-item label="解密选项">
            <el-checkbox v-model="options.removePassword">移除密码保护</el-checkbox>
            <el-checkbox v-model="options.preserveMetadata">保留元数据</el-checkbox>
          </el-form-item>
        </el-form>

        <el-button
          type="success"
          @click="startDecrypt"
          :disabled="fileList.length === 0 || !password"
          :loading="isDecrypting"
        >
          开始解密
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="decryptResult">
      <h3>解密结果</h3>
      <el-card>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="result-item">
              <span class="result-label">原始文件名：</span>
              <span class="result-value">{{ decryptResult.originalName }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">解密后文件名：</span>
              <span class="result-value">{{ decryptResult.decryptedName }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">解密状态：</span>
              <span class="result-value">
                <el-tag :type="decryptResult.status === 'success' ? 'success' : 'danger'">
                  {{ decryptResult.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </span>
            </div>
            <div class="result-item" v-if="decryptResult.message">
              <span class="result-label">消息：</span>
              <span class="result-value">{{ decryptResult.message }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="result-info">
              <h4>解密信息</h4>
              <el-alert
                :title="decryptResult.status === 'success' ? '解密成功' : '解密失败'"
                :type="decryptResult.status === 'success' ? 'success' : 'error'"
                :closable="false"
              >
                <template #default>
                  <p v-if="decryptResult.status === 'success'">PDF文件已成功解密，可以正常打开。</p>
                  <p v-else>解密失败，请检查密码是否正确。</p>
                </template>
              </el-alert>
              <div class="decrypt-tip" v-if="decryptResult.status === 'success'">
                <el-tag type="info">提示：解密后的文件不再需要密码保护。</el-tag>
              </div>
            </div>
          </el-col>
        </el-row>
        <div class="result-actions">
          <el-button
            v-if="decryptResult.status === 'success' && decryptResult.downloadUrl"
            type="primary"
            @click="downloadDecryptedFile"
          >
            下载解密文件
          </el-button>
          <el-button @click="decryptAnother">解密另一个文件</el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileList = ref<Array<any>>([])
const password = ref('')
const isDecrypting = ref(false)
const decryptResult = ref<any>(null)

const options = ref({
  removePassword: true,
  preserveMetadata: true
})

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const clearFile = () => {
  fileList.value = []
  decryptResult.value = null
  password.value = ''
}

const startDecrypt = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择PDF文件')
    return
  }

  if (!password.value) {
    ElMessage.error('请输入解密密码')
    return
  }

  isDecrypting.value = true

  // 模拟解密过程
  try {
    // 模拟解密延迟
    await new Promise(resolve => setTimeout(resolve, 1500))

    const originalFile = fileList.value[0]

    // 模拟密码验证
    const isPasswordCorrect = password.value === 'test123' // 模拟正确密码

    if (isPasswordCorrect) {
      decryptResult.value = {
        originalName: originalFile.name,
        decryptedName: originalFile.name.replace(/\.pdf$/, '_decrypted.pdf'),
        status: 'success' as const,
        message: 'PDF文件已成功解密',
        downloadUrl: URL.createObjectURL(originalFile.raw)
      }
      ElMessage.success('PDF解密完成')
    } else {
      decryptResult.value = {
        originalName: originalFile.name,
        decryptedName: '',
        status: 'error' as const,
        message: '密码错误，解密失败'
      }
      ElMessage.error('解密失败，请检查密码')
    }

    isDecrypting.value = false
  } catch (error) {
    isDecrypting.value = false
    ElMessage.error('解密失败')
    decryptResult.value = {
      originalName: fileList.value[0]?.name || '',
      decryptedName: '',
      status: 'error' as const,
      message: '解密过程中发生错误'
    }
  }
}

const downloadDecryptedFile = () => {
  if (decryptResult.value?.downloadUrl) {
    const link = document.createElement('a')
    link.href = decryptResult.value.downloadUrl
    link.download = decryptResult.value.decryptedName
    link.click()
  }
}

const decryptAnother = () => {
  fileList.value = []
  decryptResult.value = null
  password.value = ''
}
</script>

<style scoped>
.pdf-decrypt {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.decrypt-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.upload-section {
  flex: 1;
  min-width: 300px;
}

.decrypt-settings {
  flex: 1;
  min-width: 300px;
}

.result-section {
  margin-top: 30px;
}

.result-item {
  margin-bottom: 10px;
}

.result-label {
  font-weight: bold;
  margin-right: 10px;
}

.result-info {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.decrypt-tip {
  margin-top: 15px;
}

.result-actions {
  margin-top: 20px;
  text-align: right;
}

@media (max-width: 768px) {
  .decrypt-container {
    flex-direction: column;
  }
}
</style>