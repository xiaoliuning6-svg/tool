<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Fold } from '@element-plus/icons-vue'

const emit = defineEmits<{
  toggleSidebar: []
}>()

const route = useRoute()

const getPageTitle = () => {
  const pathMap: Record<string, string> = {
    '/': '首页',
    '/code/json-formatter': 'JSON格式化',
    '/code/code-formatter': '代码格式化',
    '/code/json-to-entity': 'JSON转实体类',
    '/crypto/md5': 'MD5加密',
    '/crypto/base64': 'Base64编解码',
    '/crypto/url': 'URL编解码',
    '/text/diff': '文本对比',
    '/text/statistics': '文本统计',
    '/qrcode/generator': '二维码生成',
    '/qrcode/scanner': '二维码扫描',
    '/calculator/scientific': '科学计算器',
    '/calculator/converter': '单位换算',
    '/color/picker': '颜色选择器',
    '/color/converter': '颜色转换',
    '/image/compress': '图片压缩',
    '/image/to-base64': '图片转Base64',
    '/pdf/to-word': 'PDF转Word',
    '/pdf/merge': 'PDF合并',
    '/format/excel': 'Excel转换',
    '/format/image': '图片格式转换',
    '/format/document': '文档格式转换',
    '/media/video-compress': '视频压缩',
    '/media/audio-convert': '音频转换',
  }
  return pathMap[route.path] || '工具'
}
</script>

<template>
  <header class="header">
    <div class="header-left">
      <button class="menu-toggle" @click="emit('toggleSidebar')">
        <el-icon><Fold /></el-icon>
      </button>
      <h1 class="page-title">{{ getPageTitle() }}</h1>
    </div>
    <div class="header-right">
      <a
        href="https://github.com"
        target="_blank"
        rel="noopener"
        class="github-link"
      >
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path
            fill="currentColor"
            d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"
          />
        </svg>
      </a>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 64px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.3s ease;
}

.menu-toggle:hover {
  background: #f5f7fa;
}

.menu-toggle .el-icon {
  font-size: 20px;
  color: #606266;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.github-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: #606266;
  text-decoration: none;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.github-link:hover {
  background: #f5f7fa;
  color: #1a73e8;
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
  }

  .page-title {
    font-size: 16px;
  }
}
</style>
