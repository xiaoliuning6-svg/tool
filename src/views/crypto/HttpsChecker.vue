<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const url = ref('')
const isChecking = ref(false)
const certificateInfo = ref<any>(null)

// 验证URL格式
const validateUrl = (input: string): boolean => {
  try {
    new URL(input)
    return true
  } catch {
    return false
  }
}

// 检查HTTPS证书
const checkCertificate = async () => {
  if (!url.value) {
    ElMessage.error('请输入网站URL')
    return
  }

  if (!validateUrl(url.value)) {
    ElMessage.error('请输入有效的URL格式')
    return
  }

  isChecking.value = true
  certificateInfo.value = null

  try {
    // 模拟证书检查，实际项目中可以使用SSL证书API
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 模拟证书信息
    certificateInfo.value = {
      url: url.value,
      valid: true,
      issuer: 'Let\'s Encrypt Authority X3',
      subject: 'example.com',
      validFrom: '2023-01-01',
      validTo: '2024-01-01',
      serialNumber: '1234567890ABCDEF',
      signatureAlgorithm: 'SHA256withRSA',
      keyAlgorithm: 'RSA',
      keyLength: 2048,
      fingerprint: 'A1:B2:C3:D4:E5:F6:G7:H8:I9:J0:K1:L2:M3:N4:O5:P6',
      extensions: [
        'Subject Alternative Name: DNS:example.com, DNS:www.example.com',
        'Authority Information Access: OCSP - URI:http://ocsp.letsencrypt.org',
        'Certificate Policies: Policy: 2.23.140.1.2.1 (CPS)',
        'Extended Key Usage: TLS Web Server Authentication, TLS Web Client Authentication'
      ]
    }

    ElMessage.success('证书检查成功')
  } catch (error) {
    ElMessage.error('证书检查失败')
  } finally {
    isChecking.value = false
  }
}

// 清除输入
const clearInput = () => {
  url.value = ''
  certificateInfo.value = null
  ElMessage.success('已清除输入')
}

// 复制证书信息
const copyCertificateInfo = async () => {
  if (!certificateInfo.value) {
    ElMessage.error('没有证书信息可复制')
    return
  }

  try {
    const info = certificateInfo.value
    const text = `URL: ${info.url}\n` +
                `证书状态: ${info.valid ? '有效' : '无效'}\n` +
                `颁发者: ${info.issuer}\n` +
                `主题: ${info.subject}\n` +
                `有效期开始: ${info.validFrom}\n` +
                `有效期结束: ${info.validTo}\n` +
                `序列号: ${info.serialNumber}\n` +
                `签名算法: ${info.signatureAlgorithm}\n` +
                `密钥算法: ${info.keyAlgorithm}\n` +
                `密钥长度: ${info.keyLength}位\n` +
                `指纹: ${info.fingerprint}`

    await navigator.clipboard.writeText(text)
    ElMessage.success('证书信息已复制')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}
</script>

<template>
  <div class="https-checker">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔐</span>
        HTTPS证书检查
      </h1>
      <p class="tool-description">检查网站SSL证书信息</p>
    </div>

    <div class="tool-content">
      <!-- URL输入 -->
      <div class="url-section">
        <div class="section-header">
          <h3>网站URL</h3>
        </div>
        <div class="url-input-container">
          <el-input
            v-model="url"
            placeholder="请输入网站URL，例如：https://example.com"
            class="url-input"
            prefix-icon="Link"
          />
          <el-button
            type="primary"
            @click="checkCertificate"
            :loading="isChecking"
            :disabled="isChecking"
          >
            <el-icon><View /></el-icon>
            检查证书
          </el-button>
          <el-button
            type="danger"
            @click="clearInput"
            :disabled="isChecking"
          >
            <el-icon><Delete /></el-icon>
            清除
          </el-button>
        </div>
      </div>

      <!-- 证书信息 -->
      <div v-if="certificateInfo" class="certificate-section">
        <div class="section-header">
          <h3>证书信息</h3>
          <el-button type="success" size="small" @click="copyCertificateInfo">
            <el-icon><CopyDocument /></el-icon>
            复制信息
          </el-button>
        </div>

        <div class="certificate-card">
          <div class="certificate-status" :class="{ 'valid': certificateInfo.valid, 'invalid': !certificateInfo.valid }">
            <div class="status-icon">{{ certificateInfo.valid ? '✓' : '✗' }}</div>
            <div class="status-text">{{ certificateInfo.valid ? '证书有效' : '证书无效' }}</div>
          </div>

          <div class="certificate-details">
            <div class="detail-row">
              <div class="detail-label">URL</div>
              <div class="detail-value">{{ certificateInfo.url }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">颁发者</div>
              <div class="detail-value">{{ certificateInfo.issuer }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">主题</div>
              <div class="detail-value">{{ certificateInfo.subject }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">有效期开始</div>
              <div class="detail-value">{{ certificateInfo.validFrom }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">有效期结束</div>
              <div class="detail-value">{{ certificateInfo.validTo }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">序列号</div>
              <div class="detail-value">{{ certificateInfo.serialNumber }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">签名算法</div>
              <div class="detail-value">{{ certificateInfo.signatureAlgorithm }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">密钥算法</div>
              <div class="detail-value">{{ certificateInfo.keyAlgorithm }}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">密钥长度</div>
              <div class="detail-value">{{ certificateInfo.keyLength }}位</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">指纹</div>
              <div class="detail-value">{{ certificateInfo.fingerprint }}</div>
            </div>
          </div>

          <!-- 扩展信息 -->
          <div v-if="certificateInfo.extensions && certificateInfo.extensions.length > 0" class="extensions-section">
            <h4>扩展信息</h4>
            <ul class="extensions-list">
              <li v-for="(extension, index) in certificateInfo.extensions" :key="index">
                {{ extension }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入网站URL（必须包含https://前缀）</li>
        <li>点击"检查证书"按钮查看证书信息</li>
        <li>查看证书的颁发者、主题、有效期等信息</li>
        <li>点击"复制信息"按钮复制证书详情</li>
        <li>点击"清除"按钮清除输入和结果</li>
        <li>本工具仅提供模拟证书信息，实际项目中需要使用真实的SSL证书API</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.https-checker {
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

.url-section {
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

.url-input-container {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.url-input {
  flex: 1;
  min-width: 300px;
}

.certificate-section {
  margin-top: 24px;
}

.certificate-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
}

.certificate-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  font-weight: 600;
}

.certificate-status.valid {
  background: #dcfce7;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.certificate-status.invalid {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.status-icon {
  font-size: 20px;
  font-weight: bold;
}

.certificate-details {
  margin-bottom: 20px;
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
  width: 120px;
  font-weight: 600;
  color: #334155;
}

.detail-value {
  flex: 1;
  color: #64748b;
  word-break: break-all;
}

.extensions-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}

.extensions-section h4 {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
  margin-top: 0;
}

.extensions-list {
  margin: 0;
  padding-left: 20px;
}

.extensions-list li {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
  line-height: 1.4;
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
  .https-checker {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .url-input-container {
    flex-direction: column;
  }

  .url-input {
    min-width: 100%;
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