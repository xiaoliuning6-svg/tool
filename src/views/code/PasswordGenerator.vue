<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const passwordLength = ref(12)
const includeUppercase = ref(true)
const includeLowercase = ref(true)
const includeNumbers = ref(true)
const includeSymbols = ref(true)
const passwordCount = ref(5)
const generatedPasswords = ref<string[]>([])
const excludeSimilar = ref(false)
const excludeAmbiguous = ref(false)

// 字符集
const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz'
const numberChars = '0123456789'
const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?'
const similarChars = 'il1Lo0O'
const ambiguousChars = [ '{', '}', '[', ']', '(', ')', '/', '\\', '"', '`', '~' ].join('')

// 生成密码
const generatePasswords = () => {
  const passwords: string[] = []

  // 检查至少选择了一种字符类型
  if (!includeUppercase.value && !includeLowercase.value && !includeNumbers.value && !includeSymbols.value) {
    ElMessage.warning('请至少选择一种字符类型')
    return
  }

  // 构建字符集
  let charSet = ''
  if (includeUppercase.value) charSet += uppercaseChars
  if (includeLowercase.value) charSet += lowercaseChars
  if (includeNumbers.value) charSet += numberChars
  if (includeSymbols.value) charSet += symbolChars

  // 排除相似字符
  if (excludeSimilar.value) {
    charSet = charSet.split('').filter(char => !similarChars.includes(char)).join('')
  }

  // 排除歧义字符
  if (excludeAmbiguous.value) {
    charSet = charSet.split('').filter(char => !ambiguousChars.includes(char)).join('')
  }

  if (charSet.length === 0) {
    ElMessage.error('字符集为空，请调整设置')
    return
  }

  // 生成密码
  for (let i = 0; i < passwordCount.value; i++) {
    let password = ''
    for (let j = 0; j < passwordLength.value; j++) {
      const randomIndex = Math.floor(Math.random() * charSet.length)
      password += charSet[randomIndex]
    }
    passwords.push(password)
  }

  generatedPasswords.value = passwords
}

// 复制密码
const copyPassword = async (password: string) => {
  try {
    await navigator.clipboard.writeText(password)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 复制所有密码
const copyAllPasswords = async () => {
  if (generatedPasswords.value.length === 0) {
    ElMessage.warning('没有密码可复制')
    return
  }

  try {
    const text = generatedPasswords.value.join('\n')
    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  generatedPasswords.value = []
}

// 密码强度评估
const getPasswordStrength = (password: string): { strength: string, color: string } => {
  let score = 0

  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (includeUppercase.value && /[A-Z]/.test(password)) score += 1
  if (includeLowercase.value && /[a-z]/.test(password)) score += 1
  if (includeNumbers.value && /[0-9]/.test(password)) score += 1
  if (includeSymbols.value && /[!@#$%^&*()_+-=[]{}|;:,.<>?]/.test(password)) score += 1

  if (score <= 2) {
    return { strength: '弱', color: '#f5222d' }
  } else if (score <= 4) {
    return { strength: '中', color: '#faad14' }
  } else {
    return { strength: '强', color: '#52c41a' }
  }
}

// 初始化生成
generatePasswords()
</script>

<template>
  <div class="password-generator">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔐</span>
        随机密码生成器
      </h1>
      <p class="tool-description">生成安全、随机的密码</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">密码长度：</label>
            <el-slider v-model="passwordLength" :min="6" :max="50" :step="1" show-input />
          </div>
          <div class="option-item">
            <label class="option-label">生成数量：</label>
            <el-input-number v-model="passwordCount" :min="1" :max="20" size="large" />
          </div>
        </div>

        <!-- 字符类型选择 -->
        <div class="char-types">
          <div class="char-types-title">字符类型：</div>
          <div class="char-types-grid">
            <el-checkbox v-model="includeUppercase" border>
              大写字母 (A-Z)
            </el-checkbox>
            <el-checkbox v-model="includeLowercase" border>
              小写字母 (a-z)
            </el-checkbox>
            <el-checkbox v-model="includeNumbers" border>
              数字 (0-9)
            </el-checkbox>
            <el-checkbox v-model="includeSymbols" border>
              特殊字符 (!@#$%^&*)
            </el-checkbox>
            <el-checkbox v-model="excludeSimilar" border>
              排除相似字符 (il1Lo0O)
            </el-checkbox>
            <el-checkbox v-model="excludeAmbiguous" border>
              排除歧义字符 ({[()/\\'"`~})
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- 生成按钮 -->
      <div class="generate-section">
        <el-button type="primary" @click="generatePasswords" size="large">
          <el-icon><Refresh /></el-icon>
          生成密码
        </el-button>
      </div>

      <!-- 生成结果 -->
      <div class="results-section">
        <div class="section-header">
          <h3>生成结果</h3>
          <el-button type="success" size="small" @click="copyAllPasswords" :disabled="generatedPasswords.length === 0">
            <el-icon><CopyDocument /></el-icon>
            复制所有
          </el-button>
        </div>
        <div class="password-list">
          <div v-if="generatedPasswords.length === 0" class="no-results">
            点击生成按钮开始生成密码
          </div>
          <div
            v-for="(password, index) in generatedPasswords"
            :key="index"
            class="password-item"
          >
            <div class="password-content">
              <span class="password-index">{{ index + 1 }}</span>
              <span class="password-value">{{ password }}</span>
              <div class="password-strength">
                <span
                  class="strength-badge"
                  :style="{ backgroundColor: getPasswordStrength(password).color }"
                >
                  {{ getPasswordStrength(password).strength }}
                </span>
              </div>
            </div>
            <el-button type="primary" size="small" @click="copyPassword(password)">
              <el-icon><CopyDocument /></el-icon>
              复制
            </el-button>
          </div>
        </div>
      </div>

      <!-- 密码安全提示 -->
      <div class="security-tips">
        <div class="tips-header">
          <h3>安全提示</h3>
        </div>
        <ul class="tips-list">
          <li>密码长度至少8位</li>
          <li>包含多种字符类型</li>
          <li>定期更换密码</li>
          <li>不要在多个网站使用相同密码</li>
          <li>使用密码管理器存储密码</li>
        </ul>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="generatePasswords">
        <el-icon><Refresh /></el-icon>
        重新生成
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.password-generator {
  max-width: 900px;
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

.options-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.option-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.char-types {
  margin-top: 16px;
}

.char-types-title {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 12px;
}

.char-types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.char-types-grid :deep(.el-checkbox) {
  width: 100%;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.char-types-grid :deep(.el-checkbox:hover) {
  background: #f1f5f9;
}

.generate-section {
  text-align: center;
  margin: 24px 0;
}

.generate-section .el-button {
  min-width: 200px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
}

.results-section {
  margin-top: 24px;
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

.password-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px;
  background: #f8fafc;
}

.no-results {
  text-align: center;
  color: #94a3b8;
  padding: 64px;
  font-style: italic;
}

.password-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  margin-bottom: 8px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.password-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.password-content {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  overflow: hidden;
}

.password-index {
  font-size: 12px;
  font-weight: 600;
  color: #1a73e8;
  background: #eff6ff;
  padding: 2px 8px;
  border-radius: 10px;
  min-width: 24px;
  text-align: center;
}

.password-value {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  color: #334155;
  word-break: break-all;
  flex: 1;
}

.password-strength {
  display: flex;
  align-items: center;
}

.strength-badge {
  font-size: 12px;
  font-weight: 600;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  min-width: 36px;
  text-align: center;
}

.security-tips {
  margin-top: 24px;
  padding: 16px;
  background: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #bae7ff;
}

.tips-header {
  margin-bottom: 12px;
}

.tips-header h3 {
  font-size: 14px;
  font-weight: 600;
  color: #1890ff;
  margin: 0;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
}

.tips-list li {
  font-size: 13px;
  color: #334155;
  margin-bottom: 4px;
  line-height: 1.4;
}

.tool-footer {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}

.tool-footer .el-button {
  min-width: 120px;
  border-radius: 8px;
}

/* 滚动条样式 */
.password-list::-webkit-scrollbar {
  width: 6px;
}

.password-list::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.password-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.password-list::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .password-generator {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .char-types-grid {
    grid-template-columns: 1fr;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>
