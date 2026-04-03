<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

type Category = 'length' | 'weight' | 'temperature' | 'area' | 'volume' | 'time' | 'speed' | 'power'

const categories: { value: Category; label: string; icon: string }[] = [
  { value: 'length', label: '长度', icon: '📏' },
  { value: 'weight', label: '重量', icon: '⚖️' },
  { value: 'temperature', label: '温度', icon: '🌡️' },
  { value: 'area', label: '面积', icon: '📐' },
  { value: 'volume', label: '体积', icon: '💧' },
  { value: 'time', label: '时间', icon: '⏱️' },
  { value: 'speed', label: '速度', icon: '🚀' },
  { value: 'power', label: '功率', icon: '⚡' },
]

const units: Record<Category, { value: string; label: string; factor?: number; offset?: number }[]> = {
  length: [
    { value: 'm', label: '米 (m)', factor: 1 },
    { value: 'km', label: '千米 (km)', factor: 1000 },
    { value: 'cm', label: '厘米 (cm)', factor: 0.01 },
    { value: 'mm', label: '毫米 (mm)', factor: 0.001 },
    { value: 'in', label: '英寸 (in)', factor: 0.0254 },
    { value: 'ft', label: '英尺 (ft)', factor: 0.3048 },
    { value: 'yd', label: '码 (yd)', factor: 0.9144 },
    { value: 'mi', label: '英里 (mi)', factor: 1609.344 },
  ],
  weight: [
    { value: 'kg', label: '千克 (kg)', factor: 1 },
    { value: 'g', label: '克 (g)', factor: 0.001 },
    { value: 'mg', label: '毫克 (mg)', factor: 0.000001 },
    { value: 't', label: '吨 (t)', factor: 1000 },
    { value: 'lb', label: '磅 (lb)', factor: 0.453592 },
    { value: 'oz', label: '盎司 (oz)', factor: 0.0283495 },
  ],
  temperature: [
    { value: 'c', label: '摄氏度 (°C)' },
    { value: 'f', label: '华氏度 (°F)' },
    { value: 'k', label: '开尔文 (K)' },
  ],
  area: [
    { value: 'm2', label: '平方米 (m²)', factor: 1 },
    { value: 'km2', label: '平方千米 (km²)', factor: 1000000 },
    { value: 'cm2', label: '平方厘米 (cm²)', factor: 0.0001 },
    { value: 'ha', label: '公顷 (ha)', factor: 10000 },
    { value: 'ac', label: '英亩 (ac)', factor: 4046.86 },
    { value: 'ft2', label: '平方英尺 (ft²)', factor: 0.092903 },
  ],
  volume: [
    { value: 'l', label: '升 (L)', factor: 1 },
    { value: 'ml', label: '毫升 (mL)', factor: 0.001 },
    { value: 'm3', label: '立方米 (m³)', factor: 1000 },
    { value: 'gal', label: '加仑 (gal)', factor: 3.78541 },
    { value: 'qt', label: '夸脱 (qt)', factor: 0.946353 },
    { value: 'pt', label: '品脱 (pt)', factor: 0.473176 },
    { value: 'cup', label: '杯 (cup)', factor: 0.236588 },
    { value: 'fl oz', label: '液盎司 (fl oz)', factor: 0.0295735 },
  ],
  time: [
    { value: 's', label: '秒 (s)', factor: 1 },
    { value: 'min', label: '分钟 (min)', factor: 60 },
    { value: 'h', label: '小时 (h)', factor: 3600 },
    { value: 'd', label: '天 (d)', factor: 86400 },
    { value: 'wk', label: '周 (wk)', factor: 604800 },
    { value: 'mo', label: '月 (mo)', factor: 2592000 },
    { value: 'y', label: '年 (y)', factor: 31536000 },
  ],
  speed: [
    { value: 'm/s', label: '米/秒 (m/s)', factor: 1 },
    { value: 'km/h', label: '千米/时 (km/h)', factor: 0.277778 },
    { value: 'mph', label: '英里/时 (mph)', factor: 0.44704 },
    { value: 'kn', label: '节 (kn)', factor: 0.514444 },
    { value: 'ft/s', label: '英尺/秒 (ft/s)', factor: 0.3048 },
  ],
  power: [
    { value: 'w', label: '瓦特 (W)', factor: 1 },
    { value: 'kw', label: '千瓦 (kW)', factor: 1000 },
    { value: 'mw', label: '兆瓦 (MW)', factor: 1000000 },
    { value: 'hp', label: '马力 (hp)', factor: 745.7 },
    { value: 'btu/h', label: 'BTU/时', factor: 0.293071 },
  ],
}

