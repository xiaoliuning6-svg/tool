<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const display = ref('0')
const previousValue = ref('')
const operator = ref('')
const shouldResetDisplay = ref(false)

const buttons = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
]

const scientificButtons = [
  ['sin', 'cos', 'tan', 'log'],
  ['asin', 'acos', 'atan', 'ln'],
  ['x²', 'x³', 'xʸ', '√'],
  ['π', 'e', '(', ')'],
  ['!', '1/x', '|x|', 'deg/rad'],
]

const isRadians = ref(false)

const handleButton = (btn: string) => {
  if (btn >= '0' && btn <= '9') {
    handleNumber(btn)
  } else if (btn === '.') {
    handleDecimal()
  } else if (btn === 'C') {
    clear()
  } else if (btn === '=') {
    calculate()
  } else if (['+', '-', '×', '÷'].includes(btn)) {
    handleOperator(btn)
  } else if (btn === '±') {
    toggleSign()
  } else if (btn === '%') {
    percentage()
  } else {
    handleScientific(btn)
  }
}

const handleNumber = (num: string) => {
  if (display.value === '0') {
    display.value = num
  } else if (shouldResetDisplay.value) {
    display.value = num
    shouldResetDisplay.value = false
  } else {
    display.value = display.value + num
  }
}

const handleDecimal = () => {
  if (shouldResetDisplay.value) {
    display.value = '0.'
    shouldResetDisplay.value = false
  } else if (!display.value.includes('.')) {
    display.value += '.'
  }
}

const clear = () => {
  display.value = '0'
  previousValue.value = ''
  operator.value = ''
  shouldResetDisplay.value = false
}

const handleOperator = (op: string) => {
  if (operator.value && !shouldResetDisplay.value) {
    calculate()
  }
  previousValue.value = display.value
  operator.value = op
  shouldResetDisplay.value = true
}

const calculate = () => {
  if (!operator.value || !previousValue.value) return

  const prev = parseFloat(previousValue.value)
  const current = parseFloat(display.value)
  let result = 0

  switch (operator.value) {
    case '+':
      result = prev + current
      break
    case '-':
      result = prev - current
      break
    case '×':
      result = prev * current
      break
    case '÷':
      if (current === 0) {
        ElMessage.error('不能除以零')
        return
      }
      result = prev / current
      break
  }

  display.value = String(result)
  previousValue.value = ''
  operator.value = ''
  shouldResetDisplay.value = true
}

const toggleSign = () => {
  display.value = String(-parseFloat(display.value))
}

const percentage = () => {
  display.value = String(parseFloat(display.value) / 100)
}

const handleScientific = (func: string) => {
  const value = parseFloat(display.value)
  let result = 0

  switch (func) {
    case 'sin':
      result = isRadians.value ? Math.sin(value) : Math.sin(value * Math.PI / 180)
      break
    case 'cos':
      result = isRadians.value ? Math.cos(value) : Math.cos(value * Math.PI / 180)
      break
    case 'tan':
      result = isRadians.value ? Math.tan(value) : Math.tan(value * Math.PI / 180)
      break
    case 'asin':
      result = isRadians.value ? Math.asin(value) : Math.asin(value) * 180 / Math.PI
      break
    case 'acos':
      result = isRadians.value ? Math.acos(value) : Math.acos(value) * 180 / Math.PI
      break
    case 'atan':
      result = isRadians.value ? Math.atan(value) : Math.atan(value) * 180 / Math.PI
      break
    case 'log':
      result = Math.log10(value)
      break
    case 'ln':
      result = Math.log(value)
      break
    case 'x²':
      result = Math.pow(value, 2)
      break
    case 'x³':
      result = Math.pow(value, 3)
      break
    case '√':
      result = Math.sqrt(value)
      break
    case 'π':
      result = Math.PI
      break
    case 'e':
      result = Math.E
      break
    case '!':
      result = factorial(Math.floor(value))
      break
    case '1/x':
      result = 1 / value
      break
    case '|x|':
      result = Math.abs(value)
      break
    case 'deg/rad':
      isRadians.value = !isRadians.value
      ElMessage.success(isRadians.value ? '已切换到弧度模式' : '已切换到角度模式')
      return
  }

  display.value = String(result)
  shouldResetDisplay.value = true
}

const factorial = (n: number): number => {
  if (n < 0) return NaN
  if (n === 0 || n === 1) return 1
  return n * factorial(n - 1)
}

const copyResult = async () => {
  try {
    await navigator.clipboard.writeText(display.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}
</script>

<template>
  <div class="scientific-calculator">
    <div class="calculator-display">
      <div class="display-value">{{ display }}</div>
      <el-button class="copy-btn" size="small" @click="copyResult">
        <el-icon><CopyDocument /></el-icon>
      </el-button>
    </div>

    <div class="calculator-body">
      <div class="scientific-pad">
        <button
          v-for="btn in scientificButtons.flat()"
          :key="btn"
          :class="['calc-btn', 'scientific', { active: btn === 'deg/rad' && isRadians }]"
          @click="handleButton(btn)"
        >
          {{ btn }}
        </button>
      </div>

      <div class="standard-pad">
        <button
          v-for="row in buttons"
          :key="row[0]"
          class="button-row"
        >
          <button
            v-for="btn in row"
            :key="btn"
            :class="[
              'calc-btn',
              { operator: ['+', '-', '×', '÷', '='].includes(btn) },
              { clear: btn === 'C' },
              { zero: btn === '0' }
            ]"
            @click="handleButton(btn)"
          >
            {{ btn }}
          </button>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scientific-calculator {
  max-width: 500px;
  margin: 0 auto;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
}

.calculator-display {
  background: #1a1a2e;
  padding: 24px;
  text-align: right;
  position: relative;
}

.display-value {
  color: white;
  font-size: 36px;
  font-weight: 300;
  word-break: break-all;
  min-height: 48px;
}

.copy-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.5);
}

.copy-btn:hover {
  color: white;
}

.calculator-body {
  padding: 16px;
}

.scientific-pad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.standard-pad {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.button-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.calc-btn {
  padding: 16px;
  font-size: 18px;
  border: none;
  border-radius: 8px;
  background: #f5f7fa;
  color: #303133;
  cursor: pointer;
  transition: all 0.2s ease;
}

.calc-btn:hover {
  background: #e4e7ed;
}

.calc-btn:active {
  transform: scale(0.95);
}

.calc-btn.operator {
  background: #1a73e8;
  color: white;
}

.calc-btn.operator:hover {
  background: #1557b0;
}

.calc-btn.clear {
  background: #f56c6c;
  color: white;
}

.calc-btn.clear:hover {
  background: #f78989;
}

.calc-btn.scientific {
  font-size: 14px;
  background: #ecf5ff;
  color: #1a73e8;
}

.calc-btn.scientific:hover {
  background: #d9ecff;
}

.calc-btn.scientific.active {
  background: #1a73e8;
  color: white;
}

.calc-btn.zero {
  grid-column: span 2;
}
</style>
