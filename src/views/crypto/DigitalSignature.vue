<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const originalData = ref('')
const signature = ref('')
const publicKey = ref('')
const isVerifying = ref(false)
const verificationResult = ref<any>(null)

// 验证数字签名
const verifySignature = async () => {
  if (!originalData.value) {
    ElMessage.error('请输入原始数据')
    return
  }

  if (!signature.value) {
    ElMessage.error('请输入签名')
    return
  }

  if (!publicKey.value) {
    ElMessage.error('请输入公钥')
    return
  }

  isVerifying.value = true
  verificationResult.value = null

  try {
    // 模拟数字签名验证，实际项目中可以使用加密库
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 模拟验证结果
    const isValid = Math.random() > 0.3 // 70%的概率验证成功
    verificationResult.value = {
      valid: isValid,
      message: isValid ? '签名验证成功' : '签名验证失败',
      data: originalData.value,
      signature: signature.value,
      publicKey: publicKey.value,
      timestamp: new Date().toISOString()
    }

    ElMessage.success(isValid ? '签名验证成功' : '签名验证失败')
  } catch (error) {
    ElMessage.error('验证失败')
  } finally {
    isVerifying.value = false
  }
}

// 生成示例数据
const generateExample = () => {
  originalData.value = 'Hello, world! This is a test message for digital signature verification.'
  signature.value = 'example_signature_1234567890'
  publicKey.value = `-----BEGIN PUBLIC KEY-----
example_public_key
-----END PUBLIC KEY-----`
  ElMessage.success('已生成示例数据')
}

// 清除输入
const clearInput = () => {
  originalData.value = ''
  signature.value = ''
  publicKey.value = ''
  verificationResult.value = null
  ElMessage.success('已清除输入')
}

// 复制验证结果
const copyResult = async () => {
  if (!verificationResult.value) {
    ElMessage.error('没有验证结果可复制')
    return
  }

  try {
    const result = verificationResult.value
    const text = `验证结果: ${result.valid ? '成功' : '失败'}\n` +
                `消息: ${result.data}\n` +
                `签名: ${result.signature}\n` +
                `公钥: ${result.publicKey}\n` +
                `时间戳: ${result.timestamp}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('验证结果已复制')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}
</script>

<template>
  <div class="digital-signature">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔏</span>
        数字签名验证
      </h1>
      <p class="tool-description">验证数字签名的有效性</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>输入数据</h3>
          <el-button type="info" size="small" @click="generateExample">
            <el-icon><MagicStick /></el-icon>
            生成示例
          </el-button>
        </div>

        <div class="input-grid">
          <div class="input-item">
            <el-form-item label="原始数据">
              <el-input
                v-model="originalData"
                type="textarea"
                rows="4"
                placeholder="请输入原始数据"
                class="textarea-input"
              />
            </el-form-item>
          </div>

          <div class="input-item">
            <el-form-item label="签名">
              <el-input
                v-model="signature"
                type="textarea"
                rows="4"
                placeholder="请输入签名"
                class="textarea-input"
              />
            </el-form-item>
          </div>

          <div class="input-item">
            <el-form-item label="公钥">
              <el-input
                v-model="publicKey"
                type="textarea"
                rows="4"
                placeholder="请输入公钥"
                class="textarea-input"
              />
            </el-form-item>
          </div>
        </div>

        <div class="action-buttons">
          <el-button
            type="primary"
            @click="verifySignature"
            :loading="isVerifying"
            :disabled="isVerifying"
          >
            <el-icon><Check /></el-icon>
            验证签名
          </el-button>
          <el-button
            type="danger"
            @click="clearInput"
            :disabled="isVerifying"
          >
            <el-icon><Delete /></el-icon>
            清除
          </el-button>
        </div>
      </div>

      <!-- 验证结果 -->
      <div v-if="verificationResult" class="result-section">
        <div class="section-header">
          <h3>验证结果</h3>
          <el-button type="success" size="small" @click="copyResult">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>

        <div class="result-card" :class="{ 'valid': verificationResult.valid, 'invalid': !verificationResult.valid }">
          <div class="result-status">
            <div class="status-icon">{{ verificationResult.valid ? '✓' : '✗' }}</div>
            <div class="status-text">{{ verificationResult.message }}</div>
          </div>

          <div class="result-details">
            <div class="detail-row">
              <div class="detail-label">原始数据</div>
              <div class="detail-value">{{ verificationResult.data }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">签名</div>
              <div class="detail-value">{{ verificationResult.signature }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">公钥</div>
              <div class="detail-value">{{ verificationResult.publicKey }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">验证时间</div>
              <div class="detail-value">{{ verificationResult.timestamp }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入原始数据、签名和公钥</li>
        <li>点击"验证签名"按钮验证数字签名</li>
        <li>点击"生成示例"按钮生成示例数据</li>
        <li>查看验证结果和详细信息</li>
        <li>点击"复制结果"按钮复制验证结果</li>
        <li>点击"清除"按钮清除输入和结果</li>
        <li>本工具仅提供模拟验证，实际项目中需要使用真实的加密库</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.digital-signature {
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

.input-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.input-grid {
  display: grid;
  gap: 16px;
  margin-bottom: 24px;
}

.input-item {
  width: 100%;
}

.textarea-input {
  width: 100%;
  resize: vertical;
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

.result-section {
  margin-top: 24px;
}

.result-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
}

.result-card.valid {
  border-color: #10b981;
  background: #f0fdf4;
}

.result-card.invalid {
  border-color: #ef4444;
  background: #fef2f2;
}

.result-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  font-weight: 600;
}

.result-card.valid .result-status {
  background: #dcfce7;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.result-card.invalid .result-status {
  background: #fee2e2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.status-icon {
  font-size: 20px;
  font-weight: bold;
}

.result-details {
  margin-top: 16px;
}

.detail-row {
  display: flex;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e2e8f0;
}

.detail-row:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.detail-label {
  width: 100px;
  font-weight: 600;
  color: #334155;
}

.detail-value {
  flex: 1;
  color: #64748b;
  word-break: break-all;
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
  .digital-signature {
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

  .detail-row {
    flex-direction: column;
    gap: 4px;
  }

  .detail-label {
    width: 100%;
  }
}
</style>