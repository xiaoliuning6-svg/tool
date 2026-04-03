<template>
  <div class="tool-container">
    <h2 class="tool-title">个税计算器</h2>
    <div class="tool-description">
      输入收入和扣除项，计算个人所得税和税后收入。
    </div>

    <div class="tool-content">
      <!-- 输入参数 -->
      <div class="input-section">
        <div class="section-header">
          <span>收入与扣除</span>
        </div>
        <div class="input-grid">
          <div class="input-item">
            <span class="input-label">月收入 (元):</span>
            <el-input-number
              v-model="income.monthlyIncome"
              :min="0"
              :max="1000000"
              :step="100"
              :precision="0"
              class="input-field"
            />
          </div>

          <div class="input-item">
            <span class="input-label">专项扣除 (元):</span>
            <el-input-number
              v-model="deductions.specialDeduction"
              :min="0"
              :max="5000"
              :step="100"
              :precision="0"
              class="input-field"
            />
            <span class="input-hint">社保、公积金等</span>
          </div>

          <div class="input-item">
            <span class="input-label">专项附加扣除 (元):</span>
            <el-input-number
              v-model="deductions.specialAdditionalDeduction"
              :min="0"
              :max="5000"
              :step="100"
              :precision="0"
              class="input-field"
            />
            <span class="input-hint">子女教育、住房贷款等</span>
          </div>

          <div class="input-item">
            <span class="input-label">其他扣除 (元):</span>
            <el-input-number
              v-model="deductions.otherDeduction"
              :min="0"
              :max="5000"
              :step="100"
              :precision="0"
              class="input-field"
            />
          </div>
        </div>
      </div>

      <!-- 计算按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="calculateTax" :disabled="!isFormValid">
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
            <span class="result-label">应纳税所得额 (元):</span>
            <span class="result-value">{{ result.taxableIncome.toFixed(2) }}</span>
          </div>
          <div class="result-item">
            <span class="result-label">应纳税额 (元):</span>
            <span class="result-value">{{ result.taxAmount.toFixed(2) }}</span>
          </div>
          <div class="result-item">
            <span class="result-label">税后收入 (元):</span>
            <span class="result-value">{{ result.afterTaxIncome.toFixed(2) }}</span>
          </div>
          <div class="result-item">
            <span class="result-label">税率 (%):</span>
            <span class="result-value">{{ result.taxRate * 100 }}%</span>
          </div>
        </div>
      </div>

      <!-- 税率表 -->
      <div class="tax-table-section">
        <div class="section-header">
          <span>个人所得税税率表</span>
        </div>
        <div class="tax-table">
          <el-table :data="taxRateTable" style="width: 100%">
            <el-table-column prop="range" label="应纳税所得额范围 (元)" />
            <el-table-column prop="rate" label="税率 (%)" />
            <el-table-column prop="quickDeduction" label="速算扣除数 (元)" />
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
const income = reactive({
  monthlyIncome: 10000 // 默认月收入10000元
})

const deductions = reactive({
  specialDeduction: 1000, // 默认专项扣除1000元
  specialAdditionalDeduction: 1000, // 默认专项附加扣除1000元
  otherDeduction: 0 // 默认其他扣除0元
})

// 计算结果
const result = ref<{
  taxableIncome: number
  taxAmount: number
  afterTaxIncome: number
  taxRate: number
} | null>(null)

// 个人所得税税率表（累进税率）
const taxRateTable = [
  { range: "0-3000", rate: 3, quickDeduction: 0 },
  { range: "3000-12000", rate: 10, quickDeduction: 210 },
  { range: "12000-25000", rate: 20, quickDeduction: 1410 },
  { range: "25000-35000", rate: 25, quickDeduction: 2660 },
  { range: "35000-55000", rate: 30, quickDeduction: 4410 },
  { range: "55000-80000", rate: 35, quickDeduction: 7160 },
  { range: "80000以上", rate: 45, quickDeduction: 15160 }
]

// 表单验证
const isFormValid = computed(() => {
  return income.monthlyIncome >= 0
})

// 计算个人所得税
const calculateTax = () => {
  if (!isFormValid.value) {
    ElMessage.warning('请填写有效的收入金额')
    return
  }

  // 基本减除费用（起征点）
  const basicDeduction = 5000

  // 计算应纳税所得额
  const taxableIncome = Math.max(0, income.monthlyIncome - basicDeduction -
    deductions.specialDeduction - deductions.specialAdditionalDeduction - deductions.otherDeduction)

  // 计算应纳税额
  const taxAmount = calculateTaxAmount(taxableIncome)

  // 计算税后收入
  const afterTaxIncome = income.monthlyIncome - taxAmount

  // 计算适用税率
  const taxRate = getTaxRate(taxableIncome)

  // 更新结果
  result.value = {
    taxableIncome: taxableIncome,
    taxAmount: taxAmount,
    afterTaxIncome: afterTaxIncome,
    taxRate: taxRate
  }

  ElMessage.success('计算完成')
}

// 根据应纳税所得额计算应纳税额
const calculateTaxAmount = (taxableIncome: number): number => {
  if (taxableIncome <= 0) return 0

  if (taxableIncome <= 3000) {
    return taxableIncome * 0.03
  } else if (taxableIncome <= 12000) {
    return taxableIncome * 0.1 - 210
  } else if (taxableIncome <= 25000) {
    return taxableIncome * 0.2 - 1410
  } else if (taxableIncome <= 35000) {
    return taxableIncome * 0.25 - 2660
  } else if (taxableIncome <= 55000) {
    return taxableIncome * 0.3 - 4410
  } else if (taxableIncome <= 80000) {
    return taxableIncome * 0.35 - 7160
  } else {
    return taxableIncome * 0.45 - 15160
  }
}

// 获取适用税率
const getTaxRate = (taxableIncome: number): number => {
  if (taxableIncome <= 0) return 0

  if (taxableIncome <= 3000) {
    return 0.03
  } else if (taxableIncome <= 12000) {
    return 0.1
  } else if (taxableIncome <= 25000) {
    return 0.2
  } else if (taxableIncome <= 35000) {
    return 0.25
  } else if (taxableIncome <= 55000) {
    return 0.3
  } else if (taxableIncome <= 80000) {
    return 0.35
  } else {
    return 0.45
  }
}

// 重置表单
const resetForm = () => {
  income.monthlyIncome = 10000
  deductions.specialDeduction = 1000
  deductions.specialAdditionalDeduction = 1000
  deductions.otherDeduction = 0
  result.value = null
  ElMessage.info('表单已重置')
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
.tax-table-section {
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

.input-hint {
  font-size: 12px;
  color: #909399;
  margin-top: -5px;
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

.tax-table {
  overflow-x: auto;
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
}
</style>