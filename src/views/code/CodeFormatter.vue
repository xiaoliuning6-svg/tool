<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

type CodeType = 'javascript' | 'css' | 'html' | 'xml' | 'json' | 'sql'

const codeType = ref<CodeType>('javascript')
const inputCode = ref('')
const outputCode = ref('')
const indentSize = ref(2)

const formatCode = () => {
  try {
    if (!inputCode.value.trim()) {
      ElMessage.warning('请输入代码内容')
      return
    }

    let formatted = inputCode.value

    switch (codeType.value) {
      case 'json':
        formatted = JSON.stringify(JSON.parse(inputCode.value), null, indentSize.value)
        break
      case 'javascript':
        formatted = formatJavaScript(inputCode.value)
        break
      case 'css':
        formatted = formatCSS(inputCode.value)
        break
      case 'html':
      case 'xml':
        formatted = formatHTML(inputCode.value)
        break
      case 'sql':
        formatted = formatSQL(inputCode.value)
        break
    }

    outputCode.value = formatted
    ElMessage.success('格式化成功')
  } catch (error) {
    ElMessage.error('格式化失败：' + (error as Error).message)
  }
}

const formatJavaScript = (code: string): string => {
  const formatted = code
    .replace(/;/g, ';\n')
    .replace(/{/g, ' {\n')
    .replace(/}/g, '\n}\n')
    .replace(/,/g, ', ')
    .replace(/\s+/g, ' ')

  const lines = formatted.split('\n')
  let indent = 0
  const result: string[] = []

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.endsWith('}')) indent = Math.max(0, indent - 1)
    result.push('  '.repeat(indent) + trimmed)
    if (trimmed.endsWith('{')) indent++
  }

  return result.join('\n')
}

const formatCSS = (code: string): string => {
  return code
    .replace(/\s*{/g, ' {\n  ')
    .replace(/;/g, ';\n  ')
    .replace(/\s*}/g, '\n}\n')
    .replace(/,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

const formatHTML = (code: string): string => {
  let formatted = ''
  let indent = 0
  const tab = '  '.repeat(indentSize.value)

  code.split(/>\s*</).forEach((element) => {
    if (element.match(/^\/\w/)) {
      indent--
    }
    formatted += tab.repeat(indent) + '<' + element + '>\n'
    if (element.match(/^<?\w[^>]*[^/]$/)) {
      indent++
    }
  })

  return formatted.substring(1, formatted.length - 2)
}

const formatSQL = (code: string): string => {
  const keywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'INSERT', 'UPDATE', 'DELETE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'ORDER', 'BY', 'HAVING', 'LIMIT', 'VALUES', 'SET']

  let formatted = code
  keywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
    formatted = formatted.replace(regex, `\n${keyword}`)
  })

  return formatted.trim()
}

const compressCode = () => {
  if (!inputCode.value.trim()) {
    ElMessage.warning('请输入代码内容')
    return
  }

  let compressed = inputCode.value
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (codeType.value === 'json') {
    try {
      compressed = JSON.stringify(JSON.parse(inputCode.value))
    } catch {
      // 如果不是有效JSON，使用普通压缩
    }
  }

  outputCode.value = compressed
  ElMessage.success('压缩成功')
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
  inputCode.value = ''
  outputCode.value = ''
  ElMessage.success('已清空')
}

const loadExample = () => {
  const examples: Record<CodeType, string> = {
    javascript: `function greet(name) {
  if(name){
  return "Hello, "+name+"!";
  }
  return "Hello, World!";
}`,
    css: `.container {display:flex;justify-content:center;align-items:center;padding:20px;margin:10px;background:#fff;}`,
    html: `<!DOCTYPE html><html><head><title>示例</title></head><body><div class="container"><h1>Hello World</h1><p>这是一个示例</p></div></body></html>`,
    xml: `<?xml version="1.0"?><root><item id="1"><name>示例</name><value>100</value></item></root>`,
    json: `{"name":"张三","age":28,"address":{"city":"北京","street":"朝阳区"},"hobbies":["读书","旅游"]}}`,
    sql: `SELECT id, name, email FROM users WHERE status = 'active' AND created_at > '2024-01-01' ORDER BY created_at DESC LIMIT 10`
  }

  inputCode.value = examples[codeType.value]
}
</script>

<template>
  <div class="code-formatter">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-select v-model="codeType" style="width: 140px">
          <el-option label="JavaScript" value="javascript" />
          <el-option label="CSS" value="css" />
          <el-option label="HTML" value="html" />
          <el-option label="XML" value="xml" />
          <el-option label="JSON" value="json" />
          <el-option label="SQL" value="sql" />
        </el-select>

        <el-select v-model="indentSize" style="width: 100px">
          <el-option label="2空格" :value="2" />
          <el-option label="4空格" :value="4" />
          <el-option label="Tab" :value="1" />
        </el-select>
      </div>

      <div class="toolbar-center">
        <el-button-group>
          <el-button type="primary" @click="formatCode">
            <el-icon><Magic /></el-icon>
            格式化
          </el-button>
          <el-button type="success" @click="compressCode">
            <el-icon><Compress /></el-icon>
            压缩
          </el-button>
        </el-button-group>
      </div>

      <div class="toolbar-right">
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
          <span class="panel-title">📥 输入代码</span>
        </div>
        <el-input
          v-model="inputCode"
          type="textarea"
          :rows="20"
          placeholder="请输入代码内容..."
          class="code-input"
        />
      </div>

      <div class="editor-panel">
        <div class="panel-header">
          <span class="panel-title">📤 格式化结果</span>
        </div>
        <el-input
          v-model="outputCode"
          type="textarea"
          :rows="20"
          readonly
          placeholder="格式化后的代码将显示在这里..."
          class="code-output"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.code-formatter {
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
.toolbar-center,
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

.code-input :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
}

.code-output :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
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
  .toolbar-center,
  .toolbar-right {
    justify-content: center;
  }
}
</style>
