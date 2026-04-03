<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const inputCode = ref('')
const obfuscatedCode = ref('')
const isObfuscating = ref(false)
const options = ref({
  renameVariables: true,
  renameProperties: true,
  compact: true,
  stringArray: true,
  stringArrayEncoding: 'base64',
  deadCodeInjection: false,
  controlFlowFlattening: false,
  numbersToExpressions: true
})

// 简单的JavaScript代码混淆实现
const obfuscateCode = () => {
  if (!inputCode.value) {
    ElMessage.warning('请输入要混淆的JavaScript代码')
    return
  }

  isObfuscating.value = true

  try {
    let code = inputCode.value

    // 1. 重命名变量
    if (options.value.renameVariables) {
      code = renameVariables(code)
    }

    // 2. 重命名属性
    if (options.value.renameProperties) {
      code = renameProperties(code)
    }

    // 3. 压缩代码
    if (options.value.compact) {
      code = compactCode(code)
    }

    // 4. 字符串数组加密
    if (options.value.stringArray) {
      code = encodeStrings(code, options.value.stringArrayEncoding)
    }

    // 5. 注入死代码
    if (options.value.deadCodeInjection) {
      code = injectDeadCode(code)
    }

    // 6. 控制流扁平化
    if (options.value.controlFlowFlattening) {
      code = flattenControlFlow(code)
    }

    // 7. 数字转表达式
    if (options.value.numbersToExpressions) {
      code = numbersToExpressions(code)
    }

    obfuscatedCode.value = code
    ElMessage.success('代码混淆成功')
  } catch (error) {
    ElMessage.error('代码混淆失败：' + (error as Error).message)
  } finally {
    isObfuscating.value = false
  }
}

// 重命名变量
const renameVariables = (code: string): string => {
  const variableRegex = /\b(var|let|const)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\b/g
  const variables = new Set<string>()
  let match

  while ((match = variableRegex.exec(code)) !== null) {
    if (match[2]) {
      variables.add(match[2])
    }
  }

  const variableMap: Record<string, string> = {}
  for (const variable of variables) {
    if (isReservedWord(variable)) continue
    variableMap[variable] = generateRandomName()
  }

  // 替换变量名
  for (const [original, replacement] of Object.entries(variableMap)) {
    // 只替换变量声明和使用，不替换字符串中的内容
    const regex = new RegExp(`\\b${original}\\b`, 'g')
    code = code.replace(regex, (match, offset) => {
      // 检查是否在字符串中
      const before = code.substring(0, offset)
      const after = code.substring(offset + match.length)
      const quotesBefore = (before.match(/['"]/g) || []).length
      const isInString = quotesBefore % 2 === 1
      return isInString ? match : replacement
    })
  }

  return code
}

// 重命名属性
const renameProperties = (code: string): string => {
  const propertyRegex = /\.(\w+)\b/g
  const properties = new Set<string>()
  let match

  while ((match = propertyRegex.exec(code)) !== null) {
    if (match[1]) {
      properties.add(match[1])
    }
  }

  const propertyMap: Record<string, string> = {}
  for (const property of properties) {
    if (isReservedWord(property)) continue
    propertyMap[property] = generateRandomName()
  }

  // 替换属性名
  for (const [original, replacement] of Object.entries(propertyMap)) {
    const regex = new RegExp(`\\.${original}\\b`, 'g')
    code = code.replace(regex, (match, offset) => {
      // 检查是否在字符串中
      const before = code.substring(0, offset)
      const quotesBefore = (before.match(/['"]/g) || []).length
      const isInString = quotesBefore % 2 === 1
      return isInString ? match : `.${replacement}`
    })
  }

  return code
}

// 压缩代码
const compactCode = (code: string): string => {
  return code
    .replace(/\s+/g, ' ')
    .replace(/\s*{\s*/g, '{')
    .replace(/\s*}\s*/g, '}')
    .replace(/\s*;\s*/g, ';')
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*=\s*/g, '=')
    .replace(/\s*\+\s*/g, '+')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*\*\s*/g, '*')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s*%\s*/g, '%')
    .replace(/\s*&&\s*/g, '&&')
    .replace(/\s*\|\|\s*/g, '||')
    .replace(/\s*!\s*/g, '!')
    .replace(/\s*===\s*/g, '===')
    .replace(/\s*!==\s*/g, '!==')
    .replace(/\s*<=\s*/g, '<=')
    .replace(/\s*>=>\s*/g, '=>')
    .trim()
}

// 字符串数组加密
const encodeStrings = (code: string, encoding: string): string => {
  const stringRegex = /(['"])(.*?)\1/g
  const strings: string[] = []
  let match

  while ((match = stringRegex.exec(code)) !== null) {
    if (match[2]) {
      strings.push(match[2])
    }
  }

  if (strings.length === 0) return code

  let encodedStrings = ''
  for (const str of strings) {
    let encoded
    switch (encoding) {
      case 'base64':
        encoded = btoa(unescape(encodeURIComponent(str)))
        break
      case 'hex':
        encoded = str.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
        break
      default:
        encoded = str
    }
    encodedStrings += `"${encoded}",`
  }

  const stringArrayName = generateRandomName()
  const decoderName = generateRandomName()

  let decoderFunction = ''
  switch (encoding) {
    case 'base64':
      decoderFunction = `${decoderName}=function(s){return decodeURIComponent(escape(atob(s)));}`
      break
    case 'hex':
      decoderFunction = `${decoderName}=function(s){return s.match(/.{2}/g).map(c=>String.fromCharCode(parseInt(c,16))).join('');}`
      break
    default:
      decoderFunction = `${decoderName}=function(s){return s;}`
  }

  // 替换字符串
  let stringIndex = 0
  code = code.replace(stringRegex, () => {
    const index = stringIndex++
    return `${decoderName}(${stringArrayName}[${index}])`
  })

  return `${decoderFunction};const ${stringArrayName}=[${encodedStrings.slice(0, -1)}];${code}`
}

// 注入死代码
const injectDeadCode = (code: string): string => {
  const deadCode = [
    'if(false){var a=1;}',
    'for(var i=0;i<0;i++){console.log(i);}',
    'while(false){console.log("dead");}',
    'function dead(){return true;}dead();'
  ]

  const randomDeadCode = deadCode[Math.floor(Math.random() * deadCode.length)]
  return `${randomDeadCode};${code}`
}

// 控制流扁平化
const flattenControlFlow = (code: string): string => {
  // 简单实现，实际应用中需要更复杂的逻辑
  if (code.includes('if(')) {
    code = code.replace(/if\s*\((.*?)\)\s*{([^}]*)}/g, (match, condition, body) => {
      const randomVar = generateRandomName()
      return `switch(true){case(${condition}):{${body}}break;default:break;}`
    })
  }
  return code
}

// 数字转表达式
const numbersToExpressions = (code: string): string => {
  return code.replace(/\b(\d+)\b/g, (match) => {
    const num = parseInt(match)
    if (num < 10) return match

    const a = Math.floor(num / 2)
    const b = num - a
    return `(${a}+${b})`
  })
}

// 生成随机变量名
const generateRandomName = (): string => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_$'
  let name = '_'
  for (let i = 0; i < 5; i++) {
    name += chars[Math.floor(Math.random() * chars.length)]
  }
  return name
}

// 检查是否为保留字
const isReservedWord = (word: string): boolean => {
  const reservedWords = new Set([
    'abstract', 'arguments', 'await', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const',
    'continue', 'debugger', 'default', 'delete', 'do', 'double', 'else', 'enum', 'eval', 'export', 'extends',
    'false', 'final', 'finally', 'float', 'for', 'function', 'goto', 'if', 'implements', 'import', 'in',
    'instanceof', 'int', 'interface', 'let', 'long', 'native', 'new', 'null', 'package', 'private', 'protected',
    'public', 'return', 'short', 'static', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
    'transient', 'true', 'try', 'typeof', 'var', 'void', 'volatile', 'while', 'with', 'yield'
  ])
  return reservedWords.has(word)
}

// 复制代码
const copyCode = async (code: string) => {
  if (!code) {
    ElMessage.warning('没有代码可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(code)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  inputCode.value = ''
  obfuscatedCode.value = ''
}

// 示例代码
const loadExample = () => {
  inputCode.value = `// 示例 JavaScript 代码
function calculateTotal(prices) {
  let total = 0;
  for (let i = 0; i < prices.length; i++) {
    total += prices[i];
  }
  return total;
}

const products = [
  { name: 'Apple', price: 1.99 },
  { name: 'Banana', price: 0.99 },
  { name: 'Orange', price: 2.49 }
];

const prices = products.map(product => product.price);
const total = calculateTotal(prices);
console.log('Total:', total);`
}
</script>

<template>
  <div class="code-obfuscator">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔒</span>
        代码混淆
      </h1>
      <p class="tool-description">混淆JavaScript代码，提高代码安全性</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <el-checkbox v-model="options.renameVariables" border>
            重命名变量
          </el-checkbox>
          <el-checkbox v-model="options.renameProperties" border>
            重命名属性
          </el-checkbox>
          <el-checkbox v-model="options.compact" border>
            压缩代码
          </el-checkbox>
          <el-checkbox v-model="options.stringArray" border>
            字符串数组加密
          </el-checkbox>
          <el-checkbox v-model="options.deadCodeInjection" border>
            注入死代码
          </el-checkbox>
          <el-checkbox v-model="options.controlFlowFlattening" border>
            控制流扁平化
          </el-checkbox>
          <el-checkbox v-model="options.numbersToExpressions" border>
            数字转表达式
          </el-checkbox>
        </div>

        <div v-if="options.stringArray" class="encoding-option">
          <label class="option-label">字符串编码：</label>
          <el-select v-model="options.stringArrayEncoding" size="small">
            <el-option label="Base64" value="base64" />
            <el-option label="Hex" value="hex" />
          </el-select>
        </div>
      </div>

      <!-- 代码输入 -->
      <div class="code-section">
        <div class="section-header">
          <h3>原始代码</h3>
          <div class="section-actions">
            <el-button size="small" @click="loadExample">
              <el-icon><Document /></el-icon>
              加载示例
            </el-button>
            <el-button size="small" @click="copyCode(inputCode)" :disabled="!inputCode">
              <el-icon><CopyDocument /></el-icon>
              复制
            </el-button>
          </div>
        </div>
        <el-input
          v-model="inputCode"
          type="textarea"
          :rows="10"
          placeholder="输入要混淆的JavaScript代码..."
          clearable
        />
      </div>

      <!-- 混淆按钮 -->
      <div class="obfuscate-section">
        <el-button
          type="primary"
          @click="obfuscateCode"
          :loading="isObfuscating"
          size="large"
        >
          <el-icon><Lock /></el-icon>
          {{ isObfuscating ? '混淆中...' : '混淆代码' }}
        </el-button>
      </div>

      <!-- 混淆结果 -->
      <div class="code-section">
        <div class="section-header">
          <h3>混淆后的代码</h3>
          <el-button size="small" @click="copyCode(obfuscatedCode)" :disabled="!obfuscatedCode">
            <el-icon><CopyDocument /></el-icon>
            复制
          </el-button>
        </div>
        <el-input
          v-model="obfuscatedCode"
          type="textarea"
          :rows="10"
          placeholder="混淆后的代码将显示在这里..."
          readonly
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="obfuscateCode" :loading="isObfuscating">
        <el-icon><Lock /></el-icon>
        {{ isObfuscating ? '混淆中...' : '混淆代码' }}
      </el-button>
      <el-button @click="loadExample">
        <el-icon><Document /></el-icon>
        加载示例
      </el-button>
      <el-button @click="clearAll">
        <el-icon><Delete /></el-icon>
        清空
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.code-obfuscator {
  max-width: 1000px;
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
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.options-grid :deep(.el-checkbox) {
  width: 100%;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.options-grid :deep(.el-checkbox:hover) {
  background: #f1f5f9;
}

.encoding-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  min-width: 80px;
}

.code-section {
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

.section-actions {
  display: flex;
  gap: 8px;
}

.code-section :deep(.el-textarea__inner) {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

.code-section :deep(.el-textarea__inner:hover) {
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
}

.obfuscate-section {
  text-align: center;
  margin: 24px 0;
}

.obfuscate-section .el-button {
  min-width: 200px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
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
  .code-obfuscator {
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
