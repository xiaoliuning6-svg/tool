<template>
  <div class="tool-container">
    <h2 class="tool-title">房贷计算器</h2>
    <div class="tool-description">
      输入贷款金额、期限和利率，计算月供、总利息等详细信息。
    </div>

    <div class="tool-content">
      <!-- 输入参数 -->
      <div class="input-section">
        <div class="section-header">
          <span>贷款参数</span>
        </div>
        <div class="input-grid">
          <div class="input-item">
            <span class="input-label">贷款金额 (元):</span>
            <el-input-number
              v-model="loanAmount"
              :min="10000"
              :max="10000000"
              :step="10000"
              :precision="0"
              class="input-field"
            />
          </div>

          <div class="input-item">
            <span class="input-label">贷款期限 (年):</span>
            <el-input-number
              v-model="loanTerm"
              :min="1"
              :max="30"
              :step="1"
              :precision="0"
              class="input-field"
            />
          </div>

          <div class="input-item">
            <span class="input-label">年利率 (%):</span>
            <el-input-number
              v-model="interestRate"
              :min="0.1"
              :max="20"
              :step="0.01"
              :precision="2"
              class="input-field"
            />
          </div>

          <div class="input-item">
            <span class="input-label">还款方式:</span>
            <el-select v-model="paymentType" class="input-field">
              <el-option label="等额本息" value="equal-principal-interest" />
              <el-option label="等额本金" value="equal-principal" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- 计算按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="calculateMortgage" :disabled="!isFormValid">
          计算
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>

      <!-- 计算结果 -->
      <div v-if="result" class="result-section">
        <div class="section-header">
          <span>计算结果</span>
        </div>
        <div class="result-grid">
          <div class="result-item">
            <span class="result-label">月供 (元):</span>
            <span class="result-value">{{ result.monthlyPayment.toFixed(2) }}</span>
          </div>
          <div class="result-item">
            <span class="result-label">总利息 (元):</span>
            <span class="result-value">{{ result.totalInterest.toFixed(2) }}</span>
          </div>
          <div class="result-item">
            <span class="result-label">还款总额 (元):</span>
            <span class="result-value">{{ result.totalPayment.toFixed(2) }}</span>
          </div>
          <div class="result-item">
            <span class="result-label">还款期数 (月):</span>
            <span class="result-value">{{ result.totalMonths }}</span>
          </div>
        </div>
      </div>

      <!-- 还款计划 -->
      <div v-if="result" class="schedule-section">
        <div class="section-header">
          <span>还款计划</span>
          <el-button type="text" size="small" @click="toggleSchedule">
            {{ showSchedule ? '隐藏' : '显示' }}还款计划
          </el-button>
        </div>

        <div v-if="showSchedule" class="schedule-content">
          <el-table :data="paymentSchedule" style="width: 100%">
            <el-table-column prop="period" label="期数" width="80" />
            <el-table-column prop="monthlyPayment" label="月供(元)" width="120">
              <template #default="scope">
                {{ scope.row.monthlyPayment.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="principal" label="本金(元)" width="120">
              <template #default="scope">
                {{ scope.row.principal.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="interest" label="利息(元)" width="120">
              <template #default="scope">
                {{ scope.row.interest.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="remainingPrincipal" label="剩余本金(元)">
              <template #default="scope">
                {{ scope.row.remainingPrincipal.toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const loanAmount = ref(1000000) // 默认贷款100万
const loanTerm = ref(30) // 默认30年
const interestRate = ref(4.9) // 默认年利率4.9%
const paymentType = ref('equal-principal-interest') // 默认等额本息
const showSchedule = ref(false)

// 计算结果
const result = ref<{
  monthlyPayment: number
  totalInterest: number
  totalPayment: number
  totalMonths: number
} | null>(null)

// 还款计划
const paymentSchedule = ref<Array<{
  period: number
  monthlyPayment: number
  principal: number
  interest: number
  remainingPrincipal: number
}>>([])

// 表单验证
const isFormValid = computed(() => {
  return loanAmount.value > 0 && loanTerm.value > 0 && interestRate.value > 0
})

// 计算房贷
const calculateMortgage = () => {
  if (!isFormValid.value) {
    ElMessage.warning('请填写有效的贷款参数')
    return
  }

  const principal = loanAmount.value
  const annualRate = interestRate.value / 100
  const monthlyRate = annualRate / 12
  const totalMonths = loanTerm.value * 12

  let monthlyPayment: number
  let totalInterest: number
  let totalPayment: number

  if (paymentType.value === 'equal-principal-interest') {
    // 等额本息计算
    monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) /
                   (Math.pow(1 + monthlyRate, totalMonths) - 1)
    totalPayment = monthlyPayment * totalMonths
    totalInterest = totalPayment - principal
  } else {
    // 等额本金计算
    const monthlyPrincipal = principal / totalMonths
    let totalInterestPayment = 0

    for (let i = 0; i < totalMonths; i++) {
      const remainingPrincipal = principal - (i * monthlyPrincipal)
      const monthlyInterest = remainingPrincipal * monthlyRate
      totalInterestPayment += monthlyInterest
    }

    const firstMonthPayment = monthlyPrincipal + (principal * monthlyRate)
    monthlyPayment = firstMonthPayment // 显示首月月供
    totalPayment = principal + totalInterestPayment
    totalInterest = totalInterestPayment
  }

  // 更新结果
  result.value = {
    monthlyPayment: paymentType.value === 'equal-principal-interest' ? monthlyPayment : monthlyPayment,
    totalInterest: totalInterest,
    totalPayment: totalPayment,
    totalMonths: totalMonths
  }

  // 生成还款计划
  generatePaymentSchedule()

  ElMessage.success('计算完成')
}

// 生成还款计划
const generatePaymentSchedule = () => {
  if (!result.value) return

  const principal = loanAmount.value
  const annualRate = interestRate.value / 100
  const monthlyRate = annualRate / 12
  const totalMonths = loanTerm.value * 12

  const schedule: Array<{
    period: number
    monthlyPayment: number
    principal: number
    interest: number
    remainingPrincipal: number
  }> = []

  if (paymentType.value === 'equal-principal-interest') {
    // 等额本息还款计划
    const monthlyPayment = result.value.monthlyPayment
    let remainingPrincipal = principal

    for (let i = 1; i <= totalMonths; i++) {
      const monthlyInterest = remainingPrincipal * monthlyRate
      const monthlyPrincipal = monthlyPayment - monthlyInterest
      remainingPrincipal -= monthlyPrincipal

      schedule.push({
        period: i,
        monthlyPayment: monthlyPayment,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        remainingPrincipal: Math.max(0, remainingPrincipal)
      })
    }
  } else {
    // 等额本金还款计划
    const monthlyPrincipal = principal / totalMonths
    let remainingPrincipal = principal

    for (let i = 1; i <= totalMonths; i++) {
      const monthlyInterest = remainingPrincipal * monthlyRate
      const monthlyPayment = monthlyPrincipal + monthlyInterest
      remainingPrincipal -= monthlyPrincipal

      schedule.push({
        period: i,
        monthlyPayment: monthlyPayment,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        remainingPrincipal: Math.max(0, remainingPrincipal)
      })
    }
  }

  paymentSchedule.value = schedule
}

// 重置表单
const resetForm = () => {
  loanAmount.value = 1000000
  loanTerm.value = 30
  interestRate.value = 4.9
  paymentType.value = 'equal-principal-interest'
  result.value = null
  paymentSchedule.value = []
  showSchedule.value = false
  ElMessage.info('表单已重置')
}

// 切换还款计划显示
const toggleSchedule = () => {
  showSchedule.value = !showSchedule.value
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
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-section,
.result-section,
.schedule-section {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  border: 1px solid #e4e7ed;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  color: #333;
  font-weight: 500;
}

.input-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.input-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.input-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.input-field {
  width: 100%;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin: 10px 0;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.result-label {
  font-size: 14px;
  color: #606266;
}

.result-value {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.schedule-content {
  max-height: 400px;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .tool-container {
    padding: 10px;
  }

  .input-grid,
  .result-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons button {
    width: 100%;
  }

  .schedule-content {
    max-height: 300px;
  }
}
</style>