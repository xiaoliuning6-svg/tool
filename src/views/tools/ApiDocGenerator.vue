<template>
  <div class="api-doc-generator">
    <h1 class="title">API文档生成工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>填写API基本信息，如标题、版本、描述等</li>
        <li>添加API端点，包括路径、方法、参数、响应等</li>
        <li>点击"生成文档"按钮生成API文档</li>
        <li>可以预览生成的文档并导出为Markdown格式</li>
      </ul>
    </div>

    <div class="api-form">
      <h3>API基本信息</h3>
      <el-form :model="apiInfo" label-width="100px" class="basic-info-form">
        <el-form-item label="API标题">
          <el-input v-model="apiInfo.title" placeholder="请输入API标题" />
        </el-form-item>
        <el-form-item label="版本">
          <el-input v-model="apiInfo.version" placeholder="请输入版本号" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input type="textarea" v-model="apiInfo.description" placeholder="请输入API描述" :rows="3" />
        </el-form-item>
        <el-form-item label="基础URL">
          <el-input v-model="apiInfo.baseUrl" placeholder="请输入基础URL" />
        </el-form-item>
      </el-form>

      <h3>API端点</h3>
      <div class="endpoints-section">
        <div v-for="(endpoint, index) in apiInfo.endpoints" :key="index" class="endpoint-item">
          <el-card shadow="hover" class="endpoint-card">
            <template #header>
              <div class="endpoint-header">
                <span>端点 {{ index + 1 }}</span>
                <el-button type="danger" size="small" @click="removeEndpoint(index)">
                  删除
                </el-button>
              </div>
            </template>
            <el-form :model="endpoint" label-width="100px">
              <el-form-item label="路径">
                <el-input v-model="endpoint.path" placeholder="请输入API路径" />
              </el-form-item>
              <el-form-item label="方法">
                <el-select v-model="endpoint.method" placeholder="请选择HTTP方法">
                  <el-option label="GET" value="GET" />
                  <el-option label="POST" value="POST" />
                  <el-option label="PUT" value="PUT" />
                  <el-option label="DELETE" value="DELETE" />
                  <el-option label="PATCH" value="PATCH" />
                </el-select>
              </el-form-item>
              <el-form-item label="描述">
                <el-input type="textarea" v-model="endpoint.description" placeholder="请输入端点描述" :rows="2" />
              </el-form-item>

              <h4>请求参数</h4>
              <div class="params-section">
                <div v-for="(param, paramIndex) in endpoint.params" :key="paramIndex" class="param-item">
                  <el-row :gutter="20">
                    <el-col :span="6">
                      <el-input v-model="param.name" placeholder="参数名" />
                    </el-col>
                    <el-col :span="6">
                      <el-select v-model="param.type" placeholder="类型">
                        <el-option label="string" value="string" />
                        <el-option label="number" value="number" />
                        <el-option label="boolean" value="boolean" />
                        <el-option label="object" value="object" />
                        <el-option label="array" value="array" />
                      </el-select>
                    </el-col>
                    <el-col :span="6">
                      <el-select v-model="param.in" placeholder="位置">
                        <el-option label="query" value="query" />
                        <el-option label="path" value="path" />
                        <el-option label="body" value="body" />
                        <el-option label="header" value="header" />
                      </el-select>
                    </el-col>
                    <el-col :span="4">
                      <el-checkbox v-model="param.required">必填</el-checkbox>
                    </el-col>
                    <el-col :span="2">
                      <el-button type="danger" size="small" @click="removeParam(index, paramIndex)">
                        删除
                      </el-button>
                    </el-col>
                  </el-row>
                  <el-input type="textarea" v-model="param.description" placeholder="参数描述" :rows="1" class="param-desc" />
                </div>
                <el-button type="primary" size="small" @click="addParam(index)">
                  添加参数
                </el-button>
              </div>

              <h4>响应</h4>
              <el-form-item label="状态码">
                <el-input v-model="endpoint.response.statusCode" placeholder="请输入状态码" />
              </el-form-item>
              <el-form-item label="响应体">
                <el-input type="textarea" v-model="endpoint.response.body" placeholder="请输入响应体" :rows="3" />
              </el-form-item>
              <el-form-item label="响应描述">
                <el-input type="textarea" v-model="endpoint.response.description" placeholder="请输入响应描述" :rows="2" />
              </el-form-item>
            </el-form>
          </el-card>
        </div>
        <el-button type="primary" @click="addEndpoint">
          添加API端点
        </el-button>
      </div>

      <div class="action-section">
        <el-button type="primary" @click="generateDoc" :loading="loading">
          {{ loading ? '生成中...' : '生成文档' }}
        </el-button>
        <el-button @click="exportDoc" :disabled="!generatedDoc">
          导出Markdown
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>

    <div v-if="generatedDoc" class="doc-preview">
      <h3>文档预览</h3>
      <div class="preview-content">
        <pre>{{ generatedDoc }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// API信息类型定义
interface Param {
  name: string
  type: string
  in: string
  required: boolean
  description: string
}

interface Response {
  statusCode: string
  body: string
  description: string
}

interface Endpoint {
  path: string
  method: string
  description: string
  params: Param[]
  response: Response
}

interface ApiInfo {
  title: string
  version: string
  description: string
  baseUrl: string
  endpoints: Endpoint[]
}

// 状态管理
const loading = ref(false)
const generatedDoc = ref('')
const apiInfo = ref<ApiInfo>({
  title: 'API文档',
  version: '1.0.0',
  description: 'API接口文档',
  baseUrl: 'https://api.example.com',
  endpoints: [
    {
      path: '/api/users',
      method: 'GET',
      description: '获取用户列表',
      params: [
        {
          name: 'page',
          type: 'number',
          in: 'query',
          required: false,
          description: '页码'
        },
        {
          name: 'limit',
          type: 'number',
          in: 'query',
          required: false,
          description: '每页数量'
        }
      ],
      response: {
        statusCode: '200',
        body: '{"data": [{"id": 1, "name": "User 1"}], "total": 100}',
        description: '成功获取用户列表'
      }
    }
  ]
})

// 添加API端点
const addEndpoint = () => {
  apiInfo.value.endpoints.push({
    path: '',
    method: 'GET',
    description: '',
    params: [],
    response: {
      statusCode: '200',
      body: '',
      description: ''
    }
  })
}

// 删除API端点
const removeEndpoint = (index: number) => {
  apiInfo.value.endpoints.splice(index, 1)
}

// 添加参数
const addParam = (endpointIndex: number) => {
  const endpoint = apiInfo.value.endpoints[endpointIndex]
  if (endpoint) {
    endpoint.params.push({
      name: '',
      type: 'string',
      in: 'query',
      required: false,
      description: ''
    })
  }
}

// 删除参数
const removeParam = (endpointIndex: number, paramIndex: number) => {
  const endpoint = apiInfo.value.endpoints[endpointIndex]
  if (endpoint) {
    endpoint.params.splice(paramIndex, 1)
  }
}

// 生成文档
const generateDoc = () => {
  loading.value = true

  // 模拟生成文档
  setTimeout(() => {
    let doc = `# ${apiInfo.value.title}\n\n`
    doc += `## 版本\n${apiInfo.value.version}\n\n`
    doc += `## 描述\n${apiInfo.value.description}\n\n`
    doc += `## 基础URL\n${apiInfo.value.baseUrl}\n\n`
    doc += `## API端点\n\n`

    apiInfo.value.endpoints.forEach((endpoint, index) => {
      doc += `### ${index + 1}. ${endpoint.method} ${endpoint.path}\n\n`
      doc += `#### 描述\n${endpoint.description}\n\n`

      if (endpoint.params.length > 0) {
        doc += `#### 请求参数\n| 参数名 | 类型 | 位置 | 必填 | 描述 |\n| --- | --- | --- | --- | --- |\n`
        endpoint.params.forEach(param => {
          doc += `| ${param.name} | ${param.type} | ${param.in} | ${param.required ? '是' : '否'} | ${param.description} |\n`
        })
        doc += `\n`
      }

      doc += `#### 响应\n`
      doc += `**状态码**: ${endpoint.response.statusCode}\n\n`
      doc += `**响应体**:\n\`\`\`json\n${endpoint.response.body}\n\`\`\`\n\n`
      doc += `**描述**: ${endpoint.response.description}\n\n`
    })

    generatedDoc.value = doc
    loading.value = false
    ElMessage.success('文档生成成功')
  }, 1000)
}

// 导出文档
const exportDoc = () => {
  if (!generatedDoc.value) return

  const blob = new Blob([generatedDoc.value], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `api-documentation-${new Date().toISOString().split('T')[0]}.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('文档已导出')
}

// 重置表单
const resetForm = () => {
  apiInfo.value = {
    title: 'API文档',
    version: '1.0.0',
    description: 'API接口文档',
    baseUrl: 'https://api.example.com',
    endpoints: [
      {
        path: '/api/users',
        method: 'GET',
        description: '获取用户列表',
        params: [
          {
            name: 'page',
            type: 'number',
            in: 'query',
            required: false,
            description: '页码'
          },
          {
            name: 'limit',
            type: 'number',
            in: 'query',
            required: false,
            description: '每页数量'
          }
        ],
        response: {
          statusCode: '200',
          body: '{"data": [{"id": 1, "name": "User 1"}], "total": 100}',
          description: '成功获取用户列表'
        }
      }
    ]
  }
  generatedDoc.value = ''
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.api-doc-generator {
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

.api-form {
  margin-bottom: 40px;
}

.api-form h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.basic-info-form {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
}

.endpoints-section {
  margin-bottom: 30px;
}

.endpoint-item {
  margin-bottom: 20px;
}

.endpoint-card {
  margin-bottom: 20px;
}

.endpoint-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.endpoint-header span {
  font-weight: bold;
  color: #333;
}

.params-section {
  margin-bottom: 20px;
}

.param-item {
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.param-desc {
  margin-top: 5px;
}

.action-section {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

.doc-preview {
  margin-top: 40px;
}

.doc-preview h3 {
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

  .endpoint-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .param-item {
    padding: 10px 5px;
  }
}
</style>