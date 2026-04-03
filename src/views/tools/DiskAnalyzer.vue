<template>
  <div class="disk-analyzer">
    <h1 class="title">磁盘空间分析工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>点击"分析磁盘"按钮开始分析磁盘空间使用情况</li>
        <li>查看磁盘的总体使用情况和剩余空间</li>
        <li>分析文件类型分布，了解哪些类型的文件占用了最多空间</li>
        <li>查看目录结构，了解空间占用较大的目录</li>
        <li>可以导出分析报告</li>
      </ul>
    </div>

    <div class="action-section">
      <el-button type="primary" @click="analyzeDisk" :loading="loading">
        {{ loading ? '分析中...' : '分析磁盘' }}
      </el-button>
      <el-button @click="exportReport" :disabled="!diskData.total">
        导出报告
      </el-button>
    </div>

    <div v-if="diskData.total" class="disk-section">
      <div class="disk-overview">
        <h3>磁盘概览</h3>
        <div class="overview-cards">
          <el-card shadow="hover" class="overview-card">
            <template #header>
              <div class="card-header">
                <span>总空间</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ formatSize(diskData.total) }}</div>
            </div>
          </el-card>
          <el-card shadow="hover" class="overview-card">
            <template #header>
              <div class="card-header">
                <span>已使用</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ formatSize(diskData.used) }}</div>
              <div class="percentage">{{ diskData.usedPercentage }}%</div>
            </div>
          </el-card>
          <el-card shadow="hover" class="overview-card">
            <template #header>
              <div class="card-header">
                <span>剩余空间</span>
              </div>
            </template>
            <div class="card-content">
              <div class="value">{{ formatSize(diskData.free) }}</div>
              <div class="percentage">{{ 100 - diskData.usedPercentage }}%</div>
            </div>
          </el-card>
        </div>

        <div class="disk-progress">
          <el-progress
            :percentage="diskData.usedPercentage"
            :color="getProgressColor(diskData.usedPercentage)"
            :stroke-width="20"
          ></el-progress>
        </div>
      </div>

      <div class="disk-details">
        <h3>文件类型分布</h3>
        <div class="chart-container">
          <el-table
            :data="fileTypes"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column prop="type" label="文件类型" width="120">
            </el-table-column>
            <el-table-column prop="size" label="占用空间" width="150">
              <template #default="scope">
                {{ formatSize(scope.row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="percentage" label="占比" width="120">
              <template #default="scope">
                <el-progress
                  :percentage="scope.row.percentage"
                  :color="getProgressColor(scope.row.percentage)"
                  :stroke-width="8"
                ></el-progress>
                <span class="percentage-text">{{ scope.row.percentage }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="count" label="文件数量" width="120">
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="disk-details">
        <h3>目录结构分析</h3>
        <div class="directory-tree">
          <el-tree
            :data="directoryData"
            node-key="path"
            :expand-on-click-node="false"
            :props="treeProps"
          >
            <template #default="{ node, data }">
              <div class="tree-node">
                <span>{{ data.name }}</span>
                <span class="node-size">{{ formatSize(data.size) }}</span>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
    </div>

    <div v-if="!diskData.total && !loading" class="empty-state">
      <el-empty description="点击上方按钮分析磁盘空间"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

// 磁盘数据类型定义
interface DiskData {
  total: number
  used: number
  free: number
  usedPercentage: number
}

interface FileType {
  type: string
  size: number
  percentage: number
  count: number
}

interface Directory {
  path: string
  name: string
  size: number
  children?: Directory[]
}

// 状态管理
const loading = ref(false)
const diskData = ref<DiskData>({
  total: 0,
  used: 0,
  free: 0,
  usedPercentage: 0
})

// 计算属性
const fileTypes = computed(() => {
  if (!diskData.value.total) return []
  return generateFileTypes()
})

const directoryData = computed(() => {
  if (!diskData.value.total) return []
  return generateDirectoryData()
})

const treeProps = {
  children: 'children',
  label: 'name'
}

// 格式化文件大小
const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 获取进度条颜色
const getProgressColor = (percentage: number): string => {
  if (percentage > 80) return '#f56c6c'
  if (percentage > 50) return '#e6a23c'
  return '#67c23a'
}

// 分析磁盘
const analyzeDisk = () => {
  loading.value = true

  // 模拟分析磁盘空间
  setTimeout(() => {
    diskData.value = {
      total: 512 * 1024 * 1024 * 1024, // 512GB
      used: 320 * 1024 * 1024 * 1024, // 320GB
      free: 192 * 1024 * 1024 * 1024, // 192GB
      usedPercentage: 62.5
    }
    loading.value = false
    ElMessage.success('磁盘分析完成')
  }, 1500)
}

// 生成文件类型数据
const generateFileTypes = (): FileType[] => {
  return [
    { type: '视频文件', size: 120 * 1024 * 1024 * 1024, percentage: 37.5, count: 150 },
    { type: '图片文件', size: 80 * 1024 * 1024 * 1024, percentage: 25, count: 3500 },
    { type: '文档文件', size: 40 * 1024 * 1024 * 1024, percentage: 12.5, count: 2000 },
    { type: '音频文件', size: 30 * 1024 * 1024 * 1024, percentage: 9.375, count: 800 },
    { type: '其他文件', size: 50 * 1024 * 1024 * 1024, percentage: 15.625, count: 1200 }
  ]
}

// 生成目录数据
const generateDirectoryData = (): Directory[] => {
  return [
    {
      path: 'C:\\',
      name: 'C盘',
      size: 320 * 1024 * 1024 * 1024,
      children: [
        {
          path: 'C:\\Users',
          name: 'Users',
          size: 150 * 1024 * 1024 * 1024,
          children: [
            {
              path: 'C:\\Users\\Admin',
              name: 'Admin',
              size: 120 * 1024 * 1024 * 1024,
              children: [
                {
                  path: 'C:\\Users\\Admin\\Documents',
                  name: 'Documents',
                  size: 30 * 1024 * 1024 * 1024
                },
                {
                  path: 'C:\\Users\\Admin\\Downloads',
                  name: 'Downloads',
                  size: 50 * 1024 * 1024 * 1024
                },
                {
                  path: 'C:\\Users\\Admin\\Pictures',
                  name: 'Pictures',
                  size: 40 * 1024 * 1024 * 1024
                }
              ]
            }
          ]
        },
        {
          path: 'C:\\Program Files',
          name: 'Program Files',
          size: 80 * 1024 * 1024 * 1024
        },
        {
          path: 'C:\\Windows',
          name: 'Windows',
          size: 90 * 1024 * 1024 * 1024
        }
      ]
    }
  ]
}

// 导出报告
const exportReport = () => {
  const report = {
    diskData: diskData.value,
    fileTypes: fileTypes.value,
    directoryData: directoryData.value,
    timestamp: new Date().toISOString()
  }

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `disk-analysis-report-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('报告已导出')
}
</script>

<style scoped>
.disk-analyzer {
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

.action-section {
  margin-bottom: 30px;
  display: flex;
  gap: 10px;
}

.disk-section {
  margin-bottom: 30px;
}

.disk-overview {
  margin-bottom: 40px;
}

.disk-overview h3 {
  color: #333;
  margin-bottom: 20px;
}

.overview-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.overview-card {
  flex: 1;
  min-width: 200px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-content {
  padding: 20px 0;
  text-align: center;
}

.card-content .value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.card-content .percentage {
  font-size: 14px;
  color: #606266;
}

.disk-progress {
  margin-top: 20px;
}

.disk-details {
  margin-bottom: 40px;
}

.disk-details h3 {
  color: #333;
  margin-bottom: 20px;
}

.chart-container {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.percentage-text {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #606266;
}

.directory-tree {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-height: 400px;
  overflow-y: auto;
}

.tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.node-size {
  font-size: 12px;
  color: #909399;
  margin-left: 20px;
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }

  .overview-cards {
    flex-direction: column;
  }

  .overview-card {
    width: 100%;
  }
}
</style>