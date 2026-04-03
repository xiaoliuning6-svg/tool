<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const markdownInput = ref('')
const htmlOutput = ref('')
const isConverting = ref(false)
const options = ref({
  enableHeadingIds: true,
  enableTaskLists: true,
  enableTables: true,
  enableLinks: true,
  enableImages: true,
  enableCodeBlocks: true,
  enableBlockquotes: true,
  enableLists: true
})

// Markdown转HTML实现
const convertMarkdown = () => {
  if (!markdownInput.value) {
    ElMessage.warning('请输入Markdown内容')
    return
  }

  isConverting.value = true

  try {
    let html = markdownInput.value

    // 1. 标题
    if (options.value.enableHeadingIds) {
      html = html.replace(/^(#{1,6})\s+(.+)$/gm, (match, hashes, text) => {
        const level = hashes.length
        const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
        return `<h${level} id="${id}">${text}</h${level}>`
      })
    } else {
      html = html.replace(/^(#{1,6})\s+(.+)$/gm, (match, hashes, text) => {
        const level = hashes.length
        return `<h${level}>${text}</h${level}>`
      })
    }

    // 2. 粗体和斜体
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>')

    // 3. 代码块
    if (options.value.enableCodeBlocks) {
      html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
        return `<pre><code>${code.trim()}</code></pre>`
      })
      html = html.replace(/`(.*?)`/g, '<code>$1</code>')
    }

    // 4. 链接
    if (options.value.enableLinks) {
      html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
    }

    // 5. 图片
    if (options.value.enableImages) {
      html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')
    }

    // 6. 列表
    if (options.value.enableLists) {
      // 无序列表
      html = html.replace(/^\s*-\s+(.+)$/gm, '<li>$1</li>')
      html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
      // 有序列表
      html = html.replace(/^\s*\d+\.\s+(.+)$/gm, '<li>$1</li>')
      html = html.replace(/(<li>.*<\/li>)/gs, '<ol>$1</ol>')
    }

    // 7. 任务列表
    if (options.value.enableTaskLists) {
      html = html.replace(/^\s*-\s*\[\s*\]\s+(.+)$/gm, '<li><input type="checkbox" disabled /> $1</li>')
      html = html.replace(/^\s*-\s*\[x\]\s+(.+)$/gm, '<li><input type="checkbox" disabled checked /> $1</li>')
    }

    // 8. 表格
    if (options.value.enableTables) {
      // 简单表格处理
      const tableRegex = /\|(.+)\|\n\|([-| :]+)\|\n((?:\|.+\|\n)+)/g
      html = html.replace(tableRegex, (match, header, separator, rows) => {
        const headers = header.split('|').map((h: string) => h.trim()).filter((h: string) => h)
        const rowsArray = rows.split('\n').filter((r: string) => r.trim())

        let tableHtml = '<table><thead><tr>'
        headers.forEach((header: string) => {
          tableHtml += `<th>${header}</th>`
        })
        tableHtml += '</tr></thead><tbody>'

        rowsArray.forEach((row: string) => {
          const cells = row.split('|').map((c: string) => c.trim()).filter((c: string) => c)
          tableHtml += '<tr>'
          cells.forEach((cell: string) => {
            tableHtml += `<td>${cell}</td>`
          })
          tableHtml += '</tr>'
        })

        tableHtml += '</tbody></table>'
        return tableHtml
      })
    }

    // 9. 引用
    if (options.value.enableBlockquotes) {
      html = html.replace(/^>\s+(.+)$/gm, '<blockquote>$1</blockquote>')
    }

    // 10. 水平线
    html = html.replace(/^\s*[-*_]{3,}\s*$/gm, '<hr />')

    // 11. 段落
    html = html.replace(/^(?!<[a-z])[^\n]+(?!<\/[a-z])/gm, (match) => {
      if (!match.trim()) return match
      return `<p>${match.trim()}</p>`
    })

    // 12. 换行
    html = html.replace(/\n/g, '<br />')

    htmlOutput.value = html
    ElMessage.success('转换成功')
  } catch (error) {
    ElMessage.error('转换失败：' + (error as Error).message)
  } finally {
    isConverting.value = false
  }
}

// 复制HTML
const copyHtml = async () => {
  if (!htmlOutput.value) {
    ElMessage.warning('没有HTML可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(htmlOutput.value)
    ElMessage.success('复制成功')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 清空
const clearAll = () => {
  markdownInput.value = ''
  htmlOutput.value = ''
}

// 示例Markdown
const loadExample = () => {
  markdownInput.value = `# Markdown 示例

## 二级标题

### 三级标题

**粗体文本** 和 *斜体文本*

行内代码

javascript
// 代码块
function hello() {
  console.log('Hello World!');
}


[链接](https://example.com)

![图片](https://via.placeholder.com/150)

- 无序列表项 1
- 无序列表项 2
  - 嵌套列表项

1. 有序列表项 1
2. 有序列表项 2

- [x] 已完成的任务
- [ ] 未完成的任务

| 表头1 | 表头2 |
|-------|-------|
| 单元格1 | 单元格2 |
| 单元格3 | 单元格4 |

> 引用文本

---

这是一个段落。

另一个段落。`
  convertMarkdown()
}

// 实时转换
watch(markdownInput, () => {
  if (markdownInput.value) {
    convertMarkdown()
  } else {
    htmlOutput.value = ''
  }
})
</script>

<template>
  <div class="markdown-to-html">
    <div class="tool-header">
      <h1 class="tool-title">
        <span class="tool-icon">📄</span>
        Markdown转HTML
      </h1>
      <p class="tool-description">将Markdown文本转换为HTML代码</p>
    </div>

    <div class="tool-content">
      <!-- 选项设置 -->
      <div class="options-section">
        <div class="options-grid">
          <el-checkbox v-model="options.enableHeadingIds" border>
            标题ID
          </el-checkbox>
          <el-checkbox v-model="options.enableTaskLists" border>
            任务列表
          </el-checkbox>
          <el-checkbox v-model="options.enableTables" border>
            表格
          </el-checkbox>
          <el-checkbox v-model="options.enableLinks" border>
            链接
          </el-checkbox>
          <el-checkbox v-model="options.enableImages" border>
            图片
          </el-checkbox>
          <el-checkbox v-model="options.enableCodeBlocks" border>
            代码块
          </el-checkbox>
          <el-checkbox v-model="options.enableBlockquotes" border>
            引用
          </el-checkbox>
          <el-checkbox v-model="options.enableLists" border>
            列表
          </el-checkbox>
        </div>
      </div>

      <!-- Markdown输入 -->
      <div class="input-section">
        <div class="section-header">
          <h3>Markdown</h3>
          <div class="section-actions">
            <el-button size="small" @click="loadExample">
              <el-icon><Document /></el-icon>
              加载示例
            </el-button>
          </div>
        </div>
        <el-input
          v-model="markdownInput"
          type="textarea"
          :rows="12"
          placeholder="输入Markdown内容..."
          clearable
        />
      </div>

      <!-- 转换按钮 -->
      <div class="convert-section">
        <el-button
          type="primary"
          @click="convertMarkdown"
          :loading="isConverting"
          size="large"
        >
          <el-icon><RefreshLeft /></el-icon>
          {{ isConverting ? '转换中...' : '转换为HTML' }}
        </el-button>
      </div>

      <!-- HTML输出 -->
      <div class="output-section">
        <div class="section-header">
          <h3>HTML</h3>
          <el-button size="small" @click="copyHtml" :disabled="!htmlOutput">
            <el-icon><CopyDocument /></el-icon>
            复制
          </el-button>
        </div>
        <el-input
          v-model="htmlOutput"
          type="textarea"
          :rows="12"
          placeholder="转换后的HTML将显示在这里..."
          readonly
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="tool-footer">
      <el-button type="primary" @click="convertMarkdown" :loading="isConverting">
        <el-icon><RefreshLeft /></el-icon>
        {{ isConverting ? '转换中...' : '转换为HTML' }}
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
.markdown-to-html {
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
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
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

.input-section,
.output-section {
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

.input-section :deep(.el-textarea__inner),
.output-section :deep(.el-textarea__inner) {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.5;
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
}

.input-section :deep(.el-textarea__inner:hover),
.output-section :deep(.el-textarea__inner:hover) {
  border-color: #1a73e8;
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
}

.convert-section {
  text-align: center;
  margin: 24px 0;
}

.convert-section .el-button {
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
  .markdown-to-html {
    padding: 16px;
  }

  .tool-content {
    padding: 16px;
  }

  .options-grid {
    grid-template-columns: 1fr 1fr;
  }

  .tool-footer {
    flex-direction: column;
  }

  .tool-footer .el-button {
    width: 100%;
  }
}
</style>
