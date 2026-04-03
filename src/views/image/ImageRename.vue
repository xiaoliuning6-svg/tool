<template>
  <div class="image-rename">
    <h2 class="page-title">图片批量重命名</h2>
    <div class="rename-container">
      <el-card class="rename-card">
        <template #header>
          <div class="card-header">
            <span>图片批量重命名工具</span>
          </div>
        </template>

        <div class="rename-content">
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
                  支持 JPG、PNG、GIF 等图片格式，可批量上传
                </div>
              </template>
            </el-upload>
            <div v-if="files.length > 0" class="file-list">
              <h3>已选择 {{ files.length }} 个文件</h3>
              <el-scrollbar height="200px">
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

          <div v-if="files.length > 0" class="rename-controls">
            <h3>重命名设置</h3>
            <el-form :model="renameForm" label-width="100px">
              <el-form-item label="文件前缀">
                <el-input v-model="renameForm.prefix" placeholder="请输入文件前缀" />
              </el-form-item>

              <el-form-item label="文件后缀">
                <el-input v-model="renameForm.suffix" placeholder="请输入文件后缀" />
              </el-form-item>

              <el-form-item label="起始序号">
                <el-input-number v-model="renameForm.startNumber" :min="1" :step="1" />
              </el-form-item>

              <el-form-item label="序号位数">
                <el-select v-model="renameForm.numberDigits" placeholder="请选择序号位数">
                  <el-option label="1位 (1, 2, 3)" :value="1" />
                  <el-option label="2位 (01, 02, 03)" :value="2" />
                  <el-option label="3位 (001, 002, 003)" :value="3" />
                  <el-option label="4位 (0001, 0002, 0003)" :value="4" />
                </el-select>
              </el-form-item>

              <el-form-item label="分隔符">
                <el-select v-model="renameForm.separator" placeholder="请选择分隔符">
                  <el-option label="无" :value="''" />
                  <el-option label="下划线 (_)" :value="'_'" />
                  <el-option label="连字符 (-)" :value="'-'" />
                  <el-option label="点 (.)" :value="'.'" />
                  <el-option label="空格" :value="' '" />
                </el-select>
              </el-form-item>
            </el-form>

            <el-button type="primary" @click="previewRename">预览重命名</el-button>
            <el-button @click="resetForm">重置</el-button>
          </div>

          <div v-if="previewList.length > 0" class="preview-section">
            <h3>重命名预览</h3>
            <el-table :data="previewList" style="width: 100%">
              <el-table-column prop="oldName" label="原文件名" width="200" />
              <el-table-column prop="newName" label="新文件名" width="200" />
              <el-table-column prop="size" label="文件大小" width="120" />
              <el-table-column prop="type" label="文件类型" width="100" />
            </el-table>
            <el-button type="success" @click="downloadFiles">下载重命名后的文件</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';

interface FileItem {
  name: string;
  url: string;
  file: File;
}

interface PreviewItem {
  oldName: string;
  newName: string;
  size: string;
  type: string;
  file: File;
}

const files = ref<FileItem[]>([]);
const previewList = ref<PreviewItem[]>([]);

const renameForm = reactive({
  prefix: 'image',
  suffix: '',
  startNumber: 1,
  numberDigits: 3,
  separator: '_'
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
  previewList.value = [];
};

const formatNumber = (num: number, digits: number) => {
  return num.toString().padStart(digits, '0');
};

const getFileExtension = (filename: string) => {
  return filename.split('.').pop() || '';
};

const getFileSize = (file: File) => {
  const size = file.size;
  if (size < 1024) {
    return `${size} B`;
  } else if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)} KB`;
  } else {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }
};

const previewRename = () => {
  previewList.value = files.value.map((file, index) => {
    const extension = getFileExtension(file.name);
    const number = renameForm.startNumber + index;
    const formattedNumber = formatNumber(number, renameForm.numberDigits);

    let newName = '';
    if (renameForm.prefix) {
      newName += renameForm.prefix;
    }
    if (renameForm.prefix && (renameForm.suffix || formattedNumber)) {
      newName += renameForm.separator;
    }
    if (formattedNumber) {
      newName += formattedNumber;
    }
    if (formattedNumber && renameForm.suffix) {
      newName += renameForm.separator;
    }
    if (renameForm.suffix) {
      newName += renameForm.suffix;
    }
    if (extension) {
      newName += `.${extension}`;
    }

    return {
      oldName: file.name,
      newName,
      size: getFileSize(file.file),
      type: file.file.type,
      file: file.file
    };
  });
};

const resetForm = () => {
  renameForm.prefix = 'image';
  renameForm.suffix = '';
  renameForm.startNumber = 1;
  renameForm.numberDigits = 3;
  renameForm.separator = '_';
  previewList.value = [];
};

const downloadFiles = () => {
  if (previewList.value.length === 0) return;

  // 创建一个临时的zip文件
  // 注意：在实际应用中，需要使用JSZip库来创建zip文件
  // 这里我们模拟下载单个文件
  previewList.value.forEach((item, index) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(item.file);
    link.download = item.newName;
    link.click();
  });
};
</script>

<style scoped>
.image-rename {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.rename-container {
  display: flex;
  justify-content: center;
}

.rename-card {
  width: 100%;
  max-width: 900px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
}

.rename-content {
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

.rename-controls {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 30px;
}

.rename-controls h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.preview-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
}

.preview-section h3 {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.preview-section .el-button {
  margin-top: 20px;
}
</style>