<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const regexPattern = ref('')
const testText = ref('')
const replacementText = ref('')
const regexFlags = ref({
  global: true,
  ignoreCase: false,
  multiline: false,
  dotAll: false,
  unicode: false,
  sticky: false
})

const matchResults = ref<{
  fullMatch: string
  groups: string[]
  index: number
  input: string
}[]>([])

const replacementResult = ref('')
const isValidRegex = ref(true)
const errorMessage = ref('')

const getFlagsString = computed(() => {
  let flags = ''
  if (regexFlags.value.global) flags += 'g'
  if (regexFlags.value.ignoreCase) flags += 'i'
  if (regexFlags.value.multiline) flags += 'm'
  if (regexFlags.value.dotAll) flags += 's'
  if (regexFlags.value.unicode) flags += 'u'
  if (regexFlags.value.sticky) flags += 'y'
  return flags
})

const testRegex = () => {
  if (!regexPattern.value) {
    ElMessage.warning('请输入正则表达式')
    return
  }

  try {
    const regex = new RegExp(regexPattern.value, getFlagsString.value)
    const results: typeof matchResults.value = []

    if (regexFlags.value.global) {
      let match
      while ((match = regex.exec(testText.value)) !== null) {
        results.push({
          fullMatch: match[0],
          groups: match.slice(1),
          index: match.index,
          input: match.input
        })

        if (!regex.global) break
      }
    } else {
      const match = regex.exec(testText.value)
      if (match) {
        results.push({
          fullMatch: match[0],
          groups: match.slice(1),
          index: match.index,
          input: match.input
        })
      }
    }

    matchResults.value = results
    isValidRegex.value = true
    errorMessage.value = ''
  } catch (error: any) {
    isValidRegex.value = false
    errorMessage.value = error.message
    matchResults.value = []
  }
}

const replaceRegex = () => {
  if (!regexPattern.value) {
    ElMessage.warning('请输入正则表达式')
    return
  }

  try {
    const regex = new RegExp(regexPattern.value, getFlagsString.value)
    replacementResult.value = testText.value.replace(regex, replacementText.value)
    isValidRegex.value = true
    errorMessage.value = ''
  } catch (error: any) {
    isValidRegex.value = false
    errorMessage.value = error.message
    replacementResult.value = ''
  }
}

const copyResults = async () => {
  const text = matchResults.value.map(match => match.fullMatch).join('\n')
  if (!text) {
    ElMessage.warning('没有匹配结果可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

const copyReplacement = async () => {
  if (!replacementResult.value) {
    ElMessage.warning('没有替换结果可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(replacementResult.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

const clearAll = () => {
  regexPattern.value = ''
  testText.value = ''
  replacementText.value = ''
  matchResults.value = []
  replacementResult.value = ''
  isValidRegex.value = true
  errorMessage.value = ''
}

// 监听输入变化自动测试
watch([regexPattern, testText, () => getFlagsString.value], () => {
  testRegex()
  replaceRegex()
}, { deep: true })
</script>

<template>
  <div class="regex-tester">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔍</span>
        正则表达式测试器
      </h1>
      <p class="tool-description">测试正则表达式匹配和替换功能</p>
    </div>

    <div class="tool-content">
      <!-- 正则表达式输入 -->
      <div class="input-section">
        <div class="section-header">
          <h3>正则表达式</h3>
        </div>
        <div class="regex-input-wrapper">
          <el-input
            v-model="regexPattern"
            placeholder="输入正则表达式，例如：\\d+"
            :class="{ 'is-invalid': !isValidRegex }"
            clearable
          />
          <div v-if="!isValidRegex" class="error-message">
            {{ errorMessage }}
          </div>
        </div>

        <!-- 正则标志 -->
        <div class="regex-flags">
          <div class="flags-title">标志选项：</div>
          <div class="flags-grid">
            <el-checkbox v-model="regexFlags.global" label="global (g)" border>
              全局匹配
            </el-checkbox>
            <el-checkbox v-model="regexFlags.ignoreCase" label="ignoreCase (i)" border>
              忽略大小写
            </el-checkbox>
            <el-checkbox v-model="regexFlags.multiline" label="multiline (m)" border>
              多行模式
            </el-checkbox>
            <el-checkbox v-model="regexFlags.dotAll" label="dotAll (s)" border>
              点匹配所有字符
            </el-checkbox>
            <el-checkbox v-model="regexFlags.unicode" label="unicode (u)" border>
              Unicode模式
            </el-checkbox>
            <el-checkbox v-model="regexFlags.sticky" label="sticky (y)" border>
              粘性匹配
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- 测试文本 -->
      <div class="input-section">
        <div class="section-header">
          <h3>测试文本</h3>
        </div>
        <el-input
          v-model="testText"
          type="textarea"
          :rows="6"
          placeholder="输入要测试的文本..."
          clearable
        />
      </div>

      <!-- 匹配结果 -->
      <div class="results-section">
        <div class="section-header">
          <h3>匹配结果</h3>
          <el-button type="primary" size="small" @click="copyResults" :disabled="matchResults.length === 0">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="results-list">
          <div v-if="matchResults.length === 0" class="no-results">
            {{ isValidRegex ? '无匹配结果' : '正则表达式错误' }}
          </div>
          <div
            v-for="(match, index) in matchResults"
            :key="index"
            class="match-item"
          >
            <div class="match-header">
              <span class="match-index">匹配 {{ index + 1 }}</span>
              <span class="match-position">位置: {{ match.index }}</span>
            </div>
            <div class="match-content">
              <div class="match-full">
                <strong>完整匹配:</strong> {{ match.fullMatch }}
              </div>
              <div v-if="match.groups.length > 0" class="match-groups">
                <strong>分组:</strong>
                <div
                  v-for="(group, groupIndex) in match.groups"
                  :key="groupIndex"
                  class="group-item"
                >
                  分组 {{ groupIndex + 1 }}: {{ group || '(空)' }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 替换功能 -->
      <div class="input-section">
        <div class="section-header">
          <h3>替换功能</h3>
        </div>
        <el-input
          v-model="replacementText"
          placeholder="输入替换文本，可使用 $1, $2 等引用分组"
          clearable
        />
      </div>

      <!-- 替换结果 -->
      <div class="results-section">
        <div class="section-header">
          <h3>替换结果</h3>
          <el-button type="success" size="small" @click="copyReplacement" :disabled="!replacementResult">
            <el-icon><CopyDocument /></el-icon>
            复制结果
          </el-button>
        </div>
        <div class="replacement-result">
          <div v-if="!replacementResult" class="no-results">
            {{ isValidRegex ? '替换结果将显示在这里' : '正则表达式错误' }}
          </div>
          <pre v-else>{{ replacementResult }}</pre>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="testRegex">
        <el-icon><Search /></el-icon>
        测试正则
      </el-button>
      <el-button type="success" @click="replaceRegex">
        <el-icon><RefreshLeft /></el-icon>
        执行替换
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.regex-tester {
  max-width: 1200px;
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

.regex-input-wrapper {
  position: relative;
}

.regex-input-wrapper :deep(.el-input__wrapper) {
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

.regex-input-wrapper :deep(.el-input__wrapper.is-invalid) {
  border-color: #f5222d;
  box-shadow: 0 0 0 2px rgba(245, 34, 45, 0.2);
}

.regex-input-wrapper :deep(.el-input__wrapper:hover) {
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
}

.error-message {
  color: #f5222d;
  font-size: 12px;
  margin-top: 4px;
  padding: 4px 8px;
  background: rgba(245, 34, 45, 0.1);
  border-radius: 4px;
  border-left: 3px solid #f5222d;
}

.regex-flags {
  margin-top: 16px;
}

.flags-title {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 12px;
}

.flags-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.flags-grid :deep(.el-checkbox) {
  width: 100%;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.flags-grid :deep(.el-checkbox:hover) {
  background: #f8fafc;
}

.results-section {
  margin-bottom: 24px;
}

.results-list {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  background: #f8fafc;
}

.no-results {
  text-align: center;
  color: #94a3b8;
  padding: 32px;
  font-style: italic;
}

.match-item {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  transition: all 0.2s ease;
}

.match-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.match-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e2e8f0;
}

.match-index {
  font-size: 14px;
  font-weight: 600;
  color: #1a73e8;
}

.match-position {
  font-size: 12px;
  color: #64748b;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 10px;
}

.match-content {
  font-size: 14px;
  line-height: 1.5;
}

.match-full {
  margin-bottom: 8px;
  word-break: break-all;
}

.match-groups {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e2e8f0;
}

.group-item {
  font-size: 13px;
  color: #64748b;
  margin-top: 4px;
  padding-left: 16px;
  position: relative;
}

.group-item::before {
  content: '•';
  position: absolute;
  left: 6px;
  color: #1a73e8;
}

.replacement-result {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  background: white;
  min-height: 100px;
}

.replacement-result pre {
  margin: 0;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
  color: #334155;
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
.results-list::-webkit-scrollbar {
  width: 6px;
}

.results-list::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.results-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.results-list::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .regex-tester {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .flags-grid {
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
