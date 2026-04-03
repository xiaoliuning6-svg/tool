<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const password = ref('')
const showPassword = ref(false)

// 密码强度分析
const analyzePassword = (pwd: string) => {
  let score = 0
  const analysis = {
    length: pwd.length,
    hasLowercase: /[a-z]/.test(pwd),
    hasUppercase: /[A-Z]/.test(pwd),
    hasNumbers: /[0-9]/.test(pwd),
    hasSymbols: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd),
    hasSequential: /(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|123|234|345|456|567|678|789|890)/i.test(pwd),
    hasRepeating: /(.)\1{2,}/.test(pwd)
  }

  // 长度评分
  if (pwd.length >= 8) score += 25
  else if (pwd.length >= 6) score += 15
  else if (pwd.length >= 4) score += 5

  // 复杂度评分
  if (analysis.hasLowercase) score += 15
  if (analysis.hasUppercase) score += 15
  if (analysis.hasNumbers) score += 15
  if (analysis.hasSymbols) score += 20

  // 减分因素
  if (analysis.hasSequential) score -= 10
  if (analysis.hasRepeating) score -= 10

  // 确保分数在0-100之间
  score = Math.max(0, Math.min(100, score))

  return { score, analysis }
}

// 计算密码强度
const passwordStrength = computed(() => {
  if (!password.value) {
    return { 
      score: 0, 
      level: 'empty', 
      message: '请输入密码',
      analysis: {
        length: 0,
        hasLowercase: false,
        hasUppercase: false,
        hasNumbers: false,
        hasSymbols: false,
        hasSequential: false,
        hasRepeating: false
      }
    }
  }

  const { score, analysis } = analyzePassword(password.value)

  let level: string
  let message: string

  if (score < 20) {
    level = 'weak'
    message = '弱密码'
  } else if (score < 40) {
    level = 'fair'
    message = '一般'
  } else if (score < 60) {
    level = 'good'
    message = '良好'
  } else if (score < 80) {
    level = 'strong'
    message = '强'
  } else {
    level = 'very-strong'
    message = '非常强'
  }

  return { score, level, message, analysis }
})

// 获取强度颜色
const getStrengthColor = (level: string) => {
  const colors = {
    empty: '#e2e8f0',
    weak: '#ef4444',
    fair: '#f59e0b',
    good: '#3b82f6',
    strong: '#10b981',
    'very-strong': '#059669'
  }
  return colors[level as keyof typeof colors] || colors.empty
}

// 生成随机密码
const generateRandomPassword = () => {
  const length = 12
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+[]{}|;:,.<>?'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += charset.charAt(Math.floor(Math.random() * charset.length))
  }
  password.value = result
  ElMessage.success('已生成随机密码')
}

// 清除密码
const clearPassword = () => {
  password.value = ''
  ElMessage.success('已清除密码')
}

// 复制密码
const copyPassword = async () => {
  if (!password.value) {
    ElMessage.error('没有密码可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(password.value)
    ElMessage.success('密码已复制')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}
</script>

<template>
  <div class="password-strength">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔒</span>
        密码强度检测
      </h1>
      <p class="tool-description">检测密码强度并提供改进建议</p>
    </div>

    <div class="tool-content">
      <!-- 密码输入 -->
      <div class="password-section">
        <div class="section-header">
          <h3>输入密码</h3>
        </div>
        <div class="password-input-container">
          <el-input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="请输入密码"
            class="password-input"
            prefix-icon="Lock"
            :suffix-icon="showPassword ? 'View' : 'Hide'"
            @click:suffix="showPassword = !showPassword"
          />
          <el-button type="primary" @click="generateRandomPassword">
            <el-icon><MagicStick /></el-icon>
            生成密码
          </el-button>
          <el-button type="danger" @click="clearPassword">
            <el-icon><Delete /></el-icon>
            清除
          </el-button>
        </div>
      </div>

      <!-- 强度分析 -->
      <div v-if="password" class="strength-section">
        <div class="section-header">
          <h3>强度分析</h3>
          <el-button type="success" size="small" @click="copyPassword">
            <el-icon><CopyDocument /></el-icon>
            复制密码
          </el-button>
        </div>

        <!-- 强度指示器 -->
        <div class="strength-indicator">
          <div class="indicator-bar">
            <div
              class="indicator-fill"
              :style="{
                width: `${passwordStrength.score}%`,
                backgroundColor: getStrengthColor(passwordStrength.level)
              }"
            />
          </div>
          <div class="indicator-text">
            <span :style="{ color: getStrengthColor(passwordStrength.level) }">
              {{ passwordStrength.message }}
            </span>
            <span class="score">{{ passwordStrength.score }}/100</span>
          </div>
        </div>

        <!-- 详细分析 -->
        <div class="analysis-section">
          <h4>详细分析</h4>
          <div class="analysis-grid">
            <div class="analysis-item">
              <div class="analysis-label">密码长度</div>
              <div class="analysis-value" :class="{ 'pass': passwordStrength.analysis.length >= 8, 'fail': passwordStrength.analysis.length < 8 }">
                {{ passwordStrength.analysis.length }} 字符
                <span v-if="passwordStrength.analysis.length >= 8" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">小写字母</div>
              <div class="analysis-value" :class="{ 'pass': passwordStrength.analysis.hasLowercase, 'fail': !passwordStrength.analysis.hasLowercase }">
                {{ passwordStrength.analysis.hasLowercase ? '有' : '无' }}
                <span v-if="passwordStrength.analysis.hasLowercase" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">大写字母</div>
              <div class="analysis-value" :class="{ 'pass': passwordStrength.analysis.hasUppercase, 'fail': !passwordStrength.analysis.hasUppercase }">
                {{ passwordStrength.analysis.hasUppercase ? '有' : '无' }}
                <span v-if="passwordStrength.analysis.hasUppercase" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">数字</div>
              <div class="analysis-value" :class="{ 'pass': passwordStrength.analysis.hasNumbers, 'fail': !passwordStrength.analysis.hasNumbers }">
                {{ passwordStrength.analysis.hasNumbers ? '有' : '无' }}
                <span v-if="passwordStrength.analysis.hasNumbers" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">特殊字符</div>
              <div class="analysis-value" :class="{ 'pass': passwordStrength.analysis.hasSymbols, 'fail': !passwordStrength.analysis.hasSymbols }">
                {{ passwordStrength.analysis.hasSymbols ? '有' : '无' }}
                <span v-if="passwordStrength.analysis.hasSymbols" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">连续字符</div>
              <div class="analysis-value" :class="{ 'pass': !passwordStrength.analysis.hasSequential, 'fail': passwordStrength.analysis.hasSequential }">
                {{ passwordStrength.analysis.hasSequential ? '有' : '无' }}
                <span v-if="!passwordStrength.analysis.hasSequential" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-label">重复字符</div>
              <div class="analysis-value" :class="{ 'pass': !passwordStrength.analysis.hasRepeating, 'fail': passwordStrength.analysis.hasRepeating }">
                {{ passwordStrength.analysis.hasRepeating ? '有' : '无' }}
                <span v-if="!passwordStrength.analysis.hasRepeating" class="icon">✓</span>
                <span v-else class="icon">✗</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 改进建议 -->
        <div class="suggestions-section">
          <h4>改进建议</h4>
          <ul class="suggestions-list">
            <li v-if="passwordStrength.analysis.length < 8">密码长度应至少为8个字符</li>
            <li v-if="!passwordStrength.analysis.hasLowercase">添加小写字母</li>
            <li v-if="!passwordStrength.analysis.hasUppercase">添加大写字母</li>
            <li v-if="!passwordStrength.analysis.hasNumbers">添加数字</li>
            <li v-if="!passwordStrength.analysis.hasSymbols">添加特殊字符（如 !@#$%^&*）</li>
            <li v-if="passwordStrength.analysis.hasSequential">避免使用连续字符（如 123, abc）</li>
            <li v-if="passwordStrength.analysis.hasRepeating">避免使用重复字符（如 AAA, 111）</li>
            <li v-if="passwordStrength.score >= 80">密码强度良好，继续保持！</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>使用说明</h3>
      <ul class="info-list">
        <li>输入密码进行强度检测</li>
        <li>点击眼睛图标显示/隐藏密码</li>
        <li>点击"生成密码"按钮生成随机强密码</li>
        <li>查看强度分析和改进建议</li>
        <li>点击"复制密码"按钮复制密码到剪贴板</li>
        <li>点击"清除"按钮清除输入</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.password-strength {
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

.password-section {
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

.password-input-container {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.password-input {
  flex: 1;
  min-width: 300px;
}

.strength-section {
  margin-top: 24px;
}

.strength-indicator {
  margin-bottom: 24px;
}

.indicator-bar {
  height: 10px;
  background: #e2e8f0;
  border-radius: 5px;
  overflow: hidden;
  margin-bottom: 8px;
}

.indicator-fill {
  height: 100%;
  transition: width 0.5s ease, background-color 0.5s ease;
  border-radius: 5px;
}

.indicator-text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
}

.score {
  color: #64748b;
  font-size: 12px;
}

.analysis-section {
  margin-bottom: 24px;
}

.analysis-section h4,
.suggestions-section h4 {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
  margin-top: 0;
}

.analysis-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.analysis-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background: #f8fafc;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.analysis-label {
  font-size: 13px;
  color: #64748b;
}

.analysis-value {
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.analysis-value.pass {
  color: #10b981;
}

.analysis-value.fail {
  color: #ef4444;
}

.analysis-value .icon {
  font-size: 12px;
  font-weight: bold;
}

.suggestions-section {
  margin-top: 24px;
}

.suggestions-list {
  margin: 0;
  padding-left: 20px;
}

.suggestions-list li {
  font-size: 13px;
  color: #334155;
  margin-bottom: 4px;
  line-height: 1.4;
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
  .password-strength {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .password-input-container {
    flex-direction: column;
  }

  .password-input {
    min-width: 100%;
  }

  .analysis-grid {
    grid-template-columns: 1fr;
  }
}
</style>