<template>
  <div class="pdf-watermark">
    <h2>PDF添加水印工具</h2>
    <div class="watermark-container">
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

      <div class="watermark-settings">
        <el-form label-position="top">
          <el-form-item label="水印类型">
            <el-radio-group v-model="watermarkType">
              <el-radio label="text">文本水印</el-radio>
              <el-radio label="image">图片水印</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item v-if="watermarkType === 'text'" label="水印文本">
            <el-input
              v-model="textWatermark.text"
              placeholder="请输入水印文本"
              maxlength="50"
            ></el-input>
          </el-form-item>

          <el-form-item v-if="watermarkType === 'text'" label="字体大小">
            <el-slider
              v-model="textWatermark.fontSize"
              :min="8"
              :max="72"
              :step="1"
            ></el-slider>
            <div class="slider-value">{{ textWatermark.fontSize }}px</div>
          </el-form-item>

          <el-form-item v-if="watermarkType === 'text'" label="字体颜色">
            <el-color-picker v-model="textWatermark.color"></el-color-picker>
          </el-form-item>

          <el-form-item v-if="watermarkType === 'image'" label="水印图片">
            <el-upload
              class="upload-demo"
              action="#"
              :auto-upload="false"
              :multiple="false"
              :on-change="handleImageChange"
              :file-list="imageList"
              accept=".png,.jpg,.jpeg"
            >
              <el-button type="primary">选择图片</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  支持 PNG、JPG 格式图片
                </div>
              </template>
            </el-upload>
          </el-form-item>

          <el-form-item label="水印位置">
            <el-radio-group v-model="watermarkPosition">
              <el-radio label="top-left">左上角</el-radio>
              <el-radio label="top-center">顶部中央</el-radio>
              <el-radio label="top-right">右上角</el-radio>
              <el-radio label="center">中央</el-radio>
              <el-radio label="bottom-left">左下角</el-radio>
              <el-radio label="bottom-center">底部中央</el-radio>
              <el-radio label="bottom-right">右下角</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="水印透明度">
            <el-slider
              v-model="watermarkOpacity"
              :min="0"
              :max="1"
              :step="0.1"
            ></el-slider>
            <div class="slider-value">{{ watermarkOpacity }}</div>
          </el-form-item>

          <el-form-item label="旋转角度">
            <el-slider
              v-model="watermarkRotation"
              :min="0"
              :max="360"
              :step="1"
            ></el-slider>
            <div class="slider-value">{{ watermarkRotation }}°</div>
          </el-form-item>

          <el-form-item label="水印密度">
            <el-radio-group v-model="watermarkDensity">
              <el-radio label="single">单个</el-radio>
              <el-radio label="multiple">多个</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="应用范围">
            <el-checkbox v-model="options.allPages">所有页面</el-checkbox>
            <el-checkbox v-model="options.specificPages">指定页面</el-checkbox>
          </el-form-item>

          <el-form-item v-if="options.specificPages" label="指定页面（逗号分隔）">
            <el-input
              v-model="specificPages"
              placeholder="例如：1,3,5-8"
            ></el-input>
          </el-form-item>
        </el-form>

        <el-button
          type="success"
          @click="startAddWatermark"
          :disabled="fileList.length === 0 || (watermarkType === 'image' && imageList.length === 0)"
          :loading="isProcessing"
        >
          添加水印
        </el-button>
      </div>
    </div>

    <div class="result-section" v-if="watermarkResults.length > 0">
      <h3>添加结果</h3>
      <el-table :data="watermarkResults" style="width: 100%">
        <el-table-column prop="name" label="文件名" width="200"></el-table-column>
        <el-table-column prop="pages" label="处理页面"></el-table-column>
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
const imageList = ref<Array<any>>([])
const watermarkType = ref('text')
const watermarkPosition = ref('center')
const watermarkOpacity = ref(0.3)
const watermarkRotation = ref(45)
const watermarkDensity = ref('multiple')
const isProcessing = ref(false)
const watermarkResults = ref<Array<{
  name: string
  pages: string
  status: 'success' | 'error'
  message: string
  downloadUrl?: string
}>>([])

const textWatermark = ref({
  text: '水印',
  fontSize: 24,
  color: '#000000'
})

const specificPages = ref('')

const options = ref({
  allPages: true,
  specificPages: false
})

const handleFileChange = (file: any, fileList: any[]) => {
  // 直接使用fileList数组
}

const handleImageChange = (file: any, fileList: any[]) => {
  imageList.value = fileList
}

const clearFile = () => {
  fileList.value = []
  imageList.value = []
  watermarkResults.value = []
}

const startAddWatermark = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择PDF文件')
    return
  }

  if (watermarkType.value === 'text' && !textWatermark.value.text) {
    ElMessage.error('请输入水印文本')
    return
  }

  if (watermarkType.value === 'image' && imageList.value.length === 0) {
    ElMessage.error('请选择水印图片')
    return
  }

  isProcessing.value = true
  watermarkResults.value = []

  // 模拟添加水印过程
  try {
    // 模拟处理延迟
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 生成模拟结果
    const originalFile = fileList.value[0]
    const baseName = originalFile.name.replace(/\.pdf$/, '')
    const pagesText = options.value.allPages ? '所有页面' : specificPages.value || '所有页面'

    watermarkResults.value.push({
      name: `${baseName}_watermarked.pdf`,
      pages: pagesText,
      status: 'success',
      message: '水印添加成功',
      downloadUrl: URL.createObjectURL(originalFile.raw)
    })

    isProcessing.value = false
    ElMessage.success('PDF水印添加完成')
  } catch (error) {
    isProcessing.value = false
    ElMessage.error('水印添加失败')
    watermarkResults.value.push({
      name: fileList.value[0].name,
      pages: '',
      status: 'error',
      message: '水印添加失败'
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
.pdf-watermark {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.watermark-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.upload-section {
  flex: 1;
  min-width: 300px;
}

.watermark-settings {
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
  .watermark-container {
    flex-direction: column;
  }
}
</style>