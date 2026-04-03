<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')

const toolCategories = [
  {
    title: '代码开发工具',
    icon: '💻',
    color: '#1a73e8',
    tools: [
      { name: 'JSON格式化', path: '/code/json-formatter', desc: 'JSON格式化、压缩、验证' },
      { name: '代码格式化', path: '/code/code-formatter', desc: 'JS/CSS/HTML/XML格式化' },
      { name: 'JSON转实体类', path: '/code/json-to-entity', desc: '生成多语言实体类' },
    ],
  },
  {
    title: '加密解密工具',
    icon: '🔒',
    color: '#52c41a',
    tools: [
      { name: 'MD5加密', path: '/crypto/md5', desc: '文本MD5加密' },
      { name: 'Base64编解码', path: '/crypto/base64', desc: 'Base64编码解码' },
      { name: 'URL编解码', path: '/crypto/url', desc: 'URL编码解码' },
    ],
  },
  {
    title: '文本处理工具',
    icon: '📝',
    color: '#fa8c16',
    tools: [
      { name: '文本对比', path: '/text/diff', desc: '两段文本对比' },
      { name: '文本统计', path: '/text/statistics', desc: '字数行数统计' },
    ],
  },
  {
    title: '二维码工具',
    icon: '🔳',
    color: '#722ed1',
    tools: [
      { name: '二维码生成', path: '/qrcode/generator', desc: '生成二维码' },
      { name: '二维码扫描', path: '/qrcode/scanner', desc: '解析二维码' },
    ],
  },
  {
    title: '计算器工具',
    icon: '🧮',
    color: '#eb2f96',
    tools: [
      { name: '科学计算器', path: '/calculator/scientific', desc: '科学函数计算' },
      { name: '单位换算', path: '/calculator/converter', desc: '多种单位换算' },
    ],
  },
  {
    title: '颜色工具',
    icon: '🎨',
    color: '#13c2c2',
    tools: [
      { name: '颜色选择器', path: '/color/picker', desc: 'RGB颜色选择' },
      { name: '颜色转换', path: '/color/converter', desc: '颜色格式转换' },
    ],
  },
  {
    title: '图片处理工具',
    icon: '🖼️',
    color: '#1890ff',
    tools: [
      { name: '图片压缩', path: '/image/compress', desc: 'JPG/PNG/GIF压缩' },
      { name: '图片转Base64', path: '/image/to-base64', desc: '图片编码' },
    ],
  },
  {
    title: 'PDF工具',
    icon: '📄',
    color: '#f5222d',
    tools: [
      { name: 'PDF转Word', path: '/pdf/to-word', desc: 'PDF转Word文档' },
      { name: 'PDF合并', path: '/pdf/merge', desc: '多个PDF合并' },
    ],
  },
  {
    title: '格式转换工具',
    icon: '🔄',
    color: '#faad14',
    tools: [
      { name: 'Excel转换', path: '/format/excel', desc: 'Excel转CSV/JSON' },
      { name: '图片格式转换', path: '/format/image', desc: '图片格式互转' },
      { name: '文档格式转换', path: '/format/document', desc: '文档格式互转' },
    ],
  },
  {
    title: '音视频工具',
    icon: '🎵',
    color: '#a0d911',
    tools: [
      { name: '视频压缩', path: '/media/video-compress', desc: '视频文件压缩' },
      { name: '音频转换', path: '/media/audio-convert', desc: '音频格式转换' },
    ],
  },
]

const filteredCategories = ref(toolCategories)

const handleSearch = () => {
  if (!searchQuery.value) {
    filteredCategories.value = toolCategories
    return
  }
  const query = searchQuery.value.toLowerCase()
  filteredCategories.value = toolCategories
    .map((cat) => ({
      ...cat,
      tools: cat.tools.filter(
        (tool) =>
          tool.name.toLowerCase().includes(query) ||
          tool.desc.toLowerCase().includes(query)
      ),
    }))
    .filter((cat) => cat.tools.length > 0)
}

const navigateToTool = (path: string) => {
  router.push(path)
}
</script>

<template>
  <div class="home">
    <div class="hero-section">
      <h1 class="hero-title">
        <span class="hero-icon">🧰</span>
        全能在线工具箱
      </h1>
      <p class="hero-subtitle">
        100+ 免费实用工具，让工作更高效
      </p>
      <div class="search-container">
        <el-input
          v-model="searchQuery"
          placeholder="搜索工具..."
          size="large"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>

    <div class="tools-grid">
      <div
        v-for="category in filteredCategories"
        :key="category.title"
        class="category-card"
      >
        <div class="category-header" :style="{ borderColor: category.color }">
          <span class="category-icon">{{ category.icon }}</span>
          <h3 class="category-title">{{ category.title }}</h3>
        </div>
        <div class="tools-list">
          <div
            v-for="tool in category.tools"
            :key="tool.name"
            class="tool-item"
            @click="navigateToTool(tool.path)"
          >
            <span class="tool-name">{{ tool.name }}</span>
            <span class="tool-desc">{{ tool.desc }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 1400px;
  margin: 0 auto;
}

.hero-section {
  text-align: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, #1a73e8 0%, #409EFF 100%);
  border-radius: 16px;
  margin-bottom: 30px;
  color: white;
}

.hero-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.hero-icon {
  font-size: 42px;
}

.hero-subtitle {
  font-size: 18px;
  opacity: 0.9;
  margin: 0 0 24px;
}

.search-container {
  max-width: 500px;
  margin: 0 auto;
}

.search-container :deep(.el-input__wrapper) {
  border-radius: 25px;
  padding: 4px 15px;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.category-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.category-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.category-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 3px solid;
  background: #fafafa;
}

.category-icon {
  font-size: 24px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.tools-list {
  padding: 12px;
}

.tool-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.tool-item:hover {
  background: #f5f7fa;
}

.tool-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.tool-desc {
  font-size: 12px;
  color: #909399;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 28px;
  }

  .hero-icon {
    font-size: 32px;
  }

  .tools-grid {
    grid-template-columns: 1fr;
  }
}
</style>
