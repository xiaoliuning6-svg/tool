<template>
  <div class="image-filter">
    <h2 class="page-title">图片滤镜</h2>
    <div class="filter-container">
      <el-card class="filter-card">
        <template #header>
          <div class="card-header">
            <span>图片滤镜工具</span>
          </div>
        </template>

        <div class="filter-content">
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

          <div v-if="imageUrl" class="filter-section">
            <div class="image-container">
              <img
                ref="imageRef"
                :src="filteredImage || imageUrl"
                :style="{ maxWidth: '100%', maxHeight: '500px' }"
                @load="initImage"
              />
            </div>

            <div class="filter-controls">
              <h3>滤镜设置</h3>
              <el-form :model="filterForm" label-width="80px">
                <el-form-item label="滤镜类型">
                  <el-select v-model="filterForm.filterType" placeholder="请选择滤镜类型">
                    <el-option label="原图" :value="'none'" />
                    <el-option label="黑白" :value="'grayscale'" />
                    <el-option label="复古" :value="'sepia'" />
                    <el-option label="模糊" :value="'blur'" />
                    <el-option label="锐化" :value="'sharpen'" />
                    <el-option label="亮度" :value="'brightness'" />
                    <el-option label="对比度" :value="'contrast'" />
                    <el-option label="饱和度" :value="'saturation'" />
                  </el-select>
                </el-form-item>

                <el-form-item label="强度">
                  <el-slider v-model="filterForm.intensity" :min="0" :max="100" :step="1" />
                  <span class="slider-value">{{ filterForm.intensity }}%</span>
                </el-form-item>
              </el-form>

              <el-button type="primary" @click="applyFilter">应用滤镜</el-button>
              <el-button @click="resetFilter">重置</el-button>
            </div>
          </div>

          <div v-if="filteredImage" class="result-section">
            <h3>滤镜结果</h3>
            <div class="result-image">
              <img :src="filteredImage" alt="滤镜结果" />
            </div>
            <el-button type="success" @click="downloadFilteredImage">下载图片</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';

const imageUrl = ref('');
const filteredImage = ref('');
const imageRef = ref<HTMLImageElement | null>(null);
const imageWidth = ref(0);
const imageHeight = ref(0);

const filterForm = reactive({
  filterType: 'none',
  intensity: 50
});

const handleImageUpload = (file: any) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string;
    filteredImage.value = '';
  };
  reader.readAsDataURL(file.raw);
};

const initImage = () => {
  if (imageRef.value) {
    imageWidth.value = imageRef.value.naturalWidth;
    imageHeight.value = imageRef.value.naturalHeight;
  }
};

const applyFilter = () => {
  if (!imageRef.value) return;

  const canvas = document.createElement('canvas');
  canvas.width = imageWidth.value;
  canvas.height = imageHeight.value;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 绘制原始图片
  ctx.drawImage(imageRef.value, 0, 0);

  // 应用滤镜
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  switch (filterForm.filterType) {
    case 'grayscale':
      applyGrayscale(data, filterForm.intensity / 100);
      break;
    case 'sepia':
      applySepia(data, filterForm.intensity / 100);
      break;
    case 'blur':
      // 简单的模糊效果
      applyBlur(canvas, ctx, filterForm.intensity / 20);
      break;
    case 'sharpen':
      // 简单的锐化效果
      applySharpen(canvas, ctx, filterForm.intensity / 50);
      break;
    case 'brightness':
      applyBrightness(data, filterForm.intensity / 50);
      break;
    case 'contrast':
      applyContrast(data, filterForm.intensity / 50);
      break;
    case 'saturation':
      applySaturation(data, filterForm.intensity / 50);
      break;
    default:
      // 原图
      break;
  }

  if (filterForm.filterType !== 'blur' && filterForm.filterType !== 'sharpen') {
    ctx.putImageData(imageData, 0, 0);
  }

  filteredImage.value = canvas.toDataURL('image/png');
};

const applyGrayscale = (data: Uint8ClampedArray, intensity: number) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] || 0;
    const g = data[i + 1] || 0;
    const b = data[i + 2] || 0;
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = r * (1 - intensity) + gray * intensity;
    data[i + 1] = g * (1 - intensity) + gray * intensity;
    data[i + 2] = b * (1 - intensity) + gray * intensity;
  }
};

const applySepia = (data: Uint8ClampedArray, intensity: number) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] || 0;
    const g = data[i + 1] || 0;
    const b = data[i + 2] || 0;
    const sepiaR = 0.393 * r + 0.769 * g + 0.189 * b;
    const sepiaG = 0.349 * r + 0.686 * g + 0.168 * b;
    const sepiaB = 0.272 * r + 0.534 * g + 0.131 * b;
    data[i] = r * (1 - intensity) + Math.min(255, sepiaR) * intensity;
    data[i + 1] = g * (1 - intensity) + Math.min(255, sepiaG) * intensity;
    data[i + 2] = b * (1 - intensity) + Math.min(255, sepiaB) * intensity;
  }
};

const applyBlur = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, intensity: number) => {
  // 简单的模糊效果
  ctx.filter = `blur(${intensity}px)`;
  ctx.drawImage(canvas, 0, 0);
  ctx.filter = 'none';
};

const applySharpen = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, intensity: number) => {
  // 简单的锐化效果
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  // 锐化卷积核
  const kernel = [
    0, -intensity, 0,
    -intensity, 1 + 4 * intensity, -intensity,
    0, -intensity, 0
  ];

  const newData = new Uint8ClampedArray(data);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const pixelIndex = ((y + ky) * width + (x + kx)) * 4;
          const kernelIndex = (ky + 1) * 3 + (kx + 1);
          r += (data[pixelIndex] || 0) * (kernel[kernelIndex] || 0);
          g += (data[pixelIndex + 1] || 0) * (kernel[kernelIndex] || 0);
          b += (data[pixelIndex + 2] || 0) * (kernel[kernelIndex] || 0);
        }
      }
      const pixelIndex = (y * width + x) * 4;
      newData[pixelIndex] = Math.min(255, Math.max(0, r));
      newData[pixelIndex + 1] = Math.min(255, Math.max(0, g));
      newData[pixelIndex + 2] = Math.min(255, Math.max(0, b));
    }
  }

  ctx.putImageData(new ImageData(newData, width, height), 0, 0);
};

const applyBrightness = (data: Uint8ClampedArray, intensity: number) => {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, (data[i] || 0) + intensity * 100);
    data[i + 1] = Math.min(255, (data[i + 1] || 0) + intensity * 100);
    data[i + 2] = Math.min(255, (data[i + 2] || 0) + intensity * 100);
  }
};

const applyContrast = (data: Uint8ClampedArray, intensity: number) => {
  const factor = (259 * (intensity * 255 + 255)) / (255 * (259 - intensity * 255));
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, factor * ((data[i] || 0) - 128) + 128));
    data[i + 1] = Math.min(255, Math.max(0, factor * ((data[i + 1] || 0) - 128) + 128));
    data[i + 2] = Math.min(255, Math.max(0, factor * ((data[i + 2] || 0) - 128) + 128));
  }
};

const applySaturation = (data: Uint8ClampedArray, intensity: number) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] || 0;
    const g = data[i + 1] || 0;
    const b = data[i + 2] || 0;
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = gray + intensity * (r - gray);
    data[i + 1] = gray + intensity * (g - gray);
    data[i + 2] = gray + intensity * (b - gray);
  }
};

const resetFilter = () => {
  filterForm.filterType = 'none';
  filterForm.intensity = 50;
  filteredImage.value = '';
};

const downloadFilteredImage = () => {
  if (!filteredImage.value) return;

  const link = document.createElement('a');
  link.href = filteredImage.value;
  link.download = `filtered_${filterForm.filterType}_${Date.now()}.png`;
  link.click();
};
</script>

<style scoped>
.image-filter {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.filter-container {
  display: flex;
  justify-content: center;
}

.filter-card {
  width: 100%;
  max-width: 900px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.filter-content {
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

.filter-section {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .filter-section {
    grid-template-columns: 1fr;
  }
}

.image-container {
  border: 1px solid #eaeaea;
  border-radius: 4px;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background-color: #f9f9f9;
}

.filter-controls {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
}

.filter-controls h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.slider-value {
  margin-left: 10px;
  font-size: 14px;
  color: #606266;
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