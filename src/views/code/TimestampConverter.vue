<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const timestamp = ref('')
const dateTime = ref('')
const currentTime = ref('')
const timeZone = ref('local')
const timestampType = ref('milliseconds')
const dateFormat = ref('YYYY-MM-DD HH:mm:ss')

// 生成当前时间戳和日期
const updateCurrentTime = () => {
  const now = new Date()
  const timestampMs = now.getTime()
  const timestampSec = Math.floor(timestampMs / 1000)

  currentTime.value = `当前时间: ${now.toLocaleString()}\n毫秒时间戳: ${timestampMs}\n秒时间戳: ${timestampSec}`
}

// 初始化
updateCurrentTime()

// 时间戳转日期
const timestampToDate = () => {
  if (!timestamp.value) {
    ElMessage.warning('请输入时间戳')
    return
  }

  const ts = parseInt(timestamp.value)
  if (isNaN(ts)) {
    ElMessage.error('时间戳格式错误')
    return
  }

  let date: Date
  if (timestampType.value === 'seconds') {
    date = new Date(ts * 1000)
  } else {
    date = new Date(ts)
  }

  if (isNaN(date.getTime())) {
    ElMessage.error('无效的时间戳')
    return
  }

  dateTime.value = formatDate(date, dateFormat.value)
}

// 日期转时间戳
const dateToTimestamp = () => {
  if (!dateTime.value) {
    ElMessage.warning('请输入日期时间')
    return
  }

  const date = parseDate(dateTime.value, dateFormat.value)
  if (!date || isNaN(date.getTime())) {
    ElMessage.error('日期格式错误')
    return
  }

  if (timestampType.value === 'seconds') {
    timestamp.value = Math.floor(date.getTime() / 1000).toString()
  } else {
    timestamp.value = date.getTime().toString()
  }
}

// 格式化日期
const formatDate = (date: Date, format: string): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year.toString())
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

// 解析日期
const parseDate = (dateStr: string, format: string): Date | null => {
  try {
    const parts = {
      YYYY: 0,
      MM: 1,
      DD: 2,
      HH: 3,
      mm: 4,
      ss: 5
    }

    let dateParts: string[] = []

    if (format === 'YYYY-MM-DD HH:mm:ss') {
      dateParts = dateStr.split(/[- :]/)
    } else if (format === 'YYYY/MM/DD HH:mm:ss') {
      dateParts = dateStr.split(/[/ :]/)
    } else if (format === 'MM/DD/YYYY HH:mm:ss') {
      dateParts = dateStr.split(/[/ :]/)
      // 调整顺序为 YYYY, MM, DD
      if (dateParts.length >= 3) {
        const temp = dateParts[0] as string
        dateParts[0] = dateParts[2] as string
        dateParts[2] = temp
      }
    }

    if (dateParts.length < 6) {
      return null
    }

    const year = parseInt(dateParts[parts.YYYY] || '0')
    const month = parseInt(dateParts[parts.MM] || '0') - 1
    const day = parseInt(dateParts[parts.DD] || '0')
    const hours = parseInt(dateParts[parts.HH] || '0')
    const minutes = parseInt(dateParts[parts.mm] || '0')
    const seconds = parseInt(dateParts[parts.ss] || '0')

    return new Date(year, month, day, hours, minutes, seconds)
  } catch (error) {
    return null
  }
}

// 复制时间戳
const copyTimestamp = async () => {
  if (!timestamp.value) {
    ElMessage.warning('没有时间戳可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(timestamp.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 复制日期时间
const copyDateTime = async () => {
  if (!dateTime.value) {
    ElMessage.warning('没有日期时间可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(dateTime.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  timestamp.value = ''
  dateTime.value = ''
  updateCurrentTime()
}

// 监听输入变化
watch(timestamp, () => {
  if (timestamp.value) {
    timestampToDate()
  }
})

watch(dateTime, () => {
  if (dateTime.value) {
    dateToTimestamp()
  }
})

watch([timestampType, dateFormat], () => {
  if (timestamp.value) {
    timestampToDate()
  }
  if (dateTime.value) {
    dateToTimestamp()
  }
})
</script>

<template>
  <div class="timestamp-converter">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">⏰</span>
        时间戳转换
      </h1>
      <p class="tool-description">时间戳与日期时间互转工具</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <div class="option-item">
            <label class="option-label">时间戳类型：</label>
            <el-radio-group v-model="timestampType" size="large">
              <el-radio label="milliseconds">毫秒</el-radio>
              <el-radio label="seconds">秒</el-radio>
            </el-radio-group>
          </div>
          <div class="option-item">
            <label class="option-label">日期格式：</label>
            <el-select v-model="dateFormat" size="large">
              <el-option label="YYYY-MM-DD HH:mm:ss" value="YYYY-MM-DD HH:mm:ss" />
              <el-option label="YYYY/MM/DD HH:mm:ss" value="YYYY/MM/DD HH:mm:ss" />
              <el-option label="MM/DD/YYYY HH:mm:ss" value="MM/DD/YYYY HH:mm:ss" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- 时间戳输入 -->
      <div class="input-section">
        <div class="section-header">
          <h3>时间戳</h3>
          <el-button type="primary" size="small" @click="copyTimestamp" :disabled="!timestamp">
            <el-icon><CopyDocument /></el-icon>
            复制
          </el-button>
        </div>
        <el-input
          v-model="timestamp"
          placeholder="输入时间戳，例如：1640995200000"
          clearable
          size="large"
        />
      </div>

      <!-- 转换按钮 -->
      <div class="convert-buttons">
        <el-button type="primary" @click="timestampToDate">
          <el-icon><ArrowDown /></el-icon>
          时间戳转日期
        </el-button>
        <el-button type="success" @click="dateToTimestamp">
          <el-icon><ArrowUp /></el-icon>
          日期转时间戳
        </el-button>
      </div>

      <!-- 日期时间输入 -->
      <div class="input-section">
        <div class="section-header">
          <h3>日期时间</h3>
          <el-button type="success" size="small" @click="copyDateTime" :disabled="!dateTime">
            <el-icon><CopyDocument /></el-icon>
            复制
          </el-button>
        </div>
        <el-input
          v-model="dateTime"
          placeholder="输入日期时间，例如：2022-01-01 00:00:00"
          clearable
          size="large"
        />
      </div>

      <!-- 当前时间信息 -->
      <div class="current-time-section">
        <div class="section-header">
          <h3>当前时间</h3>
          <el-button size="small" @click="updateCurrentTime">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
        <div class="current-time-content">
          <pre>{{ currentTime }}</pre>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="updateCurrentTime">
        <el-icon><Timer /></el-icon>
        获取当前时间
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.timestamp-converter {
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

.input-section :deep(.el-input__wrapper) {
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

.input-section :deep(.el-input__wrapper:hover) {
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
}

.convert-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin: 24px 0;
}

.convert-buttons .el-button {
  min-width: 150px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
}

.current-time-section {
  margin-top: 24px;
}

.current-time-content {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.6;
}

.current-time-content pre {
  margin: 0;
  color: #334155;
  white-space: pre-wrap;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .timestamp-converter {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr;
  }

  .convert-buttons {
    flex-direction: column;
  }

  .convert-buttons .el-button {
    width: 100%;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>
