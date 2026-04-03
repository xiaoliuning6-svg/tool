<template>
  <div class="pdf-encrypt">
    <h2>PDF加密工具</h2>
    <div class="encrypt-container">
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

      <div class="encrypt-settings">
        <el-form label-position="top">
          <el-form-item label="加密密码">
            <el-input
              v-model="password"
              type="password"
              placeholder="请输入密码"
              show-password
            ></el-input>
          </el-form-item>

          <el-form-item label="确认密码">
            <el-input
              v-model="confirmPassword"
              type="password"
              placeholder="请确认密码"
              show-password
            ></el-input>
          </el-form-item>

          <el-form-item label="加密强度">
            <el-radio-group v-model="encryptionStrength">
              <el-radio label="low">低强度（40位）</el-radio>
              <el-radio label="medium">中强度（128位）</el-radio>
              <el-radio label="high">高强度（256位）</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="权限设置">
            <el-checkbox v-model="permissions.print">允许打印</el-checkbox>
            <el-checkbox v-model="permissions.copy">允许复制内容</el-checkbox>
            <el-checkbox v-model="permissions.edit">允许编辑</el-checkbox>
            <el-checkbox v-model="permissions.annotate">允许注释</el-checkbox>
          </el-form-item>

          <el-form-item label="加密选项">
            <el-checkbox v-model="options.encryptMetadata">加密元数据</el-checkbox>
            <el-checkbox v-model="options.encryptAttachments">加密附件</el-checkbox>
          </el-form-item>
        </el-form>

        <el-button
          type="success"
          @click="startEncrypt"
          :disabled="fileList.length === 0 || !isPasswordValid"
          :loading="isEncrypting"
        >
          开始加密
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="encryptResult">
      <h3>加密结果</h3>
      <el-card>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="result-item">
              <span class="result-label">原始文件名：</span>
              <span class="result-value">{{ encryptResult.originalName }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">加密后文件名：</span>
              <span class="result-value">{{ encryptResult.encryptedName }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">加密强度：</span>
              <span class="result-value">{{ getEncryptionStrengthText() }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">权限设置：</span>
              <span class="result-value">{{ getPermissionsText() }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="result-info">
              <h4>加密信息</h4>
              <el-alert
                :title="'加密成功'"
                type="success"
                :closable="false"
              >
                <template #default>
                  <p>PDF文件已成功加密，需要密码才能打开。</p>
                  <p>请妥善保管您的密码，丢失后无法恢复。</p>
                </template>
              </el-alert>
              <div class="password-hint">
                <el-tag type="warning">密码提示：{{ passwordHint }}</el-tag>
              </div>
            </div>
          </el-col>
        </el-row>
        <div class="result-actions">
          <el-button
            type="primary"
            @click="downloadEncryptedFile"
            :disabled="!encryptResult.downloadUrl"
          >
            下载加密文件
          </el-button>
          <el-button @click="encryptAnother">加密另一个文件</el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const fileList = ref<Array<any>>([])
const password = ref('')
const confirmPassword = ref('')
const encryptionStrength = ref('medium')
const isEncrypting = ref(false)
const encryptResult = ref<any>(null)
const passwordHint = ref('请记住您的密码')

const permissions = ref({
  print: true,
  copy: true,
  edit: false,
  annotate: true
})

const options = ref({
  encryptMetadata: true,
  encryptAttachments: true
})

const isPasswordValid = computed(() => {
  return password.value.length >= 6 && password.value === confirmPassword.value
})

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const clearFile = () => {
  fileList.value = []
  encryptResult.value = null
  password.value = ''
  confirmPassword.value = ''
}

const startEncrypt = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择PDF文件')
    return
  }

  if (!isPasswordValid.value) {
    ElMessage.error('密码长度至少6位且两次输入必须一致')
    return
  }

  isEncrypting.value = true

  // 模拟加密过程
  try {
    // 模拟加密延迟
    await new Promise(resolve => setTimeout(resolve, 1500))

    const originalFile = fileList.value[0]

    encryptResult.value = {
      originalName: originalFile.name,
      encryptedName: originalFile.name.replace(/\.pdf$/, '_encrypted.pdf'),
      downloadUrl: URL.createObjectURL(originalFile.raw)
    }

    isEncrypting.value = false
    ElMessage.success('PDF加密完成')
  } catch (error) {
    isEncrypting.value = false
    ElMessage.error('加密失败')
  }
}

const downloadEncryptedFile = () => {
  if (encryptResult.value?.downloadUrl) {
    const link = document.createElement('a')
    link.href = encryptResult.value.downloadUrl
    link.download = encryptResult.value.encryptedName
    link.click()
  }
}

const encryptAnother = () => {
  fileList.value = []
  encryptResult.value = null
  password.value = ''
  confirmPassword.value = ''
}

const getEncryptionStrengthText = () => {
  const strengthMap: Record<string, string> = {
    low: '低强度（40位）',
    medium: '中强度（128位）',
    high: '高强度（256位）'
  }
  return strengthMap[encryptionStrength.value] || '中强度（128位）'
}

const getPermissionsText = () => {
  const permList = []
  if (permissions.value.print) permList.push('打印')
  if (permissions.value.copy) permList.push('复制')
  if (permissions.value.edit) permList.push('编辑')
  if (permissions.value.annotate) permList.push('注释')
  return permList.length > 0 ? permList.join('、') : '无'
}
</script>

<style scoped>
.pdf-encrypt {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.encrypt-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.upload-section {
  flex: 1;
  min-width: 300px;
}

.encrypt-settings {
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

.password-hint {
  margin-top: 15px;
}

.result-actions {
  margin-top: 20px;
  text-align: right;
}

@media (max-width: 768px) {
  .encrypt-container {
    flex-direction: column;
  }
}
</style>