<template>
  <div class="dependency-analyzer">
    <h1 class="title">依赖分析工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>输入项目路径或上传依赖文件（如package.json、pom.xml等）</li>
        <li>点击"分析依赖"按钮开始分析</li>
        <li>查看项目依赖的详细信息，包括依赖版本、大小、更新状态等</li>
        <li>分析依赖的安全性和兼容性</li>
        <li>可以导出分析报告</li>
      </ul>
    </div>

    <div class="dependency-form">
      <el-form :model="dependencyForm" label-width="100px" class="dependency-input-form">
        <el-form-item label="项目路径">
          <el-input v-model="dependencyForm.path" placeholder="请输入项目路径" />
        </el-form-item>
        <el-form-item label="或上传文件">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :on-change="handleFileUpload"
            :show-file-list="false"
          >
            <el-button type="primary">选择依赖文件</el-button>
          </el-upload>
        </el-form-item>
      </el-form>

      <div class="action-section">
        <el-button type="primary" @click="analyzeDependencies" :loading="loading">
          {{ loading ? '分析中...' : '分析依赖' }}
        </el-button>
        <el-button @click="exportReport" :disabled="!dependencyAnalysis">
          导出报告
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>

    <div v-if="dependencyAnalysis" class="analysis-result">
      <h3>分析结果</h3>

      <div class="analysis-overview">
        <el-card shadow="hover" class="overview-card">
          <template #header>
            <div class="card-header">
              <span>依赖概览</span>
            </div>
          </template>
          <div class="card-content">
            <div class="info-item">
              <span class="info-label">总依赖数：</span>
              <span class="info-value">{{ dependencyAnalysis.totalDependencies }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">直接依赖：</span>
              <span class="info-value">{{ dependencyAnalysis.directDependencies }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">间接依赖：</span>
              <span class="info-value">{{ dependencyAnalysis.indirectDependencies }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">过时依赖：</span>
              <span class="info-value">{{ dependencyAnalysis.outdatedDependencies }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">安全漏洞：</span>
              <span class="info-value">{{ dependencyAnalysis.securityVulnerabilities }}</span>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="overview-card">
          <template #header>
            <div class="card-header">
              <span>依赖类型分布</span>
            </div>
          </template>
          <div class="card-content">
            <div v-for="(type, index) in dependencyAnalysis.dependencyTypes" :key="index" class="type-item">
              <span class="type-name">{{ type.name }}</span>
              <el-progress
                :percentage="type.percentage"
                :color="getTypeColor(index)"
                :stroke-width="8"
              ></el-progress>
              <span class="type-percentage">{{ type.percentage }}%</span>
            </div>
          </div>
        </el-card>
      </div>

      <div class="analysis-details">
        <h4>依赖详情</h4>
        <div class="dependency-details">
          <el-table
            :data="dependencyAnalysis.dependencyList"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="name" label="依赖名称" width="200">
            </el-table-column>
            <el-table-column prop="version" label="当前版本" width="120">
            </el-table-column>
            <el-table-column prop="latestVersion" label="最新版本" width="120">
            </el-table-column>
            <el-table-column prop="size" label="大小" width="100">
            </el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'up-to-date' ? 'success' : scope.row.status === 'outdated' ? 'warning' : 'danger'">
                  {{ scope.row.status === 'up-to-date' ? '最新' : scope.row.status === 'outdated' ? '过时' : '有漏洞' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述">
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="analysis-details">
        <h4>安全分析</h4>
        <div class="security-analysis">
          <el-table
            :data="dependencyAnalysis.securityIssues"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="dependency" label="依赖名称" width="200">
            </el-table-column>
            <el-table-column prop="version" label="版本" width="120">
            </el-table-column>
            <el-table-column prop="severity" label="严重程度" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.severity === 'high' ? 'danger' : scope.row.severity === 'medium' ? 'warning' : 'info'">
                  {{ scope.row.severity === 'high' ? '高' : scope.row.severity === 'medium' ? '中' : '低' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述">
            </el-table-column>
            <el-table-column prop="fix" label="修复建议" width="150">
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 类型定义
interface DependencyForm {
  path: string
  file: File | null
}

interface DependencyType {
  name: string
  percentage: number
}

interface Dependency {
  name: string
  version: string
  latestVersion: string
  size: string
  status: 'up-to-date' | 'outdated' | 'vulnerable'
  description: string
}

interface SecurityIssue {
  dependency: string
  version: string
  severity: 'high' | 'medium' | 'low'
  description: string
  fix: string
}

interface DependencyAnalysis {
  totalDependencies: number
  directDependencies: number
  indirectDependencies: number
  outdatedDependencies: number
  securityVulnerabilities: number
  dependencyTypes: DependencyType[]
  dependencyList: Dependency[]
  securityIssues: SecurityIssue[]
}

// 状态管理
const loading = ref(false)
const dependencyForm = ref<DependencyForm>({
  path: '',
  file: null
})
const dependencyAnalysis = ref<DependencyAnalysis | null>(null)

// 处理文件上传
const handleFileUpload = (file: any) => {
  dependencyForm.value.file = file.raw
  ElMessage.success('文件已选择')
}

// 获取类型颜色
const getTypeColor = (index: number): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#722ed1']
  return colors[Math.abs(index) % colors.length] || '#909399'
}

// 分析依赖
const analyzeDependencies = () => {
  if (!dependencyForm.value.path && !dependencyForm.value.file) {
    ElMessage.error('请输入项目路径或上传依赖文件')
    return
  }

  loading.value = true

  // 模拟分析依赖
  setTimeout(() => {
    dependencyAnalysis.value = {
      totalDependencies: 56,
      directDependencies: 12,
      indirectDependencies: 44,
      outdatedDependencies: 3,
      securityVulnerabilities: 1,
      dependencyTypes: [
        { name: '生产依赖', percentage: 65 },
        { name: '开发依赖', percentage: 25 },
        { name: '测试依赖', percentage: 10 }
      ],
      dependencyList: [
        {
          name: 'vue',
          version: '3.3.4',
          latestVersion: '3.3.4',
          size: '35KB',
          status: 'up-to-date',
          description: 'JavaScript框架'
        },
        {
          name: 'element-plus',
          version: '2.3.12',
          latestVersion: '2.3.14',
          size: '1.2MB',
          status: 'outdated',
          description: 'UI组件库'
        },
        {
          name: 'axios',
          version: '1.4.0',
          latestVersion: '1.5.0',
          size: '15KB',
          status: 'outdated',
          description: 'HTTP客户端'
        },
        {
          name: 'lodash',
          version: '4.17.21',
          latestVersion: '4.17.21',
          size: '72KB',
          status: 'up-to-date',
          description: '实用工具库'
        },
        {
          name: 'jsonwebtoken',
          version: '8.5.1',
          latestVersion: '9.0.2',
          size: '25KB',
          status: 'vulnerable',
          description: 'JWT认证库'
        }
      ],
      securityIssues: [
        {
          dependency: 'jsonwebtoken',
          version: '8.5.1',
          severity: 'high',
          description: '存在安全漏洞，可能导致令牌伪造',
          fix: '升级到9.0.2或更高版本'
        }
      ]
    }
    loading.value = false
    ElMessage.success('依赖分析完成')
  }, 2000)
}

// 导出报告
const exportReport = () => {
  if (!dependencyAnalysis.value) return

  const report = {
    analysis: dependencyAnalysis.value,
    timestamp: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `dependency-analysis-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报告已导出')
}

// 重置表单
const resetForm = () => {
  dependencyForm.value = {
    path: '',
    file: null
  }
  dependencyAnalysis.value = null
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.dependency-analyzer {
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

.dependency-form {
  margin-bottom: 40px;
}

.dependency-input-form {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.action-section {
  display: flex;
  gap: 10px;
}

.analysis-result {
  margin-top: 40px;
}

.analysis-result h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.analysis-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.overview-card {
  min-width: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-weight: bold;
  color: #333;
}

.card-content {
  padding: 20px 0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.info-label {
  font-weight: bold;
  color: #606266;
}

.info-value {
  color: #333;
}

.type-item {
  margin-bottom: 15px;
  position: relative;
}

.type-name {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.type-percentage {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #606266;
}

.analysis-details {
  margin-bottom: 40px;
}

.analysis-details h4 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.dependency-details {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-height: 400px;
  overflow-y: auto;
}

.security-analysis {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }

  .analysis-overview {
    grid-template-columns: 1fr;
  }

  .overview-card {
    min-width: 100%;
  }
}
</style>