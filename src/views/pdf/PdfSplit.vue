<template>
  <div class="pdf-split">
    <h2>PDF分割工具</h2>
    <div class="split-container">
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :multiple="false"
          :on-change="handleFileChange"
          :file-list="fileList"
          accept=".pdf"
        >
          <el-button type="primary">选择PDF文件</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持 PDF 格式文件
            </div>
          </template>
        </el-upload>
        <el-button
          type="danger"
          @click="clearFile"
          :disabled="fileList.length === 0"
        >
          清空文件
        </el-button>
      </div>

      <div class="split-settings">
        <el-form label-position="top">
          <el-form-item label="分割方式">
            <el-radio-group v-model="splitMode">
              <el-radio label="range">指定页码范围</el-radio>
              <el-radio label="every">每X页分割</el-radio>
              <el-radio label="specific">指定分割点</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item v-if="splitMode === 'range'" label="页码范围">
            <div class="range-inputs">
              <el-input
                v-model="rangeStart"
                type="number"
                placeholder="开始页码"
                min="1"
              ></el-input>
              <span class="range-separator">-</span>
              <el-input
                v-model="rangeEnd"
                type="number"
                placeholder="结束页码"
                min="1"
              ></el-input>
            </div>
          </el-form-item>

          <el-form-item v-if="splitMode === 'every'" label="每X页分割">
            <el-input
              v-model="everyPages"
              type="number"
              placeholder="每页数量"
              min="1"
            ></el-input>
          </el-form-item>

          <el-form-item v-if="splitMode === 'specific'" label="分割点（逗号分隔）">
            <el-input
              v-model="splitPoints"
              placeholder="例如：3,5,8"
            ></el-input>
            <div class="split-tip">
              输入页码，将在这些页码后分割
            </div>
          </el-form-item>

          <el-form-item label="输出设置">
            <el-checkbox v-model="options.keepOriginal">保留原始文件</el-checkbox>
            <el-checkbox v-model="options.mergeResult">合并分割结果</el-checkbox>
          </el-form-item>
        </el-form>

        <el-button
          type="success"
          @click="startSplit"
          :disabled="fileList.length === 0"
          :loading="isSplitting"
        >
          开始分割
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="splitResults.length > 0">
      <h3>分割结果</h3>
      <el-table :data="splitResults" style="width: 100%">
        <el-table-column prop="name" label="文件名" width="200"></el-table-column>
        <el-table-column prop="pages" label="页码范围"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="消息"></el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'success' && scope.row.downloadUrl"
              type="primary"
              size="small"
              @click="downloadFile(scope.row)"
            >
              下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const fileList = ref<Array<any>>([])
const splitMode = ref('range')
const rangeStart = ref(1)
const rangeEnd = ref(5)
const everyPages = ref(2)
const splitPoints = ref('3,5,8')
const isSplitting = ref(false)
const splitResults = ref<Array<{
  name: string
  pages: string
  status: 'success' | 'error'
  message: string
  downloadUrl?: string
}>>([])

const options = ref({
  keepOriginal: true,
  mergeResult: false
})

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const clearFile = () => {
  fileList.value = []
  splitResults.value = []
}

const startSplit = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择PDF文件')
    return
  }

  // 验证输入
  if (splitMode.value === 'range') {
    if (!rangeStart.value || !rangeEnd.value || rangeStart.value > rangeEnd.value) {
      ElMessage.error('请输入有效的页码范围')
      return
    }
  } else if (splitMode.value === 'every') {
    if (!everyPages.value || everyPages.value < 1) {
      ElMessage.error('请输入有效的每页数量')
      return
    }
  } else if (splitMode.value === 'specific') {
    if (!splitPoints.value) {
      ElMessage.error('请输入分割点')
      return
    }
  }

  isSplitting.value = true
  splitResults.value = []

  // 模拟分割过程
  try {
    // 模拟分割延迟
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 生成模拟结果
    const originalFile = fileList.value[0]
    const baseName = originalFile.name.replace(/\.pdf$/, '')

    if (splitMode.value === 'range') {
      // 范围分割
      splitResults.value.push({
        name: `${baseName}_${rangeStart.value}-${rangeEnd.value}.pdf`,
        pages: `${rangeStart.value}-${rangeEnd.value}`,
        status: 'success',
        message: '分割成功',
        downloadUrl: URL.createObjectURL(originalFile.raw)
      })
    } else if (splitMode.value === 'every') {
      // 每X页分割
      for (let i = 1; i <= 10; i += everyPages.value) {
        const end = Math.min(i + everyPages.value - 1, 10)
        splitResults.value.push({
          name: `${baseName}_${i}-${end}.pdf`,
          pages: `${i}-${end}`,
          status: 'success',
          message: '分割成功',
          downloadUrl: URL.createObjectURL(originalFile.raw)
        })
      }
    } else if (splitMode.value === 'specific') {
      // 指定分割点分割
      const points = splitPoints.value.split(',').map(p => parseInt(p.trim())).sort((a, b) => a - b)
      let start = 1
      points.forEach((point, index) => {
        splitResults.value.push({
          name: `${baseName}_${start}-${point}.pdf`,
          pages: `${start}-${point}`,
          status: 'success',
          message: '分割成功',
          downloadUrl: URL.createObjectURL(originalFile.raw)
        })
        start = point + 1
      })
      // 添加最后一部分
      splitResults.value.push({
        name: `${baseName}_${start}-end.pdf`,
        pages: `${start}-end`,
        status: 'success',
        message: '分割成功',
        downloadUrl: URL.createObjectURL(originalFile.raw)
      })
    }

    isSplitting.value = false
    ElMessage.success(`PDF分割完成，生成了 ${splitResults.value.length} 个文件`)
  } catch (error) {
    isSplitting.value = false
    ElMessage.error('分割失败')
    splitResults.value.push({
      name: fileList.value[0].name,
      pages: '',
      status: 'error',
      message: '分割失败'
    })
  }
}

const downloadFile = (result: any) => {
  if (result.downloadUrl) {
    const link = document.createElement('a')
    link.href = result.downloadUrl
    link.download = result.name
    link.click()
  }
}
</script>

<style scoped>
.pdf-split {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.split-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.upload-section {
  flex: 1;
  min-width: 300px;
}

.split-settings {
  flex: 1;
  min-width: 300px;
}

.range-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.range-separator {
  font-size: 16px;
  font-weight: bold;
  color: #606266;
}

.split-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.result-section {
  margin-top: 30px;
}

@media (max-width: 768px) {
  .split-container {
    flex-direction: column;
  }
}
</style>