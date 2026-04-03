<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps<{
  isCollapsed: boolean
}>()

const route = useRoute()
const searchQuery = ref('')
const expandedGroups = ref<string[]>(['代码开发', '加密解密', '文本处理', '网络工具', '二维码工具', '计算器', '颜色工具', '图片处理', 'PDF工具', '格式转换', '音视频工具', '系统工具'])

// 定义菜单数据结构，区分一级分类和二级工具
type ToolItem = {
  name: string
  path: string
  icon: string
  desc?: string
}

type MenuCategory = {
  title: string
  icon: string
  color: string
  items: ToolItem[]
}

const menuCategories: MenuCategory[] = [
  {
    title: '代码开发',
    icon: '💻',
    color: '#1a73e8',
    items: [
      { name: 'JSON格式化', path: '/code/json-formatter', icon: '📋', desc: '格式化/压缩/验证' },
      { name: '代码格式化', path: '/code/code-formatter', icon: '📝', desc: 'JS/CSS/HTML/XML' },
      { name: 'JSON转实体类', path: '/code/json-to-entity', icon: '🔧', desc: '多语言生成' },
      { name: '正则表达式测试器', path: '/code/regex-tester', icon: '🔍', desc: '正则测试/替换' },
      { name: '时间戳转换', path: '/code/timestamp-converter', icon: '⏰', desc: '时间戳与日期互转' },
      { name: 'UUID生成器', path: '/code/uuid-generator', icon: '🎲', desc: '生成UUID' },
      { name: '随机密码生成器', path: '/code/password-generator', icon: '🔐', desc: '生成安全密码' },
      { name: '代码混淆', path: '/code/code-obfuscator', icon: '🔒', desc: '混淆JavaScript代码' },
      { name: '代码反混淆', path: '/code/code-deobfuscator', icon: '🔓', desc: '反混淆JavaScript代码' },
      { name: 'Markdown转HTML', path: '/code/markdown-to-html', icon: '📄', desc: 'Markdown转HTML' },
    ],
  },
  { title: '加密解密',
    icon: '🔒',
    color: '#52c41a',
    items: [
      { name: 'MD5加密', path: '/crypto/md5', icon: '🔐', desc: '32/16位加密' },
      { name: 'SHA加密', path: '/crypto/sha', icon: '🔐', desc: 'SHA-1/256/512' },
      { name: 'Base64编解码', path: '/crypto/base64', icon: '🔑', desc: '编码解码' },
      { name: 'URL编解码', path: '/crypto/url', icon: '🔗', desc: 'URL编码解码' },
      { name: 'AES加密解密', path: '/crypto/base64', icon: '🔐', desc: '对称加密' },
      { name: 'RSA加密解密', path: '/crypto/rsa-key-generator', icon: '🔐', desc: '非对称加密' },
      { name: '哈希计算器', path: '/crypto/sha', icon: '🔗', desc: '多种哈希算法' },
      { name: '数字签名验证', path: '/crypto/digital-signature', icon: '✍️', desc: '签名验证' },
      { name: '文件加密', path: '/crypto/file-encrypt', icon: '🔒', desc: '文件加密' },
      { name: 'HTTPS证书检查', path: '/crypto/https-checker', icon: '🔐', desc: '证书验证' },
      { name: '密码强度检测', path: '/crypto/password-strength', icon: '🛡️', desc: '密码强度' },
      { name: 'RSA密钥生成', path: '/crypto/rsa-key-generator', icon: '🔑', desc: '生成密钥' },
    ],
  },
  { title: '文本处理',
    icon: '📝',
    color: '#fa8c16',
    items: [
      { name: '文本对比', path: '/text/diff', icon: '📊', desc: '差异对比' },
      { name: '文本统计', path: '/text/statistics', icon: '📈', desc: '字数统计' },
      { name: '文本去重', path: '/text/deduplicate', icon: '🔍', desc: '去除重复内容' },
      { name: '文本替换', path: '/text/replace', icon: '🔄', desc: '批量替换文本' },
      { name: '文本分割', path: '/text/split', icon: '✂️', desc: '按规则分割文本' },
      { name: '文本提取', path: '/text/extract', icon: '📋', desc: '提取指定内容' },
      { name: '文本格式化', path: '/text/format', icon: '✨', desc: '格式化文本' },
      { name: '文本编码转换', path: '/text/encoding', icon: '🔤', desc: '编码间转换' },
      { name: '关键词提取', path: '/text/keyword-extractor', icon: '🔍', desc: '提取关键词' },
      { name: '情感分析', path: '/text/sentiment-analyzer', icon: '😊', desc: '情感分析' },
      { name: '语音转文本', path: '/text/speech-to-text', icon: '🎤', desc: '语音转文本' },
      { name: '文本纠错', path: '/text/corrector', icon: '✏️', desc: '文本纠错' },
      { name: '文本摘要', path: '/text/summarizer', icon: '📝', desc: '文本摘要' },
      { name: '文本转语音', path: '/text/text-to-speech', icon: '🔊', desc: '文本转语音' },
      { name: '文本翻译', path: '/text/translator', icon: '🌐', desc: '文本翻译' },
    ],
  },
  {
    title: '网络工具',
    icon: '🌐',
    color: '#1890ff',
    items: [
      { name: 'IP查询', path: '/network/ip-lookup', icon: '📍', desc: '查询IP地址信息' },
      { name: '域名查询', path: '/network/domain-lookup', icon: '🔍', desc: '查询域名信息' },
      { name: '端口扫描', path: '/network/port-scanner', icon: '🔌', desc: '扫描开放端口' },
      { name: 'Ping测试', path: '/network/ping', icon: '📡', desc: '测试网络连接' },
      { name: 'DNS查询', path: '/network/dns-lookup', icon: '🌐', desc: '查询DNS记录' },
      { name: 'URL缩短', path: '/network/url-shortener', icon: '🔗', desc: '缩短长URL' },
      { name: '网站速度测试', path: '/network/speed-test', icon: '⚡', desc: '测试加载速度' },
      { name: 'HTTP状态检测', path: '/network/http-status', icon: '✅', desc: '检测HTTP状态' },
      { name: 'API测试', path: '/network/api-tester', icon: '🔧', desc: '测试API接口' },
      { name: '网络监控', path: '/network/network-monitor', icon: '📊', desc: '监控网络状态' },
    ],
  },
  {
    title: '二维码工具',
    icon: '🔳',
    color: '#722ed1',
    items: [
      { name: '二维码生成', path: '/qrcode/generator', icon: '➕', desc: '生成二维码' },
      { name: '二维码扫描', path: '/qrcode/scanner', icon: '📷', desc: '解析二维码' },
    ],
  },
  { title: '计算器',
    icon: '🧮',
    color: '#eb2f96',
    items: [
      { name: '科学计算器', path: '/calculator/scientific', icon: '🔢', desc: '科学函数' },
      { name: '单位换算', path: '/calculator/converter', icon: '📏', desc: '多单位换算' },
      { name: 'BMI计算器', path: '/calculator/bmi', icon: '🏥', desc: '身体质量指数' },
      { name: '复利计算器', path: '/calculator/compound-interest', icon: '📈', desc: '复利计算' },
      { name: '汇率计算器', path: '/calculator/currency', icon: '💱', desc: '货币汇率' },
      { name: '房贷计算器', path: '/calculator/mortgage', icon: '🏠', desc: '房贷计算' },
      { name: '个税计算器', path: '/calculator/tax', icon: '💰', desc: '个人所得税' },
    ],
  },
  {
    title: '颜色工具',
    icon: '🎨',
    color: '#13c2c2',
    items: [
      { name: '颜色选择器', path: '/color/picker', icon: '🎯', desc: 'RGB选择' },
      { name: '颜色转换', path: '/color/converter', icon: '🔄', desc: '格式转换' },
    ],
  },
  { title: '图片处理',
    icon: '🖼️',
    color: '#1890ff',
    items: [
      { name: '图片压缩', path: '/image/compress', icon: '📉', desc: 'JPG/PNG压缩' },
      { name: '图片转Base64', path: '/image/to-base64', icon: '💾', desc: 'Base64编码' },
      { name: '图片批量转换', path: '/image/batch-convert', icon: '🔄', desc: '批量转换' },
      { name: '图片拼图', path: '/image/collage', icon: '🧩', desc: '图片拼图' },
      { name: '图片裁剪', path: '/image/crop', icon: '✂️', desc: '裁剪图片' },
      { name: '图片滤镜', path: '/image/filter', icon: '🎨', desc: '图片滤镜' },
      { name: '图片文字识别', path: '/image/ocr', icon: '🔍', desc: 'OCR识别' },
      { name: '图片批量重命名', path: '/image/rename', icon: '📝', desc: '批量重命名' },
      { name: '图片旋转', path: '/image/rotate', icon: '🔄', desc: '旋转图片' },
      { name: '图片添加水印', path: '/image/watermark', icon: '🖊️', desc: '添加水印' },
    ],
  },
  { title: 'PDF工具',
    icon: '📄',
    color: '#f5222d',
    items: [
      { name: 'PDF转Word', path: '/pdf/to-word', icon: '📃', desc: 'PDF转Word' },
      { name: 'PDF合并', path: '/pdf/merge', icon: '➕', desc: '合并PDF' },
      { name: 'PDF压缩', path: '/pdf/compress', icon: '📉', desc: '压缩PDF' },
      { name: 'PDF解密', path: '/pdf/decrypt', icon: '🔓', desc: '解密PDF' },
      { name: 'PDF加密', path: '/pdf/encrypt', icon: '🔒', desc: '加密PDF' },
      { name: 'PDF分割', path: '/pdf/split', icon: '✂️', desc: '分割PDF' },
      { name: 'PDF添加水印', path: '/pdf/watermark', icon: '🖊️', desc: '添加水印' },
    ],
  },
  { title: '格式转换',
    icon: '🔄',
    color: '#faad14',
    items: [
      { name: 'Excel转换', path: '/format/excel', icon: '📊', desc: '转CSV/JSON' },
      { name: '图片格式转换', path: '/format/image', icon: '🖼️', desc: '格式互转' },
      { name: '文档格式转换', path: '/format/document', icon: '📄', desc: '文档互转' },
      { name: 'CAD格式转换', path: '/format/cad', icon: '📐', desc: 'CAD格式' },
      { name: '电子书格式转换', path: '/format/ebook', icon: '📚', desc: '电子书格式' },
      { name: '3D模型格式转换', path: '/format/model', icon: '🔧', desc: '3D模型格式' },
    ],
  },
  { title: '音视频工具',
    icon: '🎵',
    color: '#a0d911',
    items: [
      { name: '视频压缩', path: '/media/video-compress', icon: '🎬', desc: '视频压缩' },
      { name: '音频转换', path: '/media/audio-convert', icon: '🎧', desc: '格式转换' },
      { name: '音频剪辑', path: '/media/audio-editor', icon: '✂️', desc: '剪辑音频' },
      { name: '音频提取', path: '/media/audio-extractor', icon: '🎵', desc: '提取音频' },
      { name: '音频格式转换', path: '/media/audio-format-convert', icon: '🔄', desc: '格式转换' },
      { name: 'GIF制作', path: '/media/gif-maker', icon: '🎞️', desc: '制作GIF' },
      { name: '视频剪辑', path: '/media/video-editor', icon: '🎬', desc: '剪辑视频' },
      { name: '视频格式转换', path: '/media/video-format-convert', icon: '🔄', desc: '格式转换' },
      { name: '视频提取帧', path: '/media/video-frame-extractor', icon: '🖼️', desc: '提取帧' },
    ],
  },
  { title: '系统工具',
    icon: '⚙️',
    color: '#722ed1',
    items: [
      { name: 'API文档生成', path: '/tools/api-doc-generator', icon: '📄', desc: '生成API文档' },
      { name: '数据库设计', path: '/tools/database-designer', icon: '🗄️', desc: '数据库设计' },
      { name: '依赖分析', path: '/tools/dependency-analyzer', icon: '🔗', desc: '依赖分析' },
      { name: '磁盘空间分析', path: '/tools/disk-analyzer', icon: '💾', desc: '磁盘分析' },
      { name: '文件哈希计算', path: '/tools/file-hash', icon: '🔗', desc: '哈希计算' },
      { name: '网络连接监控', path: '/tools/network-connection', icon: '🌐', desc: '网络监控' },
      { name: '性能测试', path: '/tools/performance-tester', icon: '⚡', desc: '性能测试' },
      { name: '进程管理器', path: '/tools/process-manager', icon: '⚙️', desc: '进程管理' },
      { name: '代码仓库分析', path: '/tools/repo-analyzer', icon: '📁', desc: '仓库分析' },
      { name: '股票查询', path: '/tools/stock-query', icon: '📈', desc: '股票查询' },
      { name: '系统信息查看', path: '/tools/system-info', icon: '💻', desc: '系统信息' },
      { name: '时区转换', path: '/tools/timezone-converter', icon: '🌍', desc: '时区转换' },
      { name: '天气查询', path: '/tools/weather-query', icon: '🌤️', desc: '天气查询' },
    ],
  },
]

const filteredCategories = computed(() => {
  if (!searchQuery.value) return menuCategories
  const query = searchQuery.value.toLowerCase()
  return menuCategories
    .map((category) => ({
      ...category,
      items: category.items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.desc?.toLowerCase().includes(query) ||
          category.title.toLowerCase().includes(query)
      ),
    }))
    .filter((category) => category.items.length > 0)
})

const isActive = (path: string) => route.path === path

const isGroupExpanded = (title: string) => expandedGroups.value.includes(title)

const toggleGroup = (title: string) => {
  if (isGroupExpanded(title)) {
    expandedGroups.value = expandedGroups.value.filter(t => t !== title)
  } else {
    expandedGroups.value.push(title)
  }
}

const isInGroup = (category: MenuCategory) => {
  return category.items.some(item => isActive(item.path))
}
</script>

<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <router-link to="/" class="logo">
        <span class="logo-icon">🧰</span>
        <span v-if="!isCollapsed" class="logo-text">全能工具箱</span>
      </router-link>
    </div>

    <div v-if="!isCollapsed" class="search-box">
      <el-input
        v-model="searchQuery"
        placeholder="搜索工具..."
        prefix-icon="Search"
        clearable
      />
    </div>

    <nav class="sidebar-nav">
      <!-- 首页快捷入口 -->
      <div class="nav-section">
        <router-link
          to="/"
          class="home-link"
          :class="{ active: route.path === '/' }"
        >
          <span class="home-icon">🏠</span>
          <span v-if="!isCollapsed" class="home-text">首页</span>
        </router-link>
      </div>

      <!-- 分隔线 -->
      <div v-if="!isCollapsed" class="nav-divider">
        <span>工具分类</span>
      </div>

      <!-- 工具分类列表 -->
      <div
        v-for="category in filteredCategories"
        :key="category.title"
        class="menu-category"
        :class="{
          'has-active': isInGroup(category),
          'is-expanded': isGroupExpanded(category.title) || searchQuery
        }"
      >
        <!-- 分类标题（可点击展开/收起） -->
        <div
          v-if="!isCollapsed"
          class="category-header"
          :style="{ '--category-color': category.color }"
          @click="toggleGroup(category.title)"
        >
          <div class="category-title-wrapper">
            <span class="category-icon">{{ category.icon }}</span>
            <span class="category-title">{{ category.title }}</span>
            <span class="category-count">{{ category.items.length }}</span>
          </div>
          <el-icon class="expand-icon">
            <ArrowDown v-if="isGroupExpanded(category.title) || searchQuery" />
            <ArrowRight v-else />
          </el-icon>
        </div>

        <!-- 分类下的工具列表 -->
        <transition
          name="slide"
        >
          <ul
            v-show="isCollapsed || isGroupExpanded(category.title) || searchQuery"
            class="tool-list"
          >
            <li
              v-for="item in category.items"
              :key="item.path"
              class="tool-item-wrapper"
            >
              <router-link
                :to="item.path"
                class="tool-item"
                :class="{ active: isActive(item.path) }"
                :title="isCollapsed ? item.name : ''"
              >
                <span class="tool-icon">{{ item.icon }}</span>
                <div v-if="!isCollapsed" class="tool-info">
                  <span class="tool-name">{{ item.name }}</span>
                  <span class="tool-desc">{{ item.desc }}</span>
                </div>
              </router-link>
            </li>
          </ul>
        </transition>
      </div>
    </nav>

    <!-- 底部信息 -->
    <div v-if="!isCollapsed" class="sidebar-footer">
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 300px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  z-index: 1000;
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar.collapsed {
  width: 70px;
}

/* 头部样式 */
.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: white;
  font-weight: 600;
  font-size: 18px;
}

.logo-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.logo-text {
  white-space: nowrap;
}

/* 搜索框 */
.search-box {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.search-box :deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 导航区域 */
.sidebar-nav {
  flex: 1;
  padding: 12px 0;
  overflow-y: auto;
}

/* 首页链接 */
.nav-section {
  padding: 0 12px;
  margin-bottom: 8px;
}

.home-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #64748b;
  text-decoration: none;
  border-radius: 10px;
  transition: all 0.3s ease;
  margin: 0 8px;
}

.home-link:hover {
  background: #f1f5f9;
  color: #1a73e8;
}

.home-link.active {
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
}

.home-icon {
  font-size: 20px;
  width: 24px;
  text-align: center;
}

.home-text {
  font-size: 14px;
  font-weight: 500;
}

/* 分隔线 */
.nav-divider {
  display: flex;
  align-items: center;
  padding: 16px 20px 8px;
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.nav-divider::before,
.nav-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}

.nav-divider span {
  padding: 0 12px;
}

/* 分类容器 */
.menu-category {
  margin-bottom: 4px;
}

.menu-category.has-active .category-header {
  background: #eff6ff;
  color: #1a73e8;
}

/* 分类标题 */
.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  margin: 0 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.category-header:hover {
  background: #f1f5f9;
}

.category-header:hover .category-title {
  color: var(--category-color, #1a73e8);
}

.category-title-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.category-icon {
  font-size: 18px;
  width: 24px;
  text-align: center;
}

.category-title {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  transition: color 0.3s ease;
}

.category-count {
  font-size: 11px;
  font-weight: 500;
  color: #94a3b8;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: auto;
}

.expand-icon {
  font-size: 14px;
  color: #94a3b8;
  transition: transform 0.3s ease;
}

.menu-category.is-expanded .expand-icon {
  transform: rotate(0deg);
}

/* 工具列表 */
.tool-list {
  list-style: none;
  padding: 4px 0;
  margin: 0;
  overflow: hidden;
}

.tool-item-wrapper {
  position: relative;
}

.tool-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px 10px 52px;
  margin: 2px 12px;
  color: #64748b;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.25s ease;
  position: relative;
}

.tool-item::before {
  content: '';
  position: absolute;
  left: 36px;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 4px;
  background: #cbd5e1;
  border-radius: 50%;
  transition: all 0.25s ease;
}

.tool-item:hover {
  background: #f8fafc;
  color: #1a73e8;
}

.tool-item:hover::before {
  background: #1a73e8;
  transform: translateY(-50%) scale(1.5);
}

.tool-item.active {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  color: #1a73e8;
  font-weight: 500;
}

.tool-item.active::before {
  background: #1a73e8;
  width: 6px;
  height: 6px;
}

.tool-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
  flex-shrink: 0;
}

.tool-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.tool-name {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tool-desc {
  font-size: 11px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tool-item:hover .tool-desc {
  color: #60a5fa;
}

.tool-item.active .tool-desc {
  color: #3b82f6;
}

/* 底部信息 */
.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}

.footer-stats {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
}

.stats-number {
  font-size: 20px;
  font-weight: 700;
  color: #1a73e8;
}

.stats-label {
  font-size: 12px;
  color: #64748b;
}

/* 折叠状态样式 */
.sidebar.collapsed .home-link {
  justify-content: center;
  padding: 15px;
  margin: 0 8px;
}

.sidebar.collapsed .tool-item {
  justify-content: center;
  padding: 15px;
  margin: 4px 8px;
}

.sidebar.collapsed .tool-item::before {
  display: none;
}

.sidebar.collapsed .tool-icon {
  font-size: 22px;
  width: auto;
}

/* 展开/收起动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  opacity: 1;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  padding: 0;
}

/* 滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
    width: 300px;
  }

  .sidebar.collapsed {
    transform: translateX(0);
  }
}
</style>