const currentCategory = ref<Category>('length')
const inputValue = ref('1')
const fromUnit = ref('m')
const toUnit = ref('km')

const currentUnits = computed(() => units[currentCategory.value])

watch(currentCategory, (newCategory) => {
  const unitList = units[newCategory]
  if (unitList && unitList.length > 0) {
    fromUnit.value = (unitList[0] as any).value
    toUnit.value = (unitList[1]?.value || (unitList[0] as any).value)
  }
})

const result = computed(() => {
  const value = parseFloat(inputValue.value)
  if (isNaN(value)) return ''

  if (currentCategory.value === 'temperature') {
    return convertTemperature(value, fromUnit.value, toUnit.value)
  }

  const fromFactor = currentUnits.value.find(u => u.value === fromUnit.value)?.factor || 1
  const toFactor = currentUnits.value.find(u => u.value === toUnit.value)?.factor || 1

  const baseValue = value * fromFactor
  const result = baseValue / toFactor

  return formatNumber(result)
})

const convertTemperature = (value: number, from: string, to: string): string => {
  let celsius = value

  // Convert to Celsius first
  switch (from) {
    case 'f':
      celsius = (value - 32) * 5 / 9
      break
    case 'k':
      celsius = value - 273.15
      break
  }

  // Convert from Celsius to target
  let result = celsius
  switch (to) {
    case 'f':
      result = celsius * 9 / 5 + 32
      break
    case 'k':
      result = celsius + 273.15
      break
  }

  return formatNumber(result)
}

const formatNumber = (num: number): string => {
  if (Math.abs(num) < 0.000001 || Math.abs(num) > 1000000000) {
    return num.toExponential(6)
  }
  return parseFloat(num.toPrecision(10)).toString()
}

const swapUnits = () => {
  const temp = fromUnit.value
  fromUnit.value = toUnit.value
  toUnit.value = temp
}

const copyResult = async () => {
  if (!result.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(result.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}
</script>

<template>
  <div class="unit-converter">
    <div class="category-tabs">
      <button
        v-for="cat in categories"
        :key="cat.value"
        :class="['category-btn', { active: currentCategory === cat.value }]"
        @click="currentCategory = cat.value"
      >
        <span class="category-icon">{{ cat.icon }}</span>
        <span class="category-label">{{ cat.label }}</span>
      </button>
    </div>

    <div class="converter-panel">
      <div class="input-section">
        <el-input
          v-model="inputValue"
          type="number"
          size="large"
          class="value-input"
        />
        <el-select v-model="fromUnit" size="large" class="unit-select">
          <el-option
            v-for="unit in currentUnits"
            :key="unit.value"
            :label="unit.label"
            :value="unit.value"
          />
        </el-select>
      </div>

      <div class="swap-section">
        <el-button type="primary" circle @click="swapUnits">
          <el-icon><Switch /></el-icon>
        </el-button>
      </div>

      <div class="output-section">
        <div class="result-value">{{ result || '0' }}</div>
        <el-select v-model="toUnit" size="large" class="unit-select">
          <el-option
            v-for="unit in currentUnits"
            :key="unit.value"
            :label="unit.label"
            :value="unit.value"
          />
        </el-select>
      </div>

      <el-button type="info" class="copy-btn" @click="copyResult">
        <el-icon><CopyDocument /></el-icon>
        复制结果
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.unit-converter {
  max-width: 600px;
  margin: 0 auto;
}

.category-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 24px;
}

.category-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-btn:hover {
  border-color: #1a73e8;
  color: #1a73e8;
}

.category-btn.active {
  background: #1a73e8;
  border-color: #1a73e8;
  color: white;
}

.category-icon {
  font-size: 24px;
}

.category-label {
  font-size: 12px;
}

.converter-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.input-section,
.output-section {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.value-input {
  flex: 1;
}

.value-input :deep(.el-input__inner) {
  font-size: 24px;
  text-align: right;
}

.unit-select {
  width: 160px;
}

.swap-section {
  display: flex;
  justify-content: center;
  margin: 16px 0;
}

.swap-section .el-button {
  width: 40px;
  height: 40px;
}

.result-value {
  flex: 1;
  padding: 8px 16px;
  font-size: 24px;
  text-align: right;
  background: #f5f7fa;
  border-radius: 4px;
  color: #1a73e8;
  font-weight: 500;
  min-height: 46px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.copy-btn {
  width: 100%;
  margin-top: 16px;
}

@media (max-width: 600px) {
  .category-tabs {
    grid-template-columns: repeat(2, 1fr);
  }

  .input-section,
  .output-section {
    flex-direction: column;
  }

  .unit-select {
    width: 100%;
  }
}
</style>
