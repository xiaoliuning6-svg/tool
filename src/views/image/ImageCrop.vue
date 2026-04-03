<template>
  <div class="image-crop">
    <h2 class="page-title">图片裁剪</h2>
    <div class="crop-container">
      <el-card class="crop-card">
        <template #header>
          <div class="card-header">
            <span>图片裁剪工具</span>
          </div>
        </template>

        <div class="crop-content">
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

          <div v-if="imageUrl" class="crop-section">
            <div class="crop-area">
              <img
                ref="imageRef"
                :src="imageUrl"
                :style="imageStyle"
                @load="initCrop"
              />
              <div
                v-if="showCrop"
                class="crop-box"
                :style="cropBoxStyle"
                @mousedown="startDrag"
              >
                <div class="crop-handle crop-handle-tl"></div>
                <div class="crop-handle crop-handle-tr"></div>
                <div class="crop-handle crop-handle-bl"></div>
                <div class="crop-handle crop-handle-br"></div>
              </div>
            </div>

            <div class="crop-controls">
              <el-form :model="cropForm" label-width="80px">
                <el-form-item label="裁剪宽度">
                  <el-input-number
                    v-model="cropForm.width"
                    :min="10"
                    :max="imageWidth"
                    :step="1"
                    style="width: 100%"
                  />
                </el-form-item>
                <el-form-item label="裁剪高度">
                  <el-input-number
                    v-model="cropForm.height"
                    :min="10"
                    :max="imageHeight"
                    :step="1"
                    style="width: 100%"
                  />
                </el-form-item>
                <el-form-item label="X坐标">
                  <el-input-number
                    v-model="cropForm.x"
                    :min="0"
                    :max="imageWidth - cropForm.width"
                    :step="1"
                    style="width: 100%"
                  />
                </el-form-item>
                <el-form-item label="Y坐标">
                  <el-input-number
                    v-model="cropForm.y"
                    :min="0"
                    :max="imageHeight - cropForm.height"
                    :step="1"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-form>

              <div class="crop-buttons">
                <el-button type="primary" @click="cropImage">裁剪</el-button>
                <el-button @click="resetCrop">重置</el-button>
              </div>
            </div>
          </div>

          <div v-if="croppedImage" class="result-section">
            <h3>裁剪结果</h3>
            <div class="result-image">
              <img :src="croppedImage" alt="裁剪结果" />
            </div>
            <div class="result-info">
              <p>宽度: {{ cropForm.width }}px</p>
              <p>高度: {{ cropForm.height }}px</p>
            </div>
            <el-button type="success" @click="downloadCroppedImage">下载图片</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

const imageUrl = ref('');
const imageWidth = ref(0);
const imageHeight = ref(0);
const showCrop = ref(false);
const croppedImage = ref('');
const imageRef = ref<HTMLImageElement | null>(null);

const cropForm = ref({
  x: 0,
  y: 0,
  width: 200,
  height: 200
});

const isDragging = ref(false);
const dragStart = ref({ x: 0, y: 0 });
const dragHandle = ref('');

const imageStyle = computed(() => {
  return {
    maxWidth: '100%',
    maxHeight: '500px'
  };
});

const cropBoxStyle = computed(() => {
  return {
    left: `${cropForm.value.x}px`,
    top: `${cropForm.value.y}px`,
    width: `${cropForm.value.width}px`,
    height: `${cropForm.value.height}px`
  };
});

const handleImageUpload = (file: any) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string;
    showCrop.value = false;
    croppedImage.value = '';
  };
  reader.readAsDataURL(file.raw);
};

const initCrop = () => {
  if (imageRef.value) {
    imageWidth.value = imageRef.value.naturalWidth;
    imageHeight.value = imageRef.value.naturalHeight;

    // 初始化裁剪区域
    cropForm.value.width = Math.min(200, imageWidth.value);
    cropForm.value.height = Math.min(200, imageHeight.value);
    cropForm.value.x = (imageWidth.value - cropForm.value.width) / 2;
    cropForm.value.y = (imageHeight.value - cropForm.value.height) / 2;

    showCrop.value = true;
  }
};

const startDrag = (e: MouseEvent) => {
  isDragging.value = true;
  dragStart.value = {
    x: e.clientX - cropForm.value.x,
    y: e.clientY - cropForm.value.y
  };

  // 检查是否点击了调整手柄
  const target = e.target as HTMLElement;
  if (target.classList.contains('crop-handle')) {
    dragHandle.value = target.classList[1] || 'move';
  } else {
    dragHandle.value = 'move';
  }

  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', stopDrag);
};

const drag = (e: MouseEvent) => {
  if (!isDragging.value) return;

  if (dragHandle.value === 'move') {
    // 移动整个裁剪框
    let newX = e.clientX - dragStart.value.x;
    let newY = e.clientY - dragStart.value.y;

    // 边界检查
    newX = Math.max(0, Math.min(newX, imageWidth.value - cropForm.value.width));
    newY = Math.max(0, Math.min(newY, imageHeight.value - cropForm.value.height));

    cropForm.value.x = newX;
    cropForm.value.y = newY;
  } else {
    // 调整裁剪框大小
    let newWidth = cropForm.value.width;
    let newHeight = cropForm.value.height;
    let newX = cropForm.value.x;
    let newY = cropForm.value.y;

    switch (dragHandle.value) {
      case 'crop-handle-tl':
        newWidth = cropForm.value.width - (e.clientX - (cropForm.value.x + dragStart.value.x - cropForm.value.x));
        newHeight = cropForm.value.height - (e.clientY - (cropForm.value.y + dragStart.value.y - cropForm.value.y));
        newX = e.clientX - (dragStart.value.x - cropForm.value.x);
        newY = e.clientY - (dragStart.value.y - cropForm.value.y);
        break;
      case 'crop-handle-tr':
        newWidth = e.clientX - (cropForm.value.x + dragStart.value.x - cropForm.value.x);
        newHeight = cropForm.value.height - (e.clientY - (cropForm.value.y + dragStart.value.y - cropForm.value.y));
        newY = e.clientY - (dragStart.value.y - cropForm.value.y);
        break;
      case 'crop-handle-bl':
        newWidth = cropForm.value.width - (e.clientX - (cropForm.value.x + dragStart.value.x - cropForm.value.x));
        newHeight = e.clientY - (cropForm.value.y + dragStart.value.y - cropForm.value.y);
        newX = e.clientX - (dragStart.value.x - cropForm.value.x);
        break;
      case 'crop-handle-br':
        newWidth = e.clientX - (cropForm.value.x + dragStart.value.x - cropForm.value.x);
        newHeight = e.clientY - (cropForm.value.y + dragStart.value.y - cropForm.value.y);
        break;
    }

    // 边界检查和最小尺寸
    newWidth = Math.max(10, Math.min(newWidth, imageWidth.value - newX));
    newHeight = Math.max(10, Math.min(newHeight, imageHeight.value - newY));
    newX = Math.max(0, Math.min(newX, imageWidth.value - newWidth));
    newY = Math.max(0, Math.min(newY, imageHeight.value - newHeight));

    cropForm.value.width = newWidth;
    cropForm.value.height = newHeight;
    cropForm.value.x = newX;
    cropForm.value.y = newY;
  }
};

const stopDrag = () => {
  isDragging.value = false;
  dragHandle.value = '';
  document.removeEventListener('mousemove', drag);
  document.removeEventListener('mouseup', stopDrag);
};

const cropImage = () => {
  if (!imageRef.value) return;

  const canvas = document.createElement('canvas');
  canvas.width = cropForm.value.width;
  canvas.height = cropForm.value.height;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(
      imageRef.value,
      cropForm.value.x,
      cropForm.value.y,
      cropForm.value.width,
      cropForm.value.height,
      0,
      0,
      cropForm.value.width,
      cropForm.value.height
    );

    croppedImage.value = canvas.toDataURL('image/png');
  }
};

const resetCrop = () => {
  if (imageRef.value) {
    cropForm.value.width = Math.min(200, imageWidth.value);
    cropForm.value.height = Math.min(200, imageHeight.value);
    cropForm.value.x = (imageWidth.value - cropForm.value.width) / 2;
    cropForm.value.y = (imageHeight.value - cropForm.value.height) / 2;
  }
};

const downloadCroppedImage = () => {
  if (!croppedImage.value) return;

  const link = document.createElement('a');
  link.href = croppedImage.value;
  link.download = `cropped_${Date.now()}.png`;
  link.click();
};
</script>

<style scoped>
.image-crop {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.crop-container {
  display: flex;
  justify-content: center;
}

.crop-card {
  width: 100%;
  max-width: 800px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.crop-content {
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

.crop-section {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 30px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .crop-section {
    grid-template-columns: 1fr;
  }
}

.crop-area {
  position: relative;
  border: 1px solid #eaeaea;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.crop-area img {
  display: block;
}

.crop-box {
  position: absolute;
  border: 2px solid #409eff;
  background-color: rgba(64, 158, 255, 0.2);
  cursor: move;
}

.crop-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #409eff;
  border: 1px solid white;
  cursor: nwse-resize;
}

.crop-handle-tl {
  top: -5px;
  left: -5px;
}

.crop-handle-tr {
  top: -5px;
  right: -5px;
  cursor: nesw-resize;
}

.crop-handle-bl {
  bottom: -5px;
  left: -5px;
  cursor: nesw-resize;
}

.crop-handle-br {
  bottom: -5px;
  right: -5px;
}

.crop-controls {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
}

.crop-buttons {
  margin-top: 20px;
  display: flex;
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
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #666;
}
</style>