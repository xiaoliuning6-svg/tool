<template>
  <div class="image-collage">
    <h2 class="page-title">图片拼图</h2>
    <div class="collage-container">
      <el-card class="collage-card">
        <template #header>
          <div class="card-header">
            <span>图片拼图工具</span>
          </div>
        </template>

        <div class="collage-content">
          <div class="upload-section">
            <el-upload
              class="upload-demo"
              action="#"
              :auto-upload="false"
              :on-change="handleFileUpload"
              :on-remove="handleFileRemove"
              multiple
              accept="image/*"
            >
              <el-button type="primary">选择图片</el-button>
              <template #tip>
                <div class="upload-tip">
                  支持 JPG、PNG、GIF 等图片格式，可上传多张图片
                </div>
              </template>
            </el-upload>
            <div v-if="files.length > 0" class="file-list">
              <h3>已选择 {{ files.length }} 个文件</h3>
              <el-scrollbar height="150px">
                <el-list>
                  <el-list-item v-for="(file, index) in files" :key="index">
                    <div class="file-item">
                      <el-image
                        :src="file.url"
                        :preview-src-list="[file.url]"
                        fit="cover"
                        class="file-thumbnail"
                      />
                      <span class="file-name">{{ file.name }}</span>
                    </div>
                  </el-list-item>
                </el-list>
              </el-scrollbar>
            </div>
          </div>

          <div v-if="files.length > 0" class="collage-controls">
            <h3>拼图设置</h3>
            <el-form :model="collageForm" label-width="100px">
              <el-form-item label="布局类型">
                <el-select v-model="collageForm.layout" placeholder="请选择布局类型">
                  <el-option label="2x2 (4张图片)" :value="'2x2'" />
                  <el-option label="3x3 (9张图片)" :value="'3x3'" />
                  <el-option label="2x3 (6张图片)" :value="'2x3'" />
                  <el-option label="3x2 (6张图片)" :value="'3x2'" />
                </el-select>
              </el-form-item>

              <el-form-item label="拼图宽度">
                <el-input-number v-model="collageForm.width" :min="300" :max="2000" :step="10" />
                <span class="unit">px</span>
              </el-form-item>

              <el-form-item label="拼图高度">
                <el-input-number v-model="collageForm.height" :min="300" :max="2000" :step="10" />
                <span class="unit">px</span>
              </el-form-item>

              <el-form-item label="间距">
                <el-input-number v-model="collageForm.spacing" :min="0" :max="50" :step="1" />
                <span class="unit">px</span>
              </el-form-item>

              <el-form-item label="背景颜色">
                <el-color-picker v-model="collageForm.backgroundColor" />
              </el-form-item>
            </el-form>

            <el-button type="primary" @click="createCollage">创建拼图</el-button>
            <el-button @click="resetForm">重置</el-button>
          </div>

          <div v-if="collageImage" class="result-section">
            <h3>拼图结果</h3>
            <div class="result-image">
              <img :src="collageImage" alt="拼图结果" />
            </div>
            <el-button type="success" @click="downloadCollage">下载拼图</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';

interface FileItem {
  name: string;
  url: string;
  file: File;
}

const files = ref<FileItem[]>([]);
const collageImage = ref('');

const collageForm = reactive({
  layout: '2x2',
  width: 800,
  height: 800,
  spacing: 5,
  backgroundColor: '#ffffff'
});

const handleFileUpload = (file: any) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    files.value.push({
      name: file.name,
      url: e.target?.result as string,
      file: file.raw
    });
  };
  reader.readAsDataURL(file.raw);
};

const handleFileRemove = (file: any, fileList: any[]) => {
  files.value = files.value.filter(item => item.name !== file.name);
  collageImage.value = '';
};

const createCollage = () => {
  if (files.value.length === 0) return;

  const canvas = document.createElement('canvas');
  canvas.width = collageForm.width;
  canvas.height = collageForm.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 绘制背景
  ctx.fillStyle = collageForm.backgroundColor;
  ctx.fillRect(0, 0, collageForm.width, collageForm.height);

  // 根据布局计算每个图片的位置和大小
  let rows = 2;
  let cols = 2;

  switch (collageForm.layout) {
    case '2x2':
      rows = 2;
      cols = 2;
      break;
    case '3x3':
      rows = 3;
      cols = 3;
      break;
    case '2x3':
      rows = 2;
      cols = 3;
      break;
    case '3x2':
      rows = 3;
      cols = 2;
      break;
  }

  const totalSpacingX = (cols - 1) * collageForm.spacing;
  const totalSpacingY = (rows - 1) * collageForm.spacing;

  const cellWidth = (collageForm.width - totalSpacingX) / cols;
  const cellHeight = (collageForm.height - totalSpacingY) / rows;

  // 加载并绘制图片
  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = src;
    });
  };

  const drawImages = async () => {
    for (let i = 0; i < Math.min(files.value.length, rows * cols); i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;

      const x = col * (cellWidth + collageForm.spacing);
      const y = row * (cellHeight + collageForm.spacing);

      const file = files.value[i];
      if (!file) continue;
      const img = await loadImage(file.url);

      // 计算图片缩放比例
      const scale = Math.min(cellWidth / img.width, cellHeight / img.height);
      const scaledWidth = img.width * scale;
      const scaledHeight = img.height * scale;

      // 计算居中位置
      const offsetX = (cellWidth - scaledWidth) / 2;
      const offsetY = (cellHeight - scaledHeight) / 2;

      ctx.drawImage(img, x + offsetX, y + offsetY, scaledWidth, scaledHeight);
    }

    collageImage.value = canvas.toDataURL('image/png');
  };

  drawImages();
};

const resetForm = () => {
  collageForm.layout = '2x2';
  collageForm.width = 800;
  collageForm.height = 800;
  collageForm.spacing = 5;
  collageForm.backgroundColor = '#ffffff';
  collageImage.value = '';
};

const downloadCollage = () => {
  if (!collageImage.value) return;

  const link = document.createElement('a');
  link.href = collageImage.value;
  link.download = `collage_${Date.now()}.png`;
  link.click();
};
</script>

<style scoped>
.image-collage {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.collage-container {
  display: flex;
  justify-content: center;
}

.collage-card {
  width: 100%;
  max-width: 900px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.collage-content {
  padding: 20px;
}

.upload-section {
  margin-bottom: 30px;
}

.upload-tip {
  margin-top: 10px;
  color: #909399;
  font-size: 14px;
}

.file-list {
  margin-top: 20px;
  border: 1px solid #eaeaea;
  border-radius: 4px;
  padding: 10px;
}

.file-list h3 {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: bold;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.file-item:last-child {
  border-bottom: none;
}

.file-thumbnail {
  width: 60px;
  height: 60px;
  margin-right: 10px;
  border-radius: 4px;
}

.file-name {
  flex: 1;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collage-controls {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 30px;
}

.collage-controls h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.unit {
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
  max-height: 500px;
  display: block;
}
</style>