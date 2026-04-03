<template>
  <div class="cad-format-convert">
    <h2>CAD格式转换工具</h2>
    <div class="convert-container">
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :multiple="true"
          :on-change="handleFileChange"
          :file-list="fileList"
          accept=".dwg,.dxf,.dgn,.iges,.step,.stl,.obj"
        >
          <el-button type="primary">选择CAD文件</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持 DWG、DXF、DGN、IGES、STEP、STL、OBJ 格式文件
            </div>
          </template>
        </el-upload>
        <el-button
          type="danger"
          @click="clearFiles"
          :disabled="fileList.length === 0"
        >
          清空文件
        </el-button>
      </div>

      <div class="convert-settings">
        <el-form label-position="top">
          <el-form-item label="目标格式">
            <el-select v-model="targetFormat" placeholder="选择目标格式">
              <el-option label="DWG" value="dwg"></el-option>
              <el-option label="DXF" value="dxf"></el-option>
              <el-option label="DGN" value="dgn"></el-option>
              <el-option label="IGES" value="iges"></el-option>
              <el-option label="STEP" value="step"></el-option>
              <el-option label="STL" value="stl"></el-option>
              <el-option label="OBJ" value="obj"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="转换设置">
            <el-checkbox v-model="options.preserveLayers">保留图层</el-checkbox>
            <el-checkbox v-model="options.preserveAttributes">保留属性</el-checkbox>
            <el-checkbox v-model="options.simplifyGeometry">简化几何图形</el-checkbox>
          </el-form-item>

          <el-form-item v-if="targetFormat === 'stl' || targetFormat === 'obj'" label="网格设置">
            <el-form-item label="网格精度">
              <el-slider
                v-model="meshAccuracy"
                :min="1"
                :max="10"
                :step="1"
              ></el-slider>
              <div class="slider-value">精度: {{ meshAccuracy }}</div>
            </el-form-item>
          </el-form-item>

          <el-form-item label="输出设置">
            <el-checkbox v-model="options.overwrite">覆盖同名文件</el-checkbox>
            <el-checkbox v-model="options.batchMode">批量模式</el-checkbox>
          </el-form-item>
        </el-form>

        <el-button
          type="success"
          @click="startConvert"
          :disabled="fileList.length === 0 || !targetFormat"
          :loading="isConverting"
        >
          开始转换
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="convertResults.length > 0">
      <h3>转换结果</h3>
      <el-table :data="convertResults" style="width: 100%">
        <el-table-column prop="name" label="文件名" width="200"></el-table-column>
        <el-table-column prop="format" label="转换格式"></el-table-column>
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
const targetFormat = ref('dxf')
const meshAccuracy = ref(5)
const isConverting = ref(false)
const convertResults = ref<Array<{
  name: string
  format: string
  status: 'success' | 'error'
  message: string
  downloadUrl?: string
}>>([])

const options = ref({
  preserveLayers: true,
  preserveAttributes: true,
  simplifyGeometry: false,
  overwrite: false,
  batchMode: true
})

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const clearFiles = () => {
  fileList.value = []
  convertResults.value = []
}

const startConvert = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择CAD文件')
    return
  }

  if (!targetFormat.value) {
    ElMessage.error('请选择目标格式')
    return
  }

  isConverting.value = true
  convertResults.value = []

  // 模拟转换过程
  try {
    // 模拟转换延迟
    await new Promise(resolve => setTimeout(resolve, 2500))

    // 生成模拟结果
    fileList.value.forEach(file => {
      const baseName = file.name.replace(/\.[^/.]+$/, '')
      convertResults.value.push({
        name: `${baseName}.${targetFormat.value}`,
        format: targetFormat.value.toUpperCase(),
        status: 'success',
        message: '转换成功',
        downloadUrl: URL.createObjectURL(file.raw)
      })
    })

    isConverting.value = false
    ElMessage.success(`CAD格式转换完成，成功转换 ${convertResults.value.length} 个文件`)
  } catch (error) {
    isConverting.value = false
    ElMessage.error('转换失败')
    fileList.value.forEach(file => {
      convertResults.value.push({
        name: file.name,
        format: targetFormat.value.toUpperCase(),
        status: 'error',
        message: '转换失败'
      })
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
.cad-format-convert {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.convert-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.upload-section {
  flex: 1;
  min-width: 300px;
}

.convert-settings {
  flex: 1;
  min-width: 300px;
}

.slider-value {
  text-align: center;
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

.result-section {
  margin-top: 30px;
}

@media (max-width: 768px) {
  .convert-container {
    flex-direction: column;
  }
}
</style>