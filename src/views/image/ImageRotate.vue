<template>
  <div class="image-rotate">
    <h2 class="page-title">图片旋转</h2>
    <div class="rotate-container">
      <el-card class="rotate-card">
        <template #header>
          <div class="card-header">
            <span>图片旋转工具</span>
          </div>
        </template>

        <div class="rotate-content">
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

          <div v-if="imageUrl" class="rotate-section">
            <div class="image-container">
              <img
                ref="imageRef"
                :src="rotatedImage || imageUrl"
                :style="imageStyle"
                @load="initImage"
              />
            </div>

            <div class="rotate-controls">
              <div class="angle-display">
                <span>当前旋转角度: {{ rotationAngle }}°</span>
              </div>

              <div class="rotate-buttons">
                <el-button type="primary" @click="rotateImage(90)">顺时针旋转 90°</el-button>
                <el-button type="primary" @click="rotateImage(180)">旋转 180°</el-button>
                <el-button type="primary" @click="rotateImage(270)">逆时针旋转 90°</el-button>
                <el-button @click="resetRotation">重置</el-button>
              </div>
            </div>
          </div>

          <div v-if="rotatedImage" class="result-section">
            <h3>旋转结果</h3>
            <div class="result-image">
              <img :src="rotatedImage" alt="旋转结果" />
            </div>
            <div class="result-info">
              <p>旋转角度: {{ rotationAngle }}°</p>
            </div>
            <el-button type="success" @click="downloadRotatedImage">下载图片</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

const imageUrl = ref('');
const rotatedImage = ref('');
const rotationAngle = ref(0);
const imageRef = ref<HTMLImageElement | null>(null);
const imageWidth = ref(0);
const imageHeight = ref(0);

const imageStyle = computed(() => {
  return {
    maxWidth: '100%',
    maxHeight: '500px',
    transform: `rotate(${rotationAngle.value}deg)`,
    transition: 'transform 0.3s ease'
  };
});

const handleImageUpload = (file: any) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string;
    rotatedImage.value = '';
    rotationAngle.value = 0;
  };
  reader.readAsDataURL(file.raw);
};

const initImage = () => {
  if (imageRef.value) {
    imageWidth.value = imageRef.value.naturalWidth;
    imageHeight.value = imageRef.value.naturalHeight;
  }
};

const rotateImage = (angle: number) => {
  if (!imageRef.value) return;

  rotationAngle.value = (rotationAngle.value + angle) % 360;

  const canvas = document.createElement('canvas');

  // 根据旋转角度调整画布大小
  if (rotationAngle.value === 90 || rotationAngle.value === 270) {
    canvas.width = imageHeight.value;
    canvas.height = imageWidth.value;
  } else {
    canvas.width = imageWidth.value;
    canvas.height = imageHeight.value;
  }

  const ctx = canvas.getContext('2d');
  if (ctx) {
    // 移动到画布中心
    ctx.translate(canvas.width / 2, canvas.height / 2);
    // 旋转
    ctx.rotate((rotationAngle.value * Math.PI) / 180);
    // 绘制图片
    ctx.drawImage(
      imageRef.value,
      -imageWidth.value / 2,
      -imageHeight.value / 2
    );

    rotatedImage.value = canvas.toDataURL('image/png');
  }
};

const resetRotation = () => {
  rotationAngle.value = 0;
  rotatedImage.value = '';
};

const downloadRotatedImage = () => {
  if (!rotatedImage.value) return;

  const link = document.createElement('a');
  link.href = rotatedImage.value;
  link.download = `rotated_${rotationAngle.value}_${Date.now()}.png`;
  link.click();
};
</script>

<style scoped>
.image-rotate {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.rotate-container {
  display: flex;
  justify-content: center;
}

.rotate-card {
  width: 100%;
  max-width: 800px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.rotate-content {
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

.rotate-section {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .rotate-section {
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

.image-container img {
  display: block;
}

.rotate-controls {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
}

.angle-display {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
  text-align: center;
}

.rotate-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.result-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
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

.result-info {
  margin-bottom: 20px;
  font-size: 14px;
  color: #666;
}
</style>