<template>
  <div class="repo-analyzer">
    <h1 class="title">代码仓库分析工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>输入代码仓库的URL或上传仓库文件</li>
        <li>点击"分析仓库"按钮开始分析</li>
        <li>查看仓库的基本信息、语言分布、目录结构等</li>
        <li>分析代码质量和复杂度</li>
        <li>可以导出分析报告</li>
      </ul>
    </div>

    <div class="repo-form">
      <el-form :model="repoForm" label-width="100px" class="repo-input-form">
        <el-form-item label="仓库URL">
          <el-input v-model="repoForm.url" placeholder="请输入代码仓库URL" />
        </el-form-item>
        <el-form-item label="或上传文件">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :on-change="handleFileUpload"
            :show-file-list="false"
          >
            <el-button type="primary">选择仓库文件</el-button>
          </el-upload>
        </el-form-item>
      </el-form>

      <div class="action-section">
        <el-button type="primary" @click="analyzeRepo" :loading="loading">
          {{ loading ? '分析中...' : '分析仓库' }}
        </el-button>
        <el-button @click="exportReport" :disabled="!repoAnalysis">
          导出报告
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>

    <div v-if="repoAnalysis" class="analysis-result">
      <h3>分析结果</h3>

      <div class="analysis-overview">
        <el-card shadow="hover" class="overview-card">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
            </div>
          </template>
          <div class="card-content">
            <div class="info-item">
              <span class="info-label">仓库名称：</span>
              <span class="info-value">{{ repoAnalysis.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">文件数量：</span>
              <span class="info-value">{{ repoAnalysis.fileCount }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">代码行数：</span>
              <span class="info-value">{{ repoAnalysis.lineCount }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">空行数量：</span>
              <span class="info-value">{{ repoAnalysis.emptyLines }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">注释行数：</span>
              <span class="info-value">{{ repoAnalysis.commentLines }}</span>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="overview-card">
          <template #header>
            <div class="card-header">
              <span>语言分布</span>
            </div>
          </template>
          <div class="card-content">
            <div v-for="(lang, index) in repoAnalysis.languages" :key="index" class="language-item">
              <span class="language-name">{{ lang.name }}</span>
              <el-progress
                :percentage="lang.percentage"
                :color="getLanguageColor(index)"
                :stroke-width="8"
              ></el-progress>
              <span class="language-percentage">{{ lang.percentage }}%</span>
            </div>
          </div>
        </el-card>
      </div>

      <div class="analysis-details">
        <h4>目录结构</h4>
        <div class="directory-structure">
          <el-tree
            :data="repoAnalysis.directoryStructure"
            node-key="path"
            :props="treeProps"
          ></el-tree>
        </div>
      </div>

      <div class="analysis-details">
        <h4>代码质量分析</h4>
        <div class="quality-analysis">
          <el-table
            :data="repoAnalysis.qualityMetrics"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="metric" label="指标" width="150">
            </el-table-column>
            <el-table-column prop="value" label="值" width="100">
            </el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'good' ? 'success' : scope.row.status === 'warning' ? 'warning' : 'danger'">
                  {{ scope.row.status === 'good' ? '良好' : scope.row.status === 'warning' ? '警告' : '较差' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述">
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
interface RepoForm {
  url: string
  file: File | null
}

interface Language {
  name: string
  percentage: number
}

interface Directory {
  path: string
  name: string
  children?: Directory[]
}

interface QualityMetric {
  metric: string
  value: string
  status: 'good' | 'warning' | 'bad'
  description: string
}

interface RepoAnalysis {
  name: string
  fileCount: number
  lineCount: number
  emptyLines: number
  commentLines: number
  languages: Language[]
  directoryStructure: Directory[]
  qualityMetrics: QualityMetric[]
}

// 状态管理
const loading = ref(false)
const repoForm = ref<RepoForm>({
  url: '',
  file: null
})
const repoAnalysis = ref<RepoAnalysis | null>(null)

const treeProps = {
  children: 'children',
  label: 'name'
}

// 处理文件上传
const handleFileUpload = (file: any) => {
  repoForm.value.file = file.raw
  ElMessage.success('文件已选择')
}

// 获取语言颜色
const getLanguageColor = (index: number): string => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#722ed1', '#13c2c2']
  return colors[Math.abs(index) % colors.length] || '#909399'
}

// 分析仓库
const analyzeRepo = () => {
  if (!repoForm.value.url && !repoForm.value.file) {
    ElMessage.error('请输入仓库URL或上传仓库文件')
    return
  }

  loading.value = true

  // 模拟分析仓库
  setTimeout(() => {
    repoAnalysis.value = {
      name: 'example-repo',
      fileCount: 120,
      lineCount: 5000,
      emptyLines: 1200,
      commentLines: 800,
      languages: [
        { name: 'TypeScript', percentage: 45 },
        { name: 'JavaScript', percentage: 30 },
        { name: 'HTML', percentage: 15 },
        { name: 'CSS', percentage: 10 }
      ],
      directoryStructure: [
        {
          path: '/',
          name: '根目录',
          children: [
            {
              path: '/src',
              name: 'src',
              children: [
                {
                  path: '/src/components',
                  name: 'components'
                },
                {
                  path: '/src/views',
                  name: 'views'
                },
                {
                  path: '/src/utils',
                  name: 'utils'
                }
              ]
            },
            {
              path: '/public',
              name: 'public'
            },
            {
              path: '/tests',
              name: 'tests'
            }
          ]
        }
      ],
      qualityMetrics: [
        {
          metric: '代码复杂度',
          value: '中等',
          status: 'warning',
          description: '部分函数复杂度较高，建议重构'
        },
        {
          metric: '代码覆盖率',
          value: '85%',
          status: 'good',
          description: '代码覆盖率良好'
        },
        {
          metric: '代码重复率',
          value: '10%',
          status: 'good',
          description: '代码重复率较低'
        },
        {
          metric: '注释率',
          value: '16%',
          status: 'warning',
          description: '注释率偏低，建议增加注释'
        }
      ]
    }
    loading.value = false
    ElMessage.success('仓库分析完成')
  }, 2000)
}

// 导出报告
const exportReport = () => {
  if (!repoAnalysis.value) return

  const report = {
    analysis: repoAnalysis.value,
    timestamp: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `repo-analysis-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报告已导出')
}

// 重置表单
const resetForm = () => {
  repoForm.value = {
    url: '',
    file: null
  }
  repoAnalysis.value = null
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.repo-analyzer {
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

.repo-form {
  margin-bottom: 40px;
}

.repo-input-form {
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

.language-item {
  margin-bottom: 15px;
  position: relative;
}

.language-name {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.language-percentage {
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

.directory-structure {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-height: 400px;
  overflow-y: auto;
}

.quality-analysis {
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