<template>
  <div class="pdf-compress">
    <h2>PDF压缩工具</h2>
    <div class="compress-container">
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

      <div class="compress-settings">
        <el-form label-position="top">
          <el-form-item label="压缩级别">
            <el-radio-group v-model="compressionLevel">
              <el-radio label="low">低压缩（质量优先）</el-radio>
              <el-radio label="medium">中压缩（平衡）</el-radio>
              <el-radio label="high">高压缩（大小优先）</el-radio>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="图像质量">
            <el-slider 
              v-model="imageQuality" 
              :min="1" 
              :max="100" 
              :disabled="compressionLevel === 'low'"
            ></el-slider>
            <span class="quality-value">{{ imageQuality }}%</span>
          </el-form-item>

          <el-form-item label="字体处理">
            <el-checkbox v-model="options.embedFonts">嵌入字体</el-checkbox>
            <el-checkbox v-model="options.subsetFonts">子集化字体</el-checkbox>
          </el-form-item>

          <el-form-item label="其他选项">
            <el-checkbox v-model="options.removeMetadata">移除元数据</el-checkbox>
            <el-checkbox v-model="options.optimizeImages">优化图像</el-checkbox>
          </el-form-item>
        </el-form>

        <el-button 
          type="success" 
          @click="startCompress"
          :disabled="fileList.length === 0"
          :loading="isCompressing"
        >
          开始压缩
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="compressResult">
      <h3>压缩结果</h3>
      <el-card>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="result-item">
              <span class="result-label">原始文件名：</span>
              <span class="result-value">{{ compressResult.originalName }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">原始大小：</span>
              <span class="result-value">{{ compressResult.originalSize }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">压缩后大小：</span>
              <span class="result-value">{{ compressResult.compressedSize }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">压缩率：</span>
              <span class="result-value">{{ compressResult.compressionRatio }}</span>
            </div>
            <div class="result-item">
              <span class="result-label">压缩级别：</span>
              <span class="result-value">{{ getCompressionLevelText() }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="result-stats">
              <h4>压缩统计</h4>
              <el-progress 
                :percentage="compressResult.compressionPercentage" 
                :format="formatProgress"
              ></el-progress>
              <div class="size-comparison">
                <div class="size-bar original">
                  <div class="size-label">原始</div>
                  <div class="size-fill" :style="{ width: '100%' }"></div>
                </div>
                <div class="size-bar compressed">
                  <div class="size-label">压缩后</div>
                  <div class="size-fill" :style="{ width: compressResult.compressedPercentage + '%' }"></div>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
        <div class="result-actions">
          <el-button 
            type="primary" 
            @click="downloadCompressedFile"
            :disabled="!compressResult.downloadUrl"
          >
            下载压缩文件
          </el-button>
          <el-button @click="compressAnother">压缩另一个文件</el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

const fileList = ref<Array<any>>([])
const compressionLevel = ref('medium')
const imageQuality = ref(70)
const isCompressing = ref(false)
const compressResult = ref<any>(null)

const options = ref({
  embedFonts: true,
  subsetFonts: true,
  removeMetadata: true,
  optimizeImages: true
})

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const clearFile = () => {
  fileList.value = []
  compressResult.value = null
}

const startCompress = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择PDF文件')
    return
  }

  isCompressing.value = true

  // 模拟压缩过程
  try {
    // 模拟压缩延迟
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const originalFile = fileList.value[0]
    const originalSize = originalFile.raw.size
    
    // 模拟压缩率
    let compressionRatio = 0.5
    if (compressionLevel.value === 'low') {
      compressionRatio = 0.8
    } else if (compressionLevel.value === 'high') {
      compressionRatio = 0.3
    }
    
    const compressedSize = Math.round(originalSize * compressionRatio)
    const compressionPercentage = Math.round((1 - compressionRatio) * 100)
    
    compressResult.value = {
      originalName: originalFile.name,
      originalSize: formatFileSize(originalSize),
      compressedSize: formatFileSize(compressedSize),
      compressionRatio: `${(compressionRatio * 100).toFixed(1)}%`,
      compressionPercentage,
      compressedPercentage: Math.round(compressionRatio * 100),
      downloadUrl: URL.createObjectURL(originalFile.raw)
    }

    isCompressing.value = false
    ElMessage.success('PDF压缩完成')
  } catch (error) {
    isCompressing.value = false
    ElMessage.error('压缩失败')
  }
}

const downloadCompressedFile = () => {
  if (compressResult.value?.downloadUrl) {
    const link = document.createElement('a')
    link.href = compressResult.value.downloadUrl
    const originalName = compressResult.value.originalName.replace(/\.pdf$/, '')
    link.download = `${originalName}_compressed.pdf`
    link.click()
  }
}

const compressAnother = () => {
  fileList.value = []
  compressResult.value = null
}

const getCompressionLevelText = () => {
  const levelMap: Record<string, string> = {
    low: '低压缩（质量优先）',
    medium: '中压缩（平衡）',
    high: '高压缩（大小优先）'
  }
  return levelMap[compressionLevel.value] || '中压缩（平衡）'
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / 1048576).toFixed(2) + ' MB'
}

const formatProgress = (percentage: number) => {
  return `${percentage}% 压缩`
}
</script>

<style scoped>
.pdf-compress {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.compress-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.upload-section {
  flex: 1;
  min-width: 300px;
}

.compress-settings {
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

.result-item {
  margin-bottom: 10px;
}

.result-label {
  font-weight: bold;
  margin-right: 10px;
}

.result-stats {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.size-comparison {
  margin-top: 20px;
}

.size-bar {
  margin-bottom: 10px;
}

.size-label {
  font-size: 12px;
  margin-bottom: 5px;
  color: #606266;
}

.size-fill {
  height: 10px;
  border-radius: 5px;
  transition: width 0.3s ease;
}

.size-fill.original {
  background-color: #e4e7ed;
}

.size-fill.compressed {
  background-color: #67c23a;
}

.result-actions {
  margin-top: 20px;
  text-align: right;
}

@media (max-width: 768px) {
  .compress-container {
    flex-direction: column;
  }
}
</style>