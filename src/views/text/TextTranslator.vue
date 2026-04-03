<template>
  <div class="tool-container">
    <h2 class="tool-title">文本翻译工具</h2>
    <div class="tool-description">
      支持多种语言之间的文本翻译，输入文本后选择目标语言进行翻译。
    </div>

    <div class="tool-content">
      <!-- 语言选择 -->
      <div class="language-selector">
        <div class="language-item">
          <label>源语言</label>
          <el-select v-model="sourceLanguage" class="language-select">
            <el-option
              v-for="lang in languages"
              :key="lang.value"
              :label="lang.label"
              :value="lang.value"
            />
          </el-select>
        </div>

        <el-button type="text" @click="swapLanguages" class="swap-button">
          <el-icon><Refresh /></el-icon>
        </el-button>

        <div class="language-item">
          <label>目标语言</label>
          <el-select v-model="targetLanguage" class="language-select">
            <el-option
              v-for="lang in languages"
              :key="lang.value"
              :label="lang.label"
              :value="lang.value"
            />
          </el-select>
        </div>
      </div>

      <!-- 文本输入输出 -->
      <div class="translation-container">
        <div class="input-section">
          <div class="section-header">
            <span>输入文本</span>
            <el-button type="text" size="small" @click="clearInput">
              清空
            </el-button>
          </div>
          <el-input
            type="textarea"
            :rows="8"
            v-model="inputText"
            placeholder="请输入要翻译的文本..."
            class="text-input"
          />
        </div>

        <div class="action-buttons">
          <el-button type="primary" @click="translate" :loading="loading" :disabled="loading || !inputText.trim()">
            翻译
          </el-button>
        </div>

        <div class="output-section">
          <div class="section-header">
            <span>翻译结果</span>
            <el-button type="text" size="small" @click="copyResult">
              复制
            </el-button>
            <el-button type="text" size="small" @click="clearOutput">
              清空
            </el-button>
          </div>
          <el-input
            type="textarea"
            :rows="8"
            v-model="outputText"
            readonly
            class="text-output"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'

// 响应式数据
const sourceLanguage = ref('auto')
const targetLanguage = ref('zh')
const inputText = ref('')
const outputText = ref('')
const loading = ref(false)

// 支持的语言列表
const languages = [
  { value: 'auto', label: '自动检测' },
  { value: 'zh', label: '中文' },
  { value: 'en', label: '英语' },
  { value: 'ja', label: '日语' },
  { value: 'ko', label: '韩语' },
  { value: 'fr', label: '法语' },
  { value: 'de', label: '德语' },
  { value: 'es', label: '西班牙语' },
  { value: 'ru', label: '俄语' },
  { value: 'ar', label: '阿拉伯语' },
  { value: 'pt', label: '葡萄牙语' },
  { value: 'it', label: '意大利语' }
]

// 交换语言
const swapLanguages = () => {
  const temp = sourceLanguage.value
  sourceLanguage.value = targetLanguage.value
  targetLanguage.value = temp

  // 同时交换文本
  const tempText = inputText.value
  inputText.value = outputText.value
  outputText.value = tempText
}

// 翻译文本
const translate = () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入要翻译的文本')
    return
  }

  loading.value = true

  // 模拟翻译过程
  setTimeout(() => {
    // 简单的模拟翻译逻辑
    outputText.value = simulateTranslation(inputText.value, sourceLanguage.value, targetLanguage.value)
    loading.value = false
    ElMessage.success('翻译完成')
  }, 1000)
}

// 模拟翻译
const simulateTranslation = (text: string, source: string, target: string): string => {
  // 简单的模拟翻译
  const translations: Record<string, Record<string, string>> = {
    en: {
      zh: '这是一段模拟翻译文本。原文是：' + text,
      ja: 'これは翻訳されたテキストです。元のテキスト：' + text,
      ko: '이것은 번역된 텍스트입니다. 원본 텍스트:' + text
    },
    zh: {
      en: 'This is a simulated translation. Original text: ' + text,
      ja: 'これは翻訳されたテキストです。元のテキスト：' + text,
      ko: '이것은 번역된 텍스트입니다. 원본 텍스트:' + text
    },
    ja: {
      zh: '这是一段模拟翻译文本。原文是：' + text,
      en: 'This is a simulated translation. Original text: ' + text,
      ko: '이것은 번역된 텍스트입니다. 원본 텍스트:' + text
    }
  }

  if (translations[source] && translations[source][target]) {
    return translations[source][target]
  }

  // 默认翻译
  return `[${target === 'zh' ? '翻译结果' : 'Translation result'}] ${text}`
}

// 复制结果
const copyResult = () => {
  if (!outputText.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }

  navigator.clipboard.writeText(outputText.value)
    .then(() => {
      ElMessage.success('翻译结果已复制到剪贴板')
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制')
    })
}

// 清空输入
const clearInput = () => {
  inputText.value = ''
}

// 清空输出
const clearOutput = () => {
  outputText.value = ''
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

.language-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.language-item {
  flex: 1;
  min-width: 150px;
}

.language-item label {
  display: block;
  margin-bottom: 5px;
  color: #333;
  font-weight: 500;
}

.language-select {
  width: 100%;
}

.swap-button {
  font-size: 20px;
  color: #409eff;
}

.translation-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-section,
.output-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  border: 1px solid #e4e7ed;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  color: #333;
  font-weight: 500;
}

.section-header span {
  flex: 1;
}

.text-input,
.text-output {
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
}

.action-buttons {
  display: flex;
  justify-content: center;
  margin: 10px 0;
}

@media (max-width: 768px) {
  .tool-container {
    padding: 10px;
  }

  .language-selector {
    flex-direction: column;
    align-items: stretch;
  }

  .language-item {
    width: 100%;
  }

  .swap-button {
    align-self: center;
  }
}
</style>