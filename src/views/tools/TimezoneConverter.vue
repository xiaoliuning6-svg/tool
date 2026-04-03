<template>
  <div class="timezone-converter">
    <h1 class="title">时区转换工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>选择源时区和目标时区</li>
        <li>输入或选择日期时间</li>
        <li>点击"转换"按钮进行时区转换</li>
        <li>查看转换结果</li>
        <li>可以使用"使用当前时间"按钮快速转换当前时间</li>
      </ul>
    </div>
    
    <div class="converter-form">
      <el-form :model="converterForm" label-width="100px" class="converter-input-form">
        <el-form-item label="源时区">
          <el-select v-model="converterForm.sourceTimezone" placeholder="请选择源时区">
            <el-option
              v-for="timezone in timezones"
              :key="timezone.value"
              :label="timezone.label"
              :value="timezone.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="目标时区">
          <el-select v-model="converterForm.targetTimezone" placeholder="请选择目标时区">
            <el-option
              v-for="timezone in timezones"
              :key="timezone.value"
              :label="timezone.label"
              :value="timezone.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期时间">
          <el-date-picker
            v-model="converterForm.dateTime"
            type="datetime"
            placeholder="选择日期时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      
      <div class="action-section">
        <el-button type="primary" @click="convertTime" :loading="loading">
          {{ loading ? '转换中...' : '转换' }}
        </el-button>
        <el-button @click="useCurrentTime">
          使用当前时间
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>
    
    <div v-if="conversionResult" class="conversion-result">
      <h3>转换结果</h3>
      <el-card shadow="hover" class="result-card">
        <div class="result-content">
          <div class="result-item">
            <div class="result-label">源时区时间：</div>
            <div class="result-value">{{ conversionResult.sourceTime }}</div>
          </div>
          <div class="result-arrow">→</div>
          <div class="result-item">
            <div class="result-label">目标时区时间：</div>
            <div class="result-value">{{ conversionResult.targetTime }}</div>
          </div>
          <div class="result-item">
            <div class="result-label">时区差异：</div>
            <div class="result-value">{{ conversionResult.timeDifference }}</div>
          </div>
        </div>
      </el-card>
    </div>
    
    <div class="timezone-info">
      <h3>时区信息</h3>
      <div class="timezone-list">
        <el-card
          v-for="(timezone, index) in timezones"
          :key="index"
          shadow="hover"
          class="timezone-card"
        >
          <div class="timezone-name">{{ timezone.label }}</div>
          <div class="timezone-offset">{{ timezone.offset }}</div>
          <div class="timezone-now">{{ getCurrentTimeInTimezone(timezone.value) }}</div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 类型定义
interface Timezone {
  label: string
  value: string
  offset: string
}

interface ConverterForm {
  sourceTimezone: string
  targetTimezone: string
  dateTime: string
}

interface ConversionResult {
  sourceTime: string
  targetTime: string
  timeDifference: string
}

// 状态管理
const loading = ref(false)
const converterForm = ref<ConverterForm>({
  sourceTimezone: 'Asia/Shanghai',
  targetTimezone: 'America/New_York',
  dateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
})
const conversionResult = ref<ConversionResult | null>(null)

// 时区列表
const timezones: Timezone[] = [
  { label: '北京 (Asia/Shanghai)', value: 'Asia/Shanghai', offset: '+08:00' },
  { label: '纽约 (America/New_York)', value: 'America/New_York', offset: '-05:00' },
  { label: '伦敦 (Europe/London)', value: 'Europe/London', offset: '+00:00' },
  { label: '东京 (Asia/Tokyo)', value: 'Asia/Tokyo', offset: '+09:00' },
  { label: '悉尼 (Australia/Sydney)', value: 'Australia/Sydney', offset: '+10:00' },
  { label: '洛杉矶 (America/Los_Angeles)', value: 'America/Los_Angeles', offset: '-08:00' },
  { label: '巴黎 (Europe/Paris)', value: 'Europe/Paris', offset: '+01:00' },
  { label: '莫斯科 (Europe/Moscow)', value: 'Europe/Moscow', offset: '+03:00' },
  { label: '迪拜 (Asia/Dubai)', value: 'Asia/Dubai', offset: '+04:00' },
  { label: '孟买 (Asia/Kolkata)', value: 'Asia/Kolkata', offset: '+05:30' },
  { label: '新加坡 (Asia/Singapore)', value: 'Asia/Singapore', offset: '+08:00' },
  { label: '温哥华 (America/Vancouver)', value: 'America/Vancouver', offset: '-08:00' }
]

// 获取指定时区的当前时间
const getCurrentTimeInTimezone = (timezone: string): string => {
  const now = new Date()
  return now.toLocaleString('zh-CN', { timeZone: timezone })
}

// 转换时间
const convertTime = () => {
  if (!converterForm.value.sourceTimezone || !converterForm.value.targetTimezone || !converterForm.value.dateTime) {
    ElMessage.error('请填写所有必填项')
    return
  }
  
  loading.value = true
  
  // 模拟转换过程
  setTimeout(() => {
    const sourceDate = new Date(converterForm.value.dateTime)
    const sourceTime = sourceDate.toLocaleString('zh-CN', {
      timeZone: converterForm.value.sourceTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
    
    const targetTime = sourceDate.toLocaleString('zh-CN', {
      timeZone: converterForm.value.targetTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
    
    // 计算时区差异
    const sourceOffset = getTimezoneOffset(converterForm.value.sourceTimezone)
    const targetOffset = getTimezoneOffset(converterForm.value.targetTimezone)
    const offsetDiff = targetOffset - sourceOffset
    const hours = Math.floor(Math.abs(offsetDiff) / 60)
    const minutes = Math.abs(offsetDiff) % 60
    const timeDifference = `${offsetDiff >= 0 ? '+' : '-' }${hours}小时${minutes > 0 ? minutes + '分钟' : ''}`
    
    conversionResult.value = {
      sourceTime,
      targetTime,
      timeDifference
    }
    
    loading.value = false
    ElMessage.success('时区转换成功')
  }, 1000)
}

// 获取时区偏移（分钟）
const getTimezoneOffset = (timezone: string): number => {
  const offsetMap: Record<string, number> = {
    'Asia/Shanghai': 480,      // +8:00
    'America/New_York': -300,   // -5:00
    'Europe/London': 0,         // +0:00
    'Asia/Tokyo': 540,          // +9:00
    'Australia/Sydney': 600,    // +10:00
    'America/Los_Angeles': -480, // -8:00
    'Europe/Paris': 60,         // +1:00
    'Europe/Moscow': 180,       // +3:00
    'Asia/Dubai': 240,          // +4:00
    'Asia/Kolkata': 330,        // +5:30
    'Asia/Singapore': 480,      // +8:00
    'America/Vancouver': -480    // -8:00
  }
  
  return offsetMap[timezone] || 0
}

// 使用当前时间
const useCurrentTime = () => {
  converterForm.value.dateTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
  ElMessage.success('已使用当前时间')
}

// 重置表单
const resetForm = () => {
  converterForm.value = {
    sourceTimezone: 'Asia/Shanghai',
    targetTimezone: 'America/New_York',
    dateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
  }
  conversionResult.value = null
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.timezone-converter {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.instructions {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.instructions h3 {
  color: #409eff;
  margin-bottom: 10px;
}

.instructions ul {
  list-style-type: disc;
  padding-left: 20px;
  color: #606266;
}

.instructions li {
  margin-bottom: 5px;
}

.converter-form {
  margin-bottom: 40px;
}

.converter-input-form {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.action-section {
  display: flex;
  gap: 10px;
}

.conversion-result {
  margin-bottom: 40px;
}

.conversion-result h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.result-card {
  max-width: 100%;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  padding: 20px 0;
}

.result-item {
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: 500px;
  padding: 10px 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.result-label {
  font-weight: bold;
  color: #606266;
}

.result-value {
  color: #333;
  font-weight: bold;
}

.result-arrow {
  font-size: 24px;
  color: #409eff;
  font-weight: bold;
}

.timezone-info {
  margin-bottom: 40px;
}

.timezone-info h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.timezone-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.timezone-card {
  padding: 20px;
  text-align: center;
}

.timezone-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.timezone-offset {
  color: #606266;
  margin-bottom: 10px;
  font-size: 14px;
}

.timezone-now {
  color: #409eff;
  font-weight: bold;
  font-size: 16px;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }
  
  .result-item {
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }
  
  .timezone-list {
    grid-template-columns: 1fr;
  }
}
</style>