<template>
  <div class="bmi-calculator">
    <h2 class="page-title">BMI计算器</h2>
    <div class="calculator-container">
      <el-card class="calculator-card">
        <template #header>
          <div class="card-header">
            <span>BMI身体质量指数计算</span>
          </div>
        </template>

        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
          <el-form-item label="身高 (cm)" prop="height">
            <el-input-number
              v-model="form.height"
              :min="50"
              :max="250"
              :step="0.1"
              placeholder="请输入身高"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="体重 (kg)" prop="weight">
            <el-input-number
              v-model="form.weight"
              :min="20"
              :max="300"
              :step="0.1"
              placeholder="请输入体重"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="calculateBMI">计算BMI</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-form>

        <div v-if="showResult" class="result-section">
          <h3>计算结果</h3>
          <div class="result-card" :class="getBmiClass(bmiValue)">
            <div class="bmi-value">{{ bmiValue.toFixed(2) }}</div>
            <div class="bmi-category">{{ bmiCategory }}</div>
          </div>
          <div class="health-advice">
            <h4>健康建议</h4>
            <p>{{ healthAdvice }}</p>
          </div>
        </div>
      </el-card>

      <el-card class="info-card">
        <template #header>
          <div class="card-header">
            <span>BMI指数参考范围</span>
          </div>
        </template>
        <el-table :data="bmiRanges" style="width: 100%">
          <el-table-column prop="range" label="BMI范围" width="180" />
          <el-table-column prop="category" label="分类" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Form {
  height: number;
  weight: number;
}

const form = ref<Form>({
  height: 170,
  weight: 65
});

const rules = {
  height: [
    { required: true, message: '请输入身高', trigger: 'blur' },
    { type: 'number', min: 50, max: 250, message: '身高范围应在50-250cm之间', trigger: 'blur' }
  ],
  weight: [
    { required: true, message: '请输入体重', trigger: 'blur' },
    { type: 'number', min: 20, max: 300, message: '体重范围应在20-300kg之间', trigger: 'blur' }
  ]
};

const formRef = ref();
const showResult = ref(false);
const bmiValue = ref(0);
const bmiCategory = ref('');
const healthAdvice = ref('');

const bmiRanges = [
  { range: '< 18.5', category: '偏瘦' },
  { range: '18.5 - 23.9', category: '正常' },
  { range: '24.0 - 27.9', category: '超重' },
  { range: '28.0 - 32.0', category: '肥胖' },
  { range: '> 32.0', category: '重度肥胖' }
];

const calculateBMI = async () => {
  if (!formRef.value) return;

  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      const heightInMeters = form.value.height / 100;
      const bmi = form.value.weight / (heightInMeters * heightInMeters);
      bmiValue.value = bmi;

      if (bmi < 18.5) {
        bmiCategory.value = '偏瘦';
        healthAdvice.value = '您的体重低于正常范围，建议适当增加营养摄入，保持均衡饮食，进行适度的力量训练以增加肌肉量。';
      } else if (bmi >= 18.5 && bmi < 24) {
        bmiCategory.value = '正常';
        healthAdvice.value = '您的体重在正常范围内，建议保持均衡饮食和适量运动，维持健康的生活方式。';
      } else if (bmi >= 24 && bmi < 28) {
        bmiCategory.value = '超重';
        healthAdvice.value = '您的体重略高于正常范围，建议控制饮食，增加运动量，保持健康的生活习惯。';
      } else if (bmi >= 28 && bmi < 32) {
        bmiCategory.value = '肥胖';
        healthAdvice.value = '您的体重处于肥胖范围，建议咨询医生或营养师，制定合理的减肥计划，增加有氧运动，控制饮食热量。';
      } else {
        bmiCategory.value = '重度肥胖';
        healthAdvice.value = '您的体重处于重度肥胖范围，建议立即咨询医生，制定专业的减肥计划，同时注意控制饮食和增加运动量。';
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
  bmiValue.value = 0;
  bmiCategory.value = '';
  healthAdvice.value = '';
};

const getBmiClass = (bmi: number) => {
  if (bmi < 18.5) return 'bmi-underweight';
  if (bmi >= 18.5 && bmi < 24) return 'bmi-normal';
  if (bmi >= 24 && bmi < 28) return 'bmi-overweight';
  if (bmi >= 28 && bmi < 32) return 'bmi-obese';
  return 'bmi-severely-obese';
};
</script>

<style scoped>
.bmi-calculator {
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

.result-card {
  text-align: center;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  color: white;
}

.bmi-value {
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 10px;
}

.bmi-category {
  font-size: 24px;
}

.bmi-underweight {
  background-color: #409eff;
}

.bmi-normal {
  background-color: #67c23a;
}

.bmi-overweight {
  background-color: #e6a23c;
}

.bmi-obese {
  background-color: #f56c6c;
}

.bmi-severely-obese {
  background-color: #909399;
}

.health-advice {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 8px;
}

.health-advice h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #333;
}

.health-advice p {
  margin: 0;
  line-height: 1.5;
  color: #666;
}
</style>