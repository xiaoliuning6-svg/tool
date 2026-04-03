<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

type Language = 'java' | 'typescript' | 'csharp' | 'python' | 'go' | 'rust'

const inputJson = ref('')
const outputCode = ref('')
const className = ref('User')
const language = ref<Language>('java')

const generateEntity = () => {
  try {
    if (!inputJson.value.trim()) {
      ElMessage.warning('请输入JSON内容')
      return
    }

    const jsonObj = JSON.parse(inputJson.value)
    const name = className.value || 'Root'

    switch (language.value) {
      case 'java':
        outputCode.value = generateJava(jsonObj, name)
        break
      case 'typescript':
        outputCode.value = generateTypeScript(jsonObj, name)
        break
      case 'csharp':
        outputCode.value = generateCSharp(jsonObj, name)
        break
      case 'python':
        outputCode.value = generatePython(jsonObj, name)
        break
      case 'go':
        outputCode.value = generateGo(jsonObj, name)
        break
      case 'rust':
        outputCode.value = generateRust(jsonObj, name)
        break
    }

    ElMessage.success('生成成功')
  } catch (error) {
    ElMessage.error('JSON格式错误：' + (error as Error).message)
  }
}

const getType = (value: unknown, lang: Language): string => {
  const typeMap: Record<Language, Record<string, string>> = {
    java: {
      string: 'String',
      number: 'Double',
      boolean: 'Boolean',
      object: 'Object',
      array: 'List<Object>',
    },
    typescript: {
      string: 'string',
      number: 'number',
      boolean: 'boolean',
      object: 'any',
      array: 'any[]',
    },
    csharp: {
      string: 'string',
      number: 'double',
      boolean: 'bool',
      object: 'object',
      array: 'List<object>',
    },
    python: {
      string: 'str',
      number: 'float',
      boolean: 'bool',
      object: 'dict',
      array: 'list',
    },
    go: {
      string: 'string',
      number: 'float64',
      boolean: 'bool',
      object: 'interface{}',
      array: '[]interface{}',
    },
    rust: {
      string: 'String',
      number: 'f64',
      boolean: 'bool',
      object: 'serde_json::Value',
      array: 'Vec<serde_json::Value>',
    },
  }

  if (value === null) return typeMap[lang].object || 'object'
  if (Array.isArray(value)) {
    if (value.length > 0) {
      const itemType = getType(value[0], lang)
      if (lang === 'java') return `List<${itemType}>`
      if (lang === 'typescript') return `${itemType}[]`
      if (lang === 'csharp') return `List<${itemType}>`
      if (lang === 'python') return `list[${itemType}]`
      if (lang === 'go') return `[]${itemType}`
      if (lang === 'rust') return `Vec<${itemType}>`
    }
    return typeMap[lang].array || 'array'
  }

  const jsType = typeof value
  return typeMap[lang][jsType] || typeMap[lang].object || 'object'
}

const toPascalCase = (str: string): string => {
  return str.replace(/(?:^|_)(\w)/g, (_, c) => c.toUpperCase())
}

const toCamelCase = (str: string): string => {
  const pascal = toPascalCase(str)
  return pascal.charAt(0).toLowerCase() + pascal.slice(1)
}

const generateJava = (obj: Record<string, unknown>, name: string): string => {
  let code = `public class ${name} {\n`
  const nestedClasses: string[] = []

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toCamelCase(key)

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const nestedClassName = toPascalCase(key)
      code += `    private ${nestedClassName} ${fieldName};\n`
      nestedClasses.push(generateJava(value as Record<string, unknown>, nestedClassName))
    } else if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
      const itemClassName = toPascalCase(key.replace(/s$/, ''))
      code += `    private List<${itemClassName}> ${fieldName};\n`
      nestedClasses.push(generateJava(value[0] as Record<string, unknown>, itemClassName))
    } else {
      code += `    private ${getType(value, 'java')} ${fieldName};\n`
    }
  }

  code += '\n    // Getters and Setters\n'
  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toCamelCase(key)
    const pascalKey = toPascalCase(key)
    const type = getType(value, 'java')

    code += `    public ${type} get${pascalKey}() {\n`
    code += `        return ${fieldName};\n`
    code += `    }\n\n`
    code += `    public void set${pascalKey}(${type} ${fieldName}) {\n`
    code += `        this.${fieldName} = ${fieldName};\n`
    code += `    }\n\n`
  }

  code += '}'

  if (nestedClasses.length > 0) {
    code = nestedClasses.join('\n\n') + '\n\n' + code
  }

  return code
}

const generateTypeScript = (obj: Record<string, unknown>, name: string): string => {
  let code = `interface ${name} {\n`
  const nestedInterfaces: string[] = []

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toCamelCase(key)

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const nestedName = toPascalCase(key)
      code += `  ${fieldName}: ${nestedName};\n`
      nestedInterfaces.push(generateTypeScript(value as Record<string, unknown>, nestedName))
    } else if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
      const itemName = toPascalCase(key.replace(/s$/, ''))
      code += `  ${fieldName}: ${itemName}[];\n`
      nestedInterfaces.push(generateTypeScript(value[0] as Record<string, unknown>, itemName))
    } else {
      code += `  ${fieldName}: ${getType(value, 'typescript')};\n`
    }
  }

  code += '}'

  if (nestedInterfaces.length > 0) {
    code = nestedInterfaces.join('\n\n') + '\n\n' + code
  }

  return code
}

const generateCSharp = (obj: Record<string, unknown>, name: string): string => {
  let code = `public class ${name}\n{\n`
  const nestedClasses: string[] = []

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toPascalCase(key)

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const nestedClassName = toPascalCase(key)
      code += `    public ${nestedClassName} ${fieldName} { get; set; }\n`
      nestedClasses.push(generateCSharp(value as Record<string, unknown>, nestedClassName))
    } else if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
      const itemClassName = toPascalCase(key.replace(/s$/, ''))
      code += `    public List<${itemClassName}> ${fieldName} { get; set; }\n`
      nestedClasses.push(generateCSharp(value[0] as Record<string, unknown>, itemClassName))
    } else {
      code += `    public ${getType(value, 'csharp')} ${fieldName} { get; set; }\n`
    }
  }

  code += '}'

  if (nestedClasses.length > 0) {
    code = nestedClasses.join('\n\n') + '\n\n' + code
  }

  return code
}

const generatePython = (obj: Record<string, unknown>, name: string): string => {
  let code = `from dataclasses import dataclass\nfrom typing import List, Optional\n\n@dataclass\nclass ${name}:\n`

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toCamelCase(key)
    code += `    ${fieldName}: ${getType(value, 'python')}\n`
  }

  return code
}

const generateGo = (obj: Record<string, unknown>, name: string): string => {
  let code = `type ${name} struct {\n`

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toPascalCase(key)
    const jsonTag = toCamelCase(key)
    code += `    ${fieldName} ${getType(value, 'go')} \`json:"${jsonTag}"\`\n`
  }

  code += '}'
  return code
}

const generateRust = (obj: Record<string, unknown>, name: string): string => {
  let code = `use serde::{Deserialize, Serialize};\n\n#[derive(Debug, Serialize, Deserialize)]\npub struct ${name} {\n`

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toCamelCase(key)
    code += `    pub ${fieldName}: ${getType(value, 'rust')},\n`
  }

  code += '}'
  return code
}

const copyResult = async () => {
  if (!outputCode.value) {
    ElMessage.warning('没有可复制的内容')
    return
  }
  try {
    await navigator.clipboard.writeText(outputCode.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}

const clearAll = () => {
  inputJson.value = ''
  outputCode.value = ''
  ElMessage.success('已清空')
}

const loadExample = () => {
  inputJson.value = JSON.stringify({
    "id": 1,
    "name": "张三",
    "email": "zhangsan@example.com",
    "age": 28,
    "isActive": true,
    "address": {
      "street": "朝阳区",
      "city": "北京",
      "zipCode": "100000"
    },
    "hobbies": ["读书", "旅游", "编程"],
    "orders": [
      {
        "orderId": "ORD001",
        "amount": 199.99,
        "status": "completed"
      }
    ]
  }, null, 2)
}
</script>

<template>
  <div class="json-to-entity">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-select v-model="language" style="width: 140px">
          <el-option label="Java" value="java" />
          <el-option label="TypeScript" value="typescript" />
          <el-option label="C#" value="csharp" />
          <el-option label="Python" value="python" />
          <el-option label="Go" value="go" />
          <el-option label="Rust" value="rust" />
        </el-select>

        <el-input
          v-model="className"
          placeholder="类名"
          style="width: 150px"
        />
      </div>

      <div class="toolbar-right">
        <el-button type="primary" @click="generateEntity">
          <el-icon><Magic /></el-icon>
          生成实体类
        </el-button>
        <el-button @click="loadExample">
          <el-icon><Document /></el-icon>
          示例
        </el-button>
        <el-button @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
        <el-button type="info" @click="copyResult">
          <el-icon><CopyDocument /></el-icon>
          复制
        </el-button>
      </div>
    </div>

    <div class="editor-container">
      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">📥 输入 JSON</span>
        </div>
        <el-input
          v-model="inputJson"
          type="textarea"
          :rows="20"
          placeholder="请输入JSON内容..."
          class="json-input"
        />
      </div>

      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">📤 生成的 {{ language.toUpperCase() }} 代码</span>
        </div>
        <el-input
          v-model="outputCode"
          type="textarea"
          :rows="20"
          readonly
          placeholder="生成的实体类代码将显示在这里..."
          class="code-output"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.json-to-entity {
  max-width: 1400px;
  margin: 0 auto;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.editor-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.editor-panel {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.panel-header {
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #e4e7ed;
}

.panel-title {
  font-weight: 500;
  color: #303133;
}

.json-input :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
}

.code-output :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  background: #f5f7fa;
}

@media (max-width: 968px) {
  .editor-container {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left,
  .toolbar-right {
    justify-content: center;
  }
}
</style>
