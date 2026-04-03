<template>
  <div class="audio-format-convert">
    <h2>音频格式转换工具</h2>
    <div class="convert-container">
      <div class="upload-section">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :multiple="true"
          :on-change="handleFileChange"
          :file-list="fileList"
          accept=".mp3,.wav,.aac,.flac,.ogg,.wma,.m4a"
        >
          <el-button type="primary">选择音频文件</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持 MP3、WAV、AAC、FLAC、OGG、WMA、M4A 格式文件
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
              <el-option label="MP3" value="mp3"></el-option>
              <el-option label="WAV" value="wav"></el-option>
              <el-option label="AAC" value="aac"></el-option>
              <el-option label="FLAC" value="flac"></el-option>
              <el-option label="OGG" value="ogg"></el-option>
              <el-option label="WMA" value="wma"></el-option>
              <el-option label="M4A" value="m4a"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="音频质量">
            <el-radio-group v-model="audioQuality">
              <el-radio label="low">低质量</el-radio>
              <el-radio label="medium">中等质量</el-radio>
              <el-radio label="high">高质量</el-radio>
              <el-radio label="lossless">无损</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="比特率">
            <el-select v-model="bitrate" placeholder="选择比特率">
              <el-option label="自动" value="auto"></el-option>
              <el-option label="128 kbps" value="128"></el-option>
              <el-option label="192 kbps" value="192"></el-option>
              <el-option label="256 kbps" value="256"></el-option>
              <el-option label="320 kbps" value="320"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="采样率">
            <el-select v-model="sampleRate" placeholder="选择采样率">
              <el-option label="自动" value="auto"></el-option>
              <el-option label="44.1 kHz" value="44100"></el-option>
              <el-option label="48 kHz" value="48000"></el-option>
              <el-option label="96 kHz" value="96000"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="声道">
            <el-select v-model="channels" placeholder="选择声道">
              <el-option label="自动" value="auto"></el-option>
              <el-option label="单声道" value="1"></el-option>
              <el-option label="立体声" value="2"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="输出设置">
            <el-checkbox v-model="options.overwrite">覆盖同名文件</el-checkbox>
            <el-checkbox v-model="options.batchMode">批量模式</el-checkbox>
            <el-checkbox v-model="options.normalize">音量归一化</el-checkbox>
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
const targetFormat = ref('mp3')
const audioQuality = ref('medium')
const bitrate = ref('auto')
const sampleRate = ref('auto')
const channels = ref('auto')
const isConverting = ref(false)
const convertResults = ref<Array<{
  name: string
  format: string
  status: 'success' | 'error'
  message: string
  downloadUrl?: string
}>>([])

const options = ref({
  overwrite: false,
  batchMode: true,
  normalize: false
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
    ElMessage.warning('请先选择音频文件')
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
    await new Promise(resolve => setTimeout(resolve, 1500))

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
    ElMessage.success(`音频格式转换完成，成功转换 ${convertResults.value.length} 个文件`)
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
.audio-format-convert {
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

.result-section {
  margin-top: 30px;
}

@media (max-width: 768px) {
  .convert-container {
    flex-direction: column;
  }
}
</style>