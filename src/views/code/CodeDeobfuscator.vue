<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const inputCode = ref('')
const deobfuscatedCode = ref('')
const isDeobfuscating = ref(false)
const options = ref({
  renameVariables: true,
  beautify: true,
  decodeStrings: true,
  removeDeadCode: true,
  flattenControlFlow: true
})

// 代码反混淆实现
const deobfuscateCode = () => {
  if (!inputCode.value) {
    ElMessage.warning('请输入要反混淆的JavaScript代码')
    return
  }

  isDeobfuscating.value = true

  try {
    let code = inputCode.value

    // 1. 美化代码
    if (options.value.beautify) {
      code = beautifyCode(code)
    }

    // 2. 解码字符串
    if (options.value.decodeStrings) {
      code = decodeStrings(code)
    }

    // 3. 移除死代码
    if (options.value.removeDeadCode) {
      code = removeDeadCode(code)
    }

    // 4. 扁平化控制流
    if (options.value.flattenControlFlow) {
      code = unflattenControlFlow(code)
    }

    // 5. 重命名变量
    if (options.value.renameVariables) {
      code = simplifyVariableNames(code)
    }

    deobfuscatedCode.value = code
    ElMessage.success('代码反混淆成功')
  } catch (error) {
    ElMessage.error('代码反混淆失败：' + (error as Error).message)
  } finally {
    isDeobfuscating.value = false
  }
}

// 美化代码
const beautifyCode = (code: string): string => {
  let result = ''
  let indent = 0
  let inString = false
  let stringChar = ''
  let inComment = false
  let inBlockComment = false

  for (let i = 0; i < code.length; i++) {
    const char = code[i]
    const nextChar = code[i + 1]

    // 处理字符串
    if (!inComment && !inBlockComment) {
      if (!inString && (char === '"' || char === "'" || char === '`')) {
        inString = true
        stringChar = char
      } else if (inString && char === stringChar && code[i - 1] !== '\\') {
        inString = false
      }
    }

    // 处理注释
    if (!inString) {
      if (!inBlockComment && char === '/' && nextChar === '*') {
        inBlockComment = true
        i++
        continue
      } else if (inBlockComment && char === '*' && nextChar === '/') {
        inBlockComment = false
        i++
        continue
      } else if (!inBlockComment && !inComment && char === '/' && nextChar === '/') {
        inComment = true
        i++
        continue
      } else if (inComment && char === '\n') {
        inComment = false
      }
    }

    // 美化代码
    if (!inString && !inComment && !inBlockComment) {
      if (char === '{' || char === '[') {
        result += char + '\n' + '  '.repeat(++indent)
      } else if (char === '}' || char === ']') {
        result += '\n' + '  '.repeat(--indent) + char
      } else if (char === ';') {
        result += char + '\n' + '  '.repeat(indent)
      } else if (char === ',') {
        result += char + '\n' + '  '.repeat(indent)
      } else if (char === ' ') {
        // 移除多余空格
        if (result.length > 0 && result[result.length - 1] !== ' ' &&
            !['(', '[', '{', '=', '+', '-', '*', '/', '%', '!', '&', '|', '<', '>', '?', ':', ';', ','].includes(result[result.length - 1] || '')) {
          result += char
        }
      } else {
        result += char
      }
    } else {
      result += char
    }
  }

  return result
    .replace(/\n\s+\n/g, '\n\n')
    .replace(/^\s+/, '')
    .replace(/\s+$/, '')
}

// 解码字符串
const decodeStrings = (code: string): string => {
  // 解码 Base64
  code = code.replace(/atob\(([^)]+)\)/g, (match, encoded) => {
    try {
      // 使用Function构造函数替代eval，更安全
      const getEncodedValue = new Function(`return ${encoded}`)
      const decoded = decodeURIComponent(escape(atob(getEncodedValue())))
      return `"${decoded}"`
    } catch {
      return match
    }
  })

  // 解码 Hex
  code = code.replace(/([0-9a-fA-F]{2})+/g, (match) => {
    if (match.length % 2 === 0) {
      try {
        const decoded = match.match(/.{2}/g)?.map(c => String.fromCharCode(parseInt(c, 16))).join('') || ''
        if (decoded.length > 0) {
          return `"${decoded}"`
        }
      } catch {}
    }
    return match
  })

  return code
}

// 移除死代码
const removeDeadCode = (code: string): string => {
  // 移除 if (false) 块
  code = code.replace(/if\s*\(false\)\s*{[\s\S]*?}/g, '')
  // 移除 for (var i=0; i<0; i++) 块
  code = code.replace(/for\s*\([^)]*i\s*<\s*0[^)]*\)\s*{[\s\S]*?}/g, '')
  // 移除 while (false) 块
  code = code.replace(/while\s*\(false\)\s*{[\s\S]*?}/g, '')
  return code
}

// 扁平化控制流
const unflattenControlFlow = (code: string): string => {
  // 将 switch (true) 转换为 if 语句
  code = code.replace(/switch\s*\(true\)\s*{([\s\S]*?)}/g, (match, content) => {
    const cases = content.match(/case\s*\(([^)]+)\)\s*:\s*{([\s\S]*?)}break;/g) || []
    let result = ''

    cases.forEach((caseBlock: string, index: number) => {
      const caseMatch = caseBlock.match(/case\s*\(([^)]+)\)\s*:\s*{([\s\S]*?)}break;/)
      if (caseMatch) {
        const condition = caseMatch[1]
        const body = caseMatch[2]
        result += (index > 0 ? ' else ' : '') + `if (${condition}) {${body}}`
      }
    })

    return result || match
  })

  return code
}

// 简化变量名
const simplifyVariableNames = (code: string): string => {
  const variableRegex = /\b(var|let|const)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\b/g
  const variables = new Set<string>()
  let match

  while ((match = variableRegex.exec(code)) !== null) {
    if (match[2]) {
      variables.add(match[2])
    }
  }

  const variableMap: Record<string, string> = {}
  let counter = 0
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

  for (const variable of variables) {
    if (variable.length > 3 && /^_+[a-zA-Z0-9_]+$/.test(variable)) {
      let name = ''
      let num = counter
      do {
        name = chars[num % 52] + name
        num = Math.floor(num / 52)
      } while (num > 0)
      variableMap[variable] = name
      counter++
    }
  }

  // 替换变量名
  for (const [original, replacement] of Object.entries(variableMap)) {
    const regex = new RegExp(`\\b${original}\\b`, 'g')
    code = code.replace(regex, replacement)
  }

  return code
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
  deobfuscatedCode.value = ''
}

// 示例代码
const loadExample = () => {
  inputCode.value = `_0x1a2b=function(_0x3c4d){return decodeURIComponent(escape(atob(_0x3c4d)));};const _0x5e6f=["SGVsbG8gV29ybGQ=","Y29uc29sZQ==","Y29udGVudA==","dG90YWw="];function _0x7g8h(_0x9i0j){let _0x1k2l=0x0;for(let _0x3m4n=0x0;_0x3m4n<_0x9i0j["length"];_0x3m4n++){_0x1k2l+=_0x9i0j[_0x3m4n];}return _0x1k2l;}if(false){var _0x5o6p=0x1;}const _0x7q8r=[{"_0x9s0t":_0x1a2b(_0x5e6f[0x0]),"_0x1u2v":0x1.99},{"_0x9s0t":_0x1a2b(_0x5e6f[0x1]),"_0x1u2v":0x0.99},{"_0x9s0t":_0x1a2b(_0x5e6f[0x2]),"_0x1u2v":0x2.49}];const _0x3w4x=_0x7q8r["map"](function(_0x5y6z){return _0x5y6z["_0x1u2v"];});const _0x7a8b=_0x7g8h(_0x3w4x);console[_0x1a2b(_0x5e6f[0x3])](_0x1a2b(_0x5e6f[0x0])+": ",_0x7a8b);`
}
</script>

<template>
  <div class="code-deobfuscator">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">🔓</span>
        代码反混淆
      </h1>
      <p class="tool-description">反混淆JavaScript代码，提高代码可读性</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <el-checkbox v-model="options.renameVariables" border>
            简化变量名
          </el-checkbox>
          <el-checkbox v-model="options.beautify" border>
            美化代码
          </el-checkbox>
          <el-checkbox v-model="options.decodeStrings" border>
            解码字符串
          </el-checkbox>
          <el-checkbox v-model="options.removeDeadCode" border>
            移除死代码
          </el-checkbox>
          <el-checkbox v-model="options.flattenControlFlow" border>
            扁平化控制流
          </el-checkbox>
        </div>
      </div>

      <!-- 代码输入 -->
      <div class="code-section">
        <div class="section-header">
          <h3>混淆代码</h3>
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
          placeholder="输入要反混淆的JavaScript代码..."
          clearable
        />
      </div>

      <!-- 反混淆按钮 -->
      <div class="deobfuscate-section">
        <el-button
          type="primary"
          @click="deobfuscateCode"
          :loading="isDeobfuscating"
          size="large"
        >
          <el-icon><Unlock /></el-icon>
          {{ isDeobfuscating ? '反混淆中...' : '反混淆代码' }}
        </el-button>
      </div>

      <!-- 反混淆结果 -->
      <div class="code-section">
        <div class="section-header">
          <h3>反混淆后的代码</h3>
          <el-button size="small" @click="copyCode(deobfuscatedCode)" :disabled="!deobfuscatedCode">
            <el-icon><CopyDocument /></el-icon>
            复制
          </el-button>
        </div>
        <el-input
          v-model="deobfuscatedCode"
          type="textarea"
          :rows="10"
          placeholder="反混淆后的代码将显示在这里..."
          readonly
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="deobfuscateCode" :loading="isDeobfuscating">
        <el-icon><Unlock /></el-icon>
        {{ isDeobfuscating ? '反混淆中...' : '反混淆代码' }}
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
.code-deobfuscator {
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

.deobfuscate-section {
  text-align: center;
  margin: 24px 0;
}

.deobfuscate-section .el-button {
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
  .code-deobfuscator {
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
