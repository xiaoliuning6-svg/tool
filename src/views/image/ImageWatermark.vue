<template>
  <div class="image-watermark">
    <h2 class="page-title">图片添加水印</h2>
    <div class="watermark-container">
      <el-card class="watermark-card">
        <template #header>
          <div class="card-header">
            <span>图片水印工具</span>
          </div>
        </template>

        <div class="watermark-content">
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

          <div v-if="imageUrl" class="watermark-controls">
            <div class="controls-section">
              <h3>水印设置</h3>

              <el-form :model="watermarkForm" label-width="80px">
                <el-form-item label="水印文本">
                  <el-input v-model="watermarkForm.text" placeholder="请输入水印文本" />
                </el-form-item>

                <el-form-item label="字体大小">
                  <el-slider v-model="watermarkForm.fontSize" :min="12" :max="100" :step="1" />
                  <span class="slider-value">{{ watermarkForm.fontSize }}px</span>
                </el-form-item>

                <el-form-item label="字体颜色">
                  <el-color-picker v-model="watermarkForm.fontColor" />
                </el-form-item>

                <el-form-item label="透明度">
                  <el-slider v-model="watermarkForm.opacity" :min="0" :max="1" :step="0.1" />
                  <span class="slider-value">{{ watermarkForm.opacity.toFixed(1) }}</span>
                </el-form-item>

                <el-form-item label="水印位置">
                  <el-radio-group v-model="watermarkForm.position">
                    <el-radio label="top-left">左上角</el-radio>
                    <el-radio label="top-right">右上角</el-radio>
                    <el-radio label="bottom-left">左下角</el-radio>
                    <el-radio label="bottom-right">右下角</el-radio>
                    <el-radio label="center">居中</el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="旋转角度">
                  <el-slider v-model="watermarkForm.rotation" :min="0" :max="360" :step="1" />
                  <span class="slider-value">{{ watermarkForm.rotation }}°</span>
                </el-form-item>
              </el-form>

              <el-button type="primary" @click="addWatermark">添加水印</el-button>
              <el-button @click="resetWatermark">重置</el-button>
            </div>

            <div class="preview-section">
              <h3>预览</h3>
              <div class="preview-container">
                <img
                  ref="imageRef"
                  :src="watermarkedImage || imageUrl"
                  :style="{ maxWidth: '100%', maxHeight: '500px' }"
                  @load="initImage"
                />
              </div>
            </div>
          </div>

          <div v-if="watermarkedImage" class="result-section">
            <h3>水印结果</h3>
            <div class="result-image">
              <img :src="watermarkedImage" alt="水印结果" />
            </div>
            <el-button type="success" @click="downloadWatermarkedImage">下载图片</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';

const imageUrl = ref('');
const watermarkedImage = ref('');
const imageRef = ref<HTMLImageElement | null>(null);
const imageWidth = ref(0);
const imageHeight = ref(0);

const watermarkForm = reactive({
  text: '水印文本',
  fontSize: 24,
  fontColor: '#ffffff',
  opacity: 0.5,
  position: 'bottom-right' as 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center',
  rotation: 0
});

const handleImageUpload = (file: any) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string;
    watermarkedImage.value = '';
  };
  reader.readAsDataURL(file.raw);
};

const initImage = () => {
  if (imageRef.value) {
    imageWidth.value = imageRef.value.naturalWidth;
    imageHeight.value = imageRef.value.naturalHeight;
  }
};

const addWatermark = () => {
  if (!imageRef.value) return;

  const canvas = document.createElement('canvas');
  canvas.width = imageWidth.value;
  canvas.height = imageHeight.value;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 绘制原始图片
  ctx.drawImage(imageRef.value, 0, 0);

  // 设置水印样式
  ctx.font = `${watermarkForm.fontSize}px Arial`;
  ctx.fillStyle = watermarkForm.fontColor;
  ctx.globalAlpha = watermarkForm.opacity;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 计算水印位置
  let x = 0;
  let y = 0;

  switch (watermarkForm.position) {
    case 'top-left':
      x = watermarkForm.fontSize * 1.5;
      y = watermarkForm.fontSize * 1.5;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      break;
    case 'top-right':
      x = imageWidth.value - watermarkForm.fontSize * 1.5;
      y = watermarkForm.fontSize * 1.5;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      break;
    case 'bottom-left':
      x = watermarkForm.fontSize * 1.5;
      y = imageHeight.value - watermarkForm.fontSize * 1.5;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      break;
    case 'bottom-right':
      x = imageWidth.value - watermarkForm.fontSize * 1.5;
      y = imageHeight.value - watermarkForm.fontSize * 1.5;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      break;
    case 'center':
      x = imageWidth.value / 2;
      y = imageHeight.value / 2;
      break;
  }

  // 应用旋转
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((watermarkForm.rotation * Math.PI) / 180);
  ctx.fillText(watermarkForm.text, 0, 0);
  ctx.restore();

  watermarkedImage.value = canvas.toDataURL('image/png');
};

const resetWatermark = () => {
  watermarkForm.text = '水印文本';
  watermarkForm.fontSize = 24;
  watermarkForm.fontColor = '#ffffff';
  watermarkForm.opacity = 0.5;
  watermarkForm.position = 'bottom-right';
  watermarkForm.rotation = 0;
  watermarkedImage.value = '';
};

const downloadWatermarkedImage = () => {
  if (!watermarkedImage.value) return;

  const link = document.createElement('a');
  link.href = watermarkedImage.value;
  link.download = `watermarked_${Date.now()}.png`;
  link.click();
};
</script>

<style scoped>
.image-watermark {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.watermark-container {
  display: flex;
  justify-content: center;
}

.watermark-card {
  width: 100%;
  max-width: 900px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.watermark-content {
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

.watermark-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .watermark-controls {
    grid-template-columns: 1fr;
  }
}

.controls-section {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
}

.controls-section h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.slider-value {
  margin-left: 10px;
  font-size: 14px;
  color: #606266;
}

.preview-section {
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 4px;
}

.preview-section h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.preview-container {
  border: 1px solid #eaeaea;
  border-radius: 4px;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background-color: #ffffff;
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

.result-image {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  border: 1px solid #eaeaea;
  border-radius: 4px;
  padding: 20px;
  background-color: #f9f9f9;
}

.result-image img {
  max-width: 100%;
  max-height: 300px;
  display: block;
}
</style>