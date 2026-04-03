<template>
  <div class="database-designer">
    <h1 class="title">数据库设计工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>添加数据库表，设置表名和描述</li>
        <li>为每个表添加字段，设置字段名、类型、长度、约束等</li>
        <li>设置表之间的关系（如外键）</li>
        <li>点击"生成SQL"按钮生成创建表的SQL语句</li>
        <li>可以导出SQL语句为文件</li>
      </ul>
    </div>

    <div class="database-form">
      <h3>数据库表</h3>
      <div class="tables-section">
        <div v-for="(table, tableIndex) in database.tables" :key="tableIndex" class="table-item">
          <el-card shadow="hover" class="table-card">
            <template #header>
              <div class="table-header">
                <span>表 {{ tableIndex + 1 }}: {{ table.name }}</span>
                <el-button type="danger" size="small" @click="removeTable(tableIndex)">
                  删除
                </el-button>
              </div>
            </template>
            <el-form :model="table" label-width="100px">
              <el-form-item label="表名">
                <el-input v-model="table.name" placeholder="请输入表名" />
              </el-form-item>
              <el-form-item label="描述">
                <el-input type="textarea" v-model="table.description" placeholder="请输入表描述" :rows="2" />
              </el-form-item>

              <h4>字段</h4>
              <div class="fields-section">
                <div v-for="(field, fieldIndex) in table.fields" :key="fieldIndex" class="field-item">
                  <el-row :gutter="20">
                    <el-col :span="6">
                      <el-input v-model="field.name" placeholder="字段名" />
                    </el-col>
                    <el-col :span="6">
                      <el-select v-model="field.type" placeholder="类型">
                        <el-option label="INT" value="INT" />
                        <el-option label="VARCHAR" value="VARCHAR" />
                        <el-option label="TEXT" value="TEXT" />
                        <el-option label="DATETIME" value="DATETIME" />
                        <el-option label="DATE" value="DATE" />
                        <el-option label="TIME" value="TIME" />
                        <el-option label="BOOLEAN" value="BOOLEAN" />
                        <el-option label="FLOAT" value="FLOAT" />
                        <el-option label="DOUBLE" value="DOUBLE" />
                      </el-select>
                    </el-col>
                    <el-col :span="4">
                      <el-input v-model="field.length" placeholder="长度" v-if="field.type === 'VARCHAR'" />
                      <el-input v-model="field.length" placeholder="长度" v-else-if="field.type === 'INT'" />
                      <el-input v-model="field.length" placeholder="长度" v-else-if="field.type === 'FLOAT'" />
                      <el-input v-model="field.length" placeholder="长度" v-else-if="field.type === 'DOUBLE'" />
                    </el-col>
                    <el-col :span="4">
                      <el-checkbox v-model="field.primaryKey">主键</el-checkbox>
                    </el-col>
                    <el-col :span="4">
                      <el-checkbox v-model="field.notNull">非空</el-checkbox>
                    </el-col>
                    <el-col :span="2">
                      <el-button type="danger" size="small" @click="removeField(tableIndex, fieldIndex)">
                        删除
                      </el-button>
                    </el-col>
                  </el-row>
                  <el-input type="textarea" v-model="field.description" placeholder="字段描述" :rows="1" class="field-desc" />
                </div>
                <el-button type="primary" size="small" @click="addField(tableIndex)">
                  添加字段
                </el-button>
              </div>
            </el-form>
          </el-card>
        </div>
        <el-button type="primary" @click="addTable">
          添加表
        </el-button>
      </div>

      <div class="action-section">
        <el-button type="primary" @click="generateSql" :loading="loading">
          {{ loading ? '生成中...' : '生成SQL' }}
        </el-button>
        <el-button @click="exportSql" :disabled="!generatedSql">
          导出SQL
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>

    <div v-if="generatedSql" class="sql-preview">
      <h3>SQL预览</h3>
      <div class="preview-content">
        <pre>{{ generatedSql }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 数据库类型定义
interface Field {
  name: string
  type: string
  length: string
  primaryKey: boolean
  notNull: boolean
  description: string
}

interface Table {
  name: string
  description: string
  fields: Field[]
}

interface Database {
  tables: Table[]
}

// 状态管理
const loading = ref(false)
const generatedSql = ref('')
const database = ref<Database>({
  tables: [
    {
      name: 'users',
      description: '用户表',
      fields: [
        {
          name: 'id',
          type: 'INT',
          length: '11',
          primaryKey: true,
          notNull: true,
          description: '用户ID'
        },
        {
          name: 'username',
          type: 'VARCHAR',
          length: '50',
          primaryKey: false,
          notNull: true,
          description: '用户名'
        },
        {
          name: 'email',
          type: 'VARCHAR',
          length: '100',
          primaryKey: false,
          notNull: true,
          description: '邮箱'
        },
        {
          name: 'created_at',
          type: 'DATETIME',
          length: '',
          primaryKey: false,
          notNull: true,
          description: '创建时间'
        }
      ]
    }
  ]
})

// 添加表
const addTable = () => {
  database.value.tables.push({
    name: '',
    description: '',
    fields: [
      {
        name: 'id',
        type: 'INT',
        length: '11',
        primaryKey: true,
        notNull: true,
        description: 'ID'
      }
    ]
  })
}

// 删除表
const removeTable = (index: number) => {
  database.value.tables.splice(index, 1)
}

// 添加字段
const addField = (tableIndex: number) => {
  const table = database.value.tables[tableIndex]
  if (table) {
    table.fields.push({
      name: '',
      type: 'VARCHAR',
      length: '50',
      primaryKey: false,
      notNull: false,
      description: ''
    })
  }
}

// 删除字段
const removeField = (tableIndex: number, fieldIndex: number) => {
  const table = database.value.tables[tableIndex]
  if (table) {
    table.fields.splice(fieldIndex, 1)
  }
}

// 生成SQL
const generateSql = () => {
  loading.value = true

  // 模拟生成SQL
  setTimeout(() => {
    let sql = ''

    database.value.tables.forEach(table => {
      sql += `-- ${table.description}\n`
      sql += `CREATE TABLE ${table.name} (\n`

      const fieldSqls = table.fields.map(field => {
        let fieldSql = `  ${field.name} ${field.type}`
        if (field.length) {
          fieldSql += `(${field.length})`
        }
        if (field.notNull) {
          fieldSql += ` NOT NULL`
        }
        if (field.primaryKey) {
          fieldSql += ` PRIMARY KEY`
        }
        return fieldSql
      })

      sql += fieldSqls.join(',\n')
      sql += `\n);\n\n`
    })

    generatedSql.value = sql
    loading.value = false
    ElMessage.success('SQL生成成功')
  }, 1000)
}

// 导出SQL
const exportSql = () => {
  if (!generatedSql.value) return

  const blob = new Blob([generatedSql.value], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `database-schema-${new Date().toISOString().split('T')[0]}.sql`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('SQL已导出')
}

// 重置表单
const resetForm = () => {
  database.value = {
    tables: [
      {
        name: 'users',
        description: '用户表',
        fields: [
          {
            name: 'id',
            type: 'INT',
            length: '11',
            primaryKey: true,
            notNull: true,
            description: '用户ID'
          },
          {
            name: 'username',
            type: 'VARCHAR',
            length: '50',
            primaryKey: false,
            notNull: true,
            description: '用户名'
          },
          {
            name: 'email',
            type: 'VARCHAR',
            length: '100',
            primaryKey: false,
            notNull: true,
            description: '邮箱'
          },
          {
            name: 'created_at',
            type: 'DATETIME',
            length: '',
            primaryKey: false,
            notNull: true,
            description: '创建时间'
          }
        ]
      }
    ]
  }
  generatedSql.value = ''
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.database-designer {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.instructions {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.instructions h3 {
  color: #409eff;
  margin-bottom: 10px;
}

.instructions ul {
  list-style-type: disc;
  padding-left: 20px;
  color: #606266;
}

.instructions li {
  margin-bottom: 5px;
}

.database-form {
  margin-bottom: 40px;
}

.database-form h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.tables-section {
  margin-bottom: 30px;
}

.table-item {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-header span {
  font-weight: bold;
  color: #333;
}

.fields-section {
  margin-bottom: 20px;
}

.field-item {
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.field-desc {
  margin-top: 5px;
}

.action-section {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

.sql-preview {
  margin-top: 40px;
}

.sql-preview h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.preview-content {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
}

.preview-content pre {
  margin: 0;
  white-space: pre-wrap;
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }

  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .field-item {
    padding: 10px 5px;
  }
}
</style>