<template>
  <div class="image-batch-convert">
    <h2>图片格式批量转换</h2>
    <div class="convert-container">
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :multiple="true"
          :on-change="handleFileChange"
          :file-list="fileList"
          :limit="10"
          :accept="imageTypes"
        >
          <el-button type="primary">选择图片</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持 JPG、PNG、WEBP、GIF 格式，最多上传 10 张图片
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
            <el-select v-model="targetFormat" class="w-full">
              <el-option label="JPG" value="jpg"></el-option>
              <el-option label="PNG" value="png"></el-option>
              <el-option label="WEBP" value="webp"></el-option>
              <el-option label="GIF" value="gif"></el-option>
            </el-select>
          </el-form-item>
          
          <el-form-item label="图片质量 (仅 JPG/WEBP)">
            <el-slider 
              v-model="quality" 
              :min="1" 
              :max="100" 
              :disabled="!['jpg', 'webp'].includes(targetFormat)"
            ></el-slider>
            <span class="quality-value">{{ quality }}%</span>
          </el-form-item>

          <el-form-item label="处理选项">
            <el-checkbox v-model="options.keepOriginal">保留原始文件</el-checkbox>
            <el-checkbox v-model="options.overwrite">覆盖同名文件</el-checkbox>
          </el-form-item>
        </el-form>

        <el-button 
          type="success" 
          @click="startConvert"
          :disabled="fileList.length === 0"
          :loading="isConverting"
        >
          开始转换
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="conversionResults.length > 0">
      <h3>转换结果</h3>
      <el-table :data="conversionResults" style="width: 100%">
        <el-table-column prop="name" label="原始文件名" width="200"></el-table-column>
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
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const fileList = ref<Array<any>>([])
const targetFormat = ref('jpg')
const quality = ref(80)
const isConverting = ref(false)
const conversionResults = ref<Array<{
  name: string
  status: 'success' | 'error'
  message: string
  downloadUrl?: string
}>>([])

const options = ref({
  keepOriginal: true,
  overwrite: false
})

const imageTypes = '.jpg,.jpeg,.png,.webp,.gif'

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const clearFiles = () => {
  fileList.value = []
  conversionResults.value = []
}

const startConvert = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择图片文件')
    return
  }

  isConverting.value = true
  conversionResults.value = []

  // 模拟转换过程
  for (const file of fileList.value) {
    try {
      // 模拟转换延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 生成模拟下载链接
      const downloadUrl = URL.createObjectURL(file.raw)
      
      conversionResults.value.push({
        name: file.name,
        status: 'success',
        message: `已转换为 ${targetFormat.value} 格式`,
        downloadUrl
      })
    } catch (error) {
      conversionResults.value.push({
        name: file.name,
        status: 'error',
        message: '转换失败'
      })
    }
  }

  isConverting.value = false
  ElMessage.success(`批量转换完成，成功 ${conversionResults.value.filter(r => r.status === 'success').length} 个，失败 ${conversionResults.value.filter(r => r.status === 'error').length} 个`)
}

const downloadFile = (result: any) => {
  if (result.downloadUrl) {
    const link = document.createElement('a')
    link.href = result.downloadUrl
    const fileName = result.name.replace(/\.[^/.]+$/, `.${targetFormat.value}`)
    link.download = fileName
    link.click()
  }
}
</script>

<style scoped>
.image-batch-convert {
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

.quality-value {
  display: block;
  text-align: center;
  margin-top: 10px;
  font-size: 14px;
  color: #606266;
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