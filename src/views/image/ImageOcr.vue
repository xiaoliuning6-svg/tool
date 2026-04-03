<template>
  <div class="image-ocr">
    <h2 class="page-title">图片文字识别</h2>
    <div class="ocr-container">
      <el-card class="ocr-card">
        <template #header>
          <div class="card-header">
            <span>图片文字识别工具</span>
          </div>
        </template>
        
        <div class="ocr-content">
          <div class="upload-section">
            <el-upload
              class="upload-demo"
              action="#"
              :auto-upload="false"
              :on-change="handleImageUpload"
              :show-file-list="false"
              accept="image/*"
            >
              <el-button type="primary">选择图片</el-button>
            </el-upload>
            <p class="upload-tip">支持 JPG、PNG、GIF 等图片格式</p>
          </div>
          
          <div v-if="imageUrl" class="ocr-section">
            <div class="image-container">
              <el-image
                :src="imageUrl"
                :preview-src-list="[imageUrl]"
                fit="cover"
                class="uploaded-image"
              />
            </div>
            
            <div class="ocr-controls">
              <el-button type="primary" @click="startOcr">开始识别</el-button>
              <el-button @click="resetOcr">重置</el-button>
            </div>
          </div>
          
          <div v-if="ocrResult" class="result-section">
            <h3>识别结果</h3>
            <div class="result-content">
              <el-input
                v-model="ocrResult"
                type="textarea"
                :rows="10"
                placeholder="识别结果将显示在这里"
                readonly
              />
            </div>
            <div class="result-actions">
              <el-button type="success" @click="copyResult">复制结果</el-button>
              <el-button type="warning" @click="downloadResult">下载结果</el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

const imageUrl = ref('');
const ocrResult = ref('');
const isProcessing = ref(false);

const handleImageUpload = (file: any) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string;
    ocrResult.value = '';
  };
  reader.readAsDataURL(file.raw);
};

const startOcr = () => {
  if (!imageUrl.value) return;
  
  isProcessing.value = true;
  
  // 模拟OCR识别过程
  setTimeout(() => {
    // 模拟识别结果
    ocrResult.value = `这是一张图片的文字识别结果示例：

图片中包含以下文字内容：
1. 这是第一行文字
2. 这是第二行文字
3. 这是第三行文字

识别时间：${new Date().toLocaleString()}
识别准确率：95.5%
`;
    isProcessing.value = false;
  }, 2000);
};

const resetOcr = () => {
  imageUrl.value = '';
  ocrResult.value = '';
};

const copyResult = () => {
  if (!ocrResult.value) return;
  
  navigator.clipboard.writeText(ocrResult.value).then(() => {
    ElMessage.success('结果已复制到剪贴板');
  });
};

const downloadResult = () => {
  if (!ocrResult.value) return;
  
  const blob = new Blob([ocrResult.value], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `ocr_result_${Date.now()}.txt`;
  link.click();
  
  URL.revokeObjectURL(url);
};
</script>

<style scoped>
.image-ocr {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.ocr-container {
  display: flex;
  justify-content: center;
}

.ocr-card {
  width: 100%;
  max-width: 800px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.ocr-content {
  padding: 20px;
}

.upload-section {
  margin-bottom: 30px;
  text-align: center;
}

.upload-tip {
  margin-top: 10px;
  color: #909399;
  font-size: 14px;
}

.ocr-section {
  margin-bottom: 30px;
}

.image-container {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  border: 1px solid #eaeaea;
  border-radius: 4px;
  padding: 20px;
  background-color: #f9f9f9;
}

.uploaded-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 4px;
}

.ocr-controls {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.result-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
}

.result-section h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.result-content {
  margin-bottom: 20px;
}

.result-actions {
  display: flex;
  gap: 10px;
}
</style>