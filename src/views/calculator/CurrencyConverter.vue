<template>
  <div class="currency-converter">
    <h2 class="page-title">汇率计算器</h2>
    <div class="converter-container">
      <el-card class="converter-card">
        <template #header>
          <div class="card-header">
            <span>货币转换</span>
          </div>
        </template>

        <div class="converter-content">
          <div class="input-section">
            <el-form :model="form" :rules="rules" ref="formRef">
              <el-form-item label="金额" prop="amount">
                <el-input-number
                  v-model="form.amount"
                  :min="0.01"
                  :max="100000000"
                  :step="0.01"
                  placeholder="请输入金额"
                  style="width: 100%"
                />
              </el-form-item>

              <div class="currency-selector">
                <div class="currency-item">
                  <el-form-item label="从">
                    <el-select v-model="form.fromCurrency" style="width: 100%">
                      <el-option
                        v-for="currency in currencies"
                        :key="currency.code"
                        :label="`${currency.name} (${currency.code})`"
                        :value="currency.code"
                      />
                    </el-select>
                  </el-form-item>
                </div>

                <div class="swap-button">
                  <el-button @click="swapCurrencies" icon="el-icon-refresh">
                    交换
                  </el-button>
                </div>

                <div class="currency-item">
                  <el-form-item label="到">
                    <el-select v-model="form.toCurrency" style="width: 100%">
                      <el-option
                        v-for="currency in currencies"
                        :key="currency.code"
                        :label="`${currency.name} (${currency.code})`"
                        :value="currency.code"
                      />
                    </el-select>
                  </el-form-item>
                </div>
              </div>

              <el-form-item>
                <el-button type="primary" @click="convertCurrency">转换</el-button>
                <el-button @click="resetForm">重置</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div v-if="showResult" class="result-section">
            <h3>转换结果</h3>
            <div class="result-card">
              <div class="result-amount">{{ formattedAmount }} {{ form.fromCurrency }}</div>
              <div class="result-arrow">→</div>
              <div class="result-amount result-amount-target">{{ formattedResult }} {{ form.toCurrency }}</div>
            </div>
            <div class="exchange-rate-info">
              <p>汇率: 1 {{ form.fromCurrency }} = {{ exchangeRate }} {{ form.toCurrency }}</p>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="info-card">
        <template #header>
          <div class="card-header">
            <span>汇率参考</span>
          </div>
        </template>
        <el-table :data="exchangeRateTable" style="width: 100%">
          <el-table-column prop="currency" label="货币" width="120" />
          <el-table-column prop="rate" label="汇率 (1 USD = x)" />
        </el-table>
        <div class="info-note">
          <p>注: 本工具使用模拟汇率数据，实际汇率请以银行或金融机构公布为准。</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Form {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
}

const form = ref<Form>({
  amount: 100,
  fromCurrency: 'CNY',
  toCurrency: 'USD'
});

const rules = {
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' }
  ],
  fromCurrency: [
    { required: true, message: '请选择源货币', trigger: 'change' }
  ],
  toCurrency: [
    { required: true, message: '请选择目标货币', trigger: 'change' }
  ]
};

const formRef = ref();
const showResult = ref(false);
const result = ref(0);
const exchangeRate = ref(0);

const currencies = [
  { code: 'USD', name: '美元' },
  { code: 'CNY', name: '人民币' },
  { code: 'EUR', name: '欧元' },
  { code: 'GBP', name: '英镑' },
  { code: 'JPY', name: '日元' },
  { code: 'KRW', name: '韩元' },
  { code: 'AUD', name: '澳元' },
  { code: 'CAD', name: '加元' },
  { code: 'HKD', name: '港币' },
  { code: 'SGD', name: '新加坡元' }
];

// 模拟汇率数据（1 USD = x）
const exchangeRates = {
  USD: 1,
  CNY: 7.1,
  EUR: 0.85,
  GBP: 0.75,
  JPY: 110,
  KRW: 1150,
  AUD: 1.35,
  CAD: 1.25,
  HKD: 7.8,
  SGD: 1.3
};

const exchangeRateTable = computed(() => {
  return currencies.map(currency => ({
    currency: currency.code,
    rate: exchangeRates[currency.code as keyof typeof exchangeRates].toFixed(4)
  }));
});

const formattedAmount = computed(() => {
  return form.value.amount.toFixed(2);
});

const formattedResult = computed(() => {
  return result.value.toFixed(2);
});

const convertCurrency = async () => {
  if (!formRef.value) return;

  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      const { amount, fromCurrency, toCurrency } = form.value;

      // 计算汇率：1 fromCurrency = x toCurrency
      const fromRate = exchangeRates[fromCurrency as keyof typeof exchangeRates];
      const toRate = exchangeRates[toCurrency as keyof typeof exchangeRates];
      const rate = toRate / fromRate;

      exchangeRate.value = rate;
      result.value = amount * rate;
      showResult.value = true;
    }
  });
};

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  showResult.value = false;
  result.value = 0;
  exchangeRate.value = 0;
};

const swapCurrencies = () => {
  const temp = form.value.fromCurrency;
  form.value.fromCurrency = form.value.toCurrency;
  form.value.toCurrency = temp;

  if (showResult.value) {
    convertCurrency();
  }
};
</script>

<style scoped>
.currency-converter {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.converter-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .converter-container {
    grid-template-columns: 1fr;
  }
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.converter-content {
  padding: 10px;
}

.currency-selector {
  display: flex;
  align-items: center;
  gap: 20px;
  margin: 20px 0;
}

.currency-item {
  flex: 1;
}

.swap-button {
  display: flex;
  align-items: center;
}

.result-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
}

.result-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.result-amount {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.result-amount-target {
  color: #409eff;
}

.result-arrow {
  font-size: 24px;
  color: #909399;
}

.exchange-rate-info {
  background-color: #ecf5ff;
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
}

.info-note {
  margin-top: 20px;
  font-size: 12px;
  color: #909399;
  text-align: center;
}
</style>