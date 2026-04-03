<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const uuidCount = ref(1)
const uuidVersion = ref('v4')
const uuidFormat = ref('standard')
const generatedUuids = ref<string[]>([])
const namespace = ref('')
const name = ref('')

// 生成UUID v1
const generateV1 = (): string => {
  let d = new Date().getTime()
  const uuid = 'xxxxxxxx-xxxx-1xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (d + Math.random() * 16) % 16 | 0
    d = Math.floor(d / 16)
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
  })
  return uuid
}

// 生成UUID v3
const generateV3 = async (namespace: string, name: string): Promise<string> => {
  const md5 = async (str: string): Promise<string> => {
    const crypto = window.crypto || (window as any).msCrypto
    const buffer = new TextEncoder().encode(str)
    const hash = await crypto.subtle.digest('MD5', buffer)
    const hex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
    return `${hex.substring(0, 8)}-${hex.substring(8, 12)}-3${hex.substring(13, 16)}-${hex.substring(16, 20)}-${hex.substring(20)}`
  }

  return await md5(namespace + name)
}

// 生成UUID v4
const generateV4 = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// 生成UUID v5
const generateV5 = async (namespace: string, name: string): Promise<string> => {
  const sha1 = async (str: string): Promise<string> => {
    const crypto = window.crypto || (window as any).msCrypto
    const buffer = new TextEncoder().encode(str)
    const hash = await crypto.subtle.digest('SHA-1', buffer)
    const hex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
    return `${hex.substring(0, 8)}-${hex.substring(8, 12)}-5${hex.substring(13, 16)}-${hex.substring(16, 20)}-${hex.substring(20, 32)}`
  }

  return await sha1(namespace + name)
}

// 格式化UUID
const formatUuid = (uuid: string): string => {
  switch (uuidFormat.value) {
    case 'standard':
      return uuid
    case 'no-hyphens':
      return uuid.replace(/-/g, '')
    case 'uppercase':
      return uuid.toUpperCase()
    case 'uppercase-no-hyphens':
      return uuid.replace(/-/g, '').toUpperCase()
    default:
      return uuid
  }
}

// 生成UUID
const generateUuids = async () => {
  const uuids: string[] = []

  for (let i = 0; i < uuidCount.value; i++) {
    let uuid: string

    switch (uuidVersion.value) {
      case 'v1':
        uuid = generateV1()
        break
      case 'v3':
        if (!namespace.value || !name.value) {
          ElMessage.warning('生成v3 UUID需要输入命名空间和名称')
          return
        }
        uuid = await generateV3(namespace.value, name.value)
        break
      case 'v4':
        uuid = generateV4()
        break
      case 'v5':
        if (!namespace.value || !name.value) {
          ElMessage.warning('生成v5 UUID需要输入命名空间和名称')
          return
        }
        uuid = await generateV5(namespace.value, name.value)
        break
      default:
        uuid = generateV4()
    }

    uuids.push(formatUuid(uuid))
  }

  generatedUuids.value = uuids
}

// 复制单个UUID
const copyUuid = async (uuid: string) => {
  try {
    await navigator.clipboard.writeText(uuid)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 复制所有UUID
const copyAllUuids = async () => {
  if (generatedUuids.value.length === 0) {
    ElMessage.warning('没有UUID可复制')
    return
  }

  try {
    const text = generatedUuids.value.join('\n')
    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  generatedUuids.value = []
}

// 初始化生成
generateUuids()
</script>

<template>
  <div class="uuid-generator">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🎲</span>
        UUID生成器
      </h1>
      <p class="tool-description">生成不同版本和格式的UUID</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">UUID版本：</label>
            <el-select v-model="uuidVersion" size="large">
              <el-option label="v1 (时间戳)" value="v1" />
              <el-option label="v3 (MD5)" value="v3" />
              <el-option label="v4 (随机)" value="v4" />
              <el-option label="v5 (SHA-1)" value="v5" />
            </el-select>
          </div>
          <div class="option-item">
            <label class="option-label">生成数量：</label>
            <el-input-number v-model="uuidCount" :min="1" :max="100" size="large" />
          </div>
          <div class="option-item">
            <label class="option-label">格式：</label>
            <el-select v-model="uuidFormat" size="large">
              <el-option label="标准格式" value="standard" />
              <el-option label="无连字符" value="no-hyphens" />
              <el-option label="大写" value="uppercase" />
              <el-option label="大写无连字符" value="uppercase-no-hyphens" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- v3/v5 输入 -->
      <div v-if="uuidVersion === 'v3' || uuidVersion === 'v5'" class="namespace-section">
        <div class="section-header">
          <h3>命名空间和名称</h3>
        </div>
        <div class="namespace-inputs">
          <el-input
            v-model="namespace"
            placeholder="输入命名空间（UUID格式）"
            size="large"
            clearable
          />
          <el-input
            v-model="name"
            placeholder="输入名称"
            size="large"
            clearable
          />
        </div>
      </div>

      <!-- 生成按钮 -->
      <div class="generate-section">
        <el-button type="primary" @click="generateUuids" size="large">
          <el-icon><Refresh /></el-icon>
          生成UUID
        </el-button>
      </div>

      <!-- 生成结果 -->
      <div class="results-section">
        <div class="section-header">
          <h3>生成结果</h3>
          <el-button type="success" size="small" @click="copyAllUuids" :disabled="generatedUuids.length === 0">
            <el-icon><CopyDocument /></el-icon>
            复制所有
          </el-button>
        </div>
        <div class="uuid-list">
          <div v-if="generatedUuids.length === 0" class="no-results">
            点击生成按钮开始生成UUID
          </div>
          <div
            v-for="(uuid, index) in generatedUuids"
            :key="index"
            class="uuid-item"
          >
            <div class="uuid-content">
              <span class="uuid-index">{{ index + 1 }}</span>
              <span class="uuid-value">{{ uuid }}</span>
            </div>
            <el-button type="primary" size="small" @click="copyUuid(uuid)">
              <el-icon><CopyDocument /></el-icon>
              复制
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="generateUuids">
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
.uuid-generator {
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
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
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

.namespace-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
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

.namespace-inputs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.namespace-inputs :deep(.el-input__wrapper) {
  border-radius: 8px;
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

.uuid-list {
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

.uuid-item {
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

.uuid-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.uuid-content {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  overflow: hidden;
}

.uuid-index {
  font-size: 12px;
  font-weight: 600;
  color: #1a73e8;
  background: #eff6ff;
  padding: 2px 8px;
  border-radius: 10px;
  min-width: 24px;
  text-align: center;
}

.uuid-value {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  color: #334155;
  word-break: break-all;
  flex: 1;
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
.uuid-list::-webkit-scrollbar {
  width: 6px;
}

.uuid-list::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.uuid-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.uuid-list::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .uuid-generator {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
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
