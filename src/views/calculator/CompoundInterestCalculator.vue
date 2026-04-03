<template>
  <div class="compound-interest-calculator">
    <h2 class="page-title">复利计算器</h2>
    <div class="calculator-container">
      <el-card class="calculator-card">
        <template #header>
          <div class="card-header">
            <span>复利计算</span>
          </div>
        </template>

        <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
          <el-form-item label="本金 (元)" prop="principal">
            <el-input-number
              v-model="form.principal"
              :min="1"
              :max="100000000"
              :step="1000"
              placeholder="请输入本金"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="年利率 (%)" prop="rate">
            <el-input-number
              v-model="form.rate"
              :min="0.1"
              :max="100"
              :step="0.1"
              placeholder="请输入年利率"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="投资期限 (年)" prop="years">
            <el-input-number
              v-model="form.years"
              :min="1"
              :max="100"
              :step="1"
              placeholder="请输入投资期限"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="复利频率" prop="frequency">
            <el-select v-model="form.frequency" style="width: 100%">
              <el-option label="每年" value="yearly" />
              <el-option label="每半年" value="half-yearly" />
              <el-option label="每季度" value="quarterly" />
              <el-option label="每月" value="monthly" />
              <el-option label="每天" value="daily" />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="calculateCompoundInterest">计算复利</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-form>

        <div v-if="showResult" class="result-section">
          <h3>计算结果</h3>
          <el-table :data="resultData" style="width: 100%">
            <el-table-column prop="label" label="项目" width="180" />
            <el-table-column prop="value" label="金额" />
          </el-table>

          <div class="growth-chart">
            <h4>投资增长趋势</h4>
            <div class="chart-container">
              <div class="chart-bar" v-for="(year, index) in growthData" :key="index">
                <div class="bar-label">{{ year.year }}年</div>
                <div class="bar-container">
                  <div
                    class="bar"
                    :style="{ height: `${(year.amount / maxAmount) * 100}%` }"
                  >
                    {{ year.amount.toFixed(2) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="info-card">
        <template #header>
          <div class="card-header">
            <span>复利计算公式</span>
          </div>
        </template>
        <div class="formula-section">
          <p class="formula">A = P × (1 + r/n)^(nt)</p>
          <ul class="formula-explanation">
            <li>A = 最终金额</li>
            <li>P = 本金</li>
            <li>r = 年利率（小数形式）</li>
            <li>n = 每年复利次数</li>
            <li>t = 投资年限</li>
          </ul>
          <p class="formula-tip">
            复利是指在每经过一个计息期后，都要将所生利息加入本金，以计算下期的利息。
            这样，在每一个计息期，上一个计息期的利息都将成为生息的本金，即以利生利，也就是俗称的“利滚利”。
          </p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Form {
  principal: number;
  rate: number;
  years: number;
  frequency: string;
}

const form = ref<Form>({
  principal: 10000,
  rate: 5,
  years: 5,
  frequency: 'yearly'
});

const rules = {
  principal: [
    { required: true, message: '请输入本金', trigger: 'blur' },
    { type: 'number', min: 1, message: '本金必须大于0', trigger: 'blur' }
  ],
  rate: [
    { required: true, message: '请输入年利率', trigger: 'blur' },
    { type: 'number', min: 0.1, message: '年利率必须大于0', trigger: 'blur' }
  ],
  years: [
    { required: true, message: '请输入投资期限', trigger: 'blur' },
    { type: 'number', min: 1, message: '投资期限必须大于0', trigger: 'blur' }
  ],
  frequency: [
    { required: true, message: '请选择复利频率', trigger: 'change' }
  ]
};

const formRef = ref();
const showResult = ref(false);
const resultData = ref<any[]>([]);
const growthData = ref<any[]>([]);
const maxAmount = ref(0);

const calculateCompoundInterest = async () => {
  if (!formRef.value) return;

  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      const { principal, rate, years, frequency } = form.value;
      const annualRate = rate / 100;

      // 确定每年复利次数
      let compoundFrequency = 1;
      switch (frequency) {
        case 'yearly':
          compoundFrequency = 1;
          break;
        case 'half-yearly':
          compoundFrequency = 2;
          break;
        case 'quarterly':
          compoundFrequency = 4;
          break;
        case 'monthly':
          compoundFrequency = 12;
          break;
        case 'daily':
          compoundFrequency = 365;
          break;
      }

      // 计算最终金额
      const finalAmount = principal * Math.pow(1 + annualRate / compoundFrequency, compoundFrequency * years);
      const totalInterest = finalAmount - principal;

      // 生成结果数据
      resultData.value = [
        { label: '本金', value: principal.toFixed(2) + ' 元' },
        { label: '年利率', value: rate.toFixed(2) + ' %' },
        { label: '投资期限', value: years + ' 年' },
        { label: '复利频率', value: getFrequencyLabel(frequency) },
        { label: '最终金额', value: finalAmount.toFixed(2) + ' 元' },
        { label: '总利息', value: totalInterest.toFixed(2) + ' 元' },
        { label: '增长倍数', value: (finalAmount / principal).toFixed(2) + ' 倍' }
      ];

      // 生成每年的增长数据
      growthData.value = [];
      maxAmount.value = 0;

      for (let i = 1; i <= years; i++) {
        const yearAmount = principal * Math.pow(1 + annualRate / compoundFrequency, compoundFrequency * i);
        growthData.value.push({
          year: i,
          amount: yearAmount
        });
        if (yearAmount > maxAmount.value) {
          maxAmount.value = yearAmount;
        }
      }

      showResult.value = true;
    }
  });
};

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  showResult.value = false;
  resultData.value = [];
  growthData.value = [];
  maxAmount.value = 0;
};

const getFrequencyLabel = (value: string) => {
  switch (value) {
    case 'yearly':
      return '每年';
    case 'half-yearly':
      return '每半年';
    case 'quarterly':
      return '每季度';
    case 'monthly':
      return '每月';
    case 'daily':
      return '每天';
    default:
      return '';
  }
};
</script>

<style scoped>
.compound-interest-calculator {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.calculator-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .calculator-container {
    grid-template-columns: 1fr;
  }
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.result-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
}

.growth-chart {
  margin-top: 30px;
}

.chart-container {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  height: 300px;
  padding: 20px 0;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 20px;
  margin-top: 10px;
}

.bar-container {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}

.bar {
  width: 80%;
  background-color: #409eff;
  border-radius: 4px 4px 0 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 5px;
  color: white;
  font-size: 12px;
  min-height: 20px;
  transition: height 0.5s ease;
}

.bar-label {
  margin-top: 5px;
  font-size: 12px;
  color: #666;
  text-align: center;
}

.formula-section {
  padding: 10px;
}

.formula {
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.formula-explanation {
  margin-bottom: 20px;
  padding-left: 20px;
}

.formula-explanation li {
  margin-bottom: 5px;
}

.formula-tip {
  font-size: 14px;
  line-height: 1.5;
  color: #666;
  background-color: #ecf5ff;
  padding: 10px;
  border-radius: 4px;
}
</style>