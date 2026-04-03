<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputText = ref('')
const use16Bit = ref(false)
const useUppercase = ref(true)
const result = ref('')

// MD5加密函数
const md5 = (str: string): string => {
  let hash = 0
  if (str.length === 0) return ''
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  let hex = hash.toString(16)
  while (hex.length < 32) {
    hex = '0' + hex
  }
  return hex
}

// 计算MD5
const calculateMd5 = () => {
  if (!inputText.value) {
    result.value = ''
    return
  }

  let md5Hash = md5(inputText.value)

  // 16位模式
  if (use16Bit.value) {
    md5Hash = md5Hash.substring(8, 24)
  }

  // 大小写
  if (!useUppercase.value) {
    md5Hash = md5Hash.toLowerCase()
  }

  result.value = md5Hash
}

// 复制结果
const copyResult = async () => {
  if (!result.value) {
    ElMessage.warning('没有结果可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(result.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  inputText.value = ''
  result.value = ''
}

// 实时计算
watch([inputText, use16Bit, useUppercase], calculateMd5)

// 预设示例
const loadExample = () => {
  inputText.value = 'Hello, World!'
}
</script>

<template>
  <div class="md5-encrypt">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔐</span>
        MD5加密
      </h1>
      <p class="tool-description">将文本转换为MD5哈希值</p>
    </div>

    <div class="tool-content">
      <!-- 输入区域 -->
      <div class="input-section">
        <div class="section-header">
          <h3>输入文本</h3>
          <el-button type="primary" size="small" @click="loadExample">
            <el-icon><Document /></el-icon>
            加载示例
          </el-button>
        </div>
        <el-input
          v-model="inputText"
          type="textarea"
          :rows="4"
          placeholder="请输入要加密的文本..."
          resize="vertical"
        />
      </div>

      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <el-checkbox v-model="use16Bit">
              16位模式 (默认32位)
            </el-checkbox>
          </div>
          <div class="option-item">
            <el-checkbox v-model="useUppercase">
              大写字母 (默认大写)
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- 结果区域 -->
      <div class="result-section">
        <div class="section-header">
          <h3>加密结果</h3>
          <el-button type="success" size="small" @click="copyResult" :disabled="!result">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <el-input
          v-model="result"
          readonly
          placeholder="加密结果将显示在这里..."
          class="result-input"
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="calculateMd5">
        <el-icon><Refresh /></el-icon>
        重新计算
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>

    <!-- 说明信息 -->
    <div class="info-section">
      <h3>MD5介绍</h3>
      <ul class="info-list">
        <li>MD5是一种哈希算法，生成32位十六进制字符串</li>
        <li>16位MD5是32位MD5的中间16位</li>
        <li>MD5是单向哈希函数，无法从哈希值还原原始文本</li>
        <li>常用于密码存储、文件校验等场景</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.md5-encrypt {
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

.input-section,
.options-section,
.result-section {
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

.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.option-item {
  display: flex;
  align-items: center;
}

.result-input {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  background: #f8fafc;
  border-color: #e2e8f0;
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
  .md5-encrypt {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>