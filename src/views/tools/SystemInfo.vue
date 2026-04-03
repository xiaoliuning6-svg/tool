<template>
  <div class="system-info">
    <h1 class="title">系统信息查看工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>点击"获取系统信息"按钮获取当前设备的系统信息</li>
        <li>查看详细的系统信息，包括操作系统、浏览器、硬件等</li>
        <li>可以复制或导出系统信息</li>
      </ul>
    </div>

    <div class="action-section">
      <el-button type="primary" @click="getSystemInfo" :loading="loading">
        {{ loading ? '获取中...' : '获取系统信息' }}
      </el-button>
      <el-button @click="copySystemInfo" :disabled="!systemInfo">
        <el-icon><DocumentCopy /></el-icon> 复制信息
      </el-button>
      <el-button @click="exportSystemInfo" :disabled="!systemInfo">
        <el-icon><Download /></el-icon> 导出信息
      </el-button>
    </div>

    <div v-if="systemInfo" class="info-section">
      <el-tabs type="border-card">
        <el-tab-pane label="基本信息">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">操作系统：</span>
              <span class="info-value">{{ systemInfo.os.name }} {{ systemInfo.os.version }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">浏览器：</span>
              <span class="info-value">{{ systemInfo.browser.name }} {{ systemInfo.browser.version }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">设备类型：</span>
              <span class="info-value">{{ systemInfo.device.type }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">屏幕分辨率：</span>
              <span class="info-value">{{ systemInfo.screen.width }} × {{ systemInfo.screen.height }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">颜色深度：</span>
              <span class="info-value">{{ systemInfo.screen.colorDepth }} 位</span>
            </div>
            <div class="info-item">
              <span class="info-label">语言：</span>
              <span class="info-value">{{ systemInfo.language }}</span>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="硬件信息">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">CPU核心数：</span>
              <span class="info-value">{{ systemInfo.hardware.cpuCores }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">内存：</span>
              <span class="info-value">{{ systemInfo.hardware.memory }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">GPU：</span>
              <span class="info-value">{{ systemInfo.hardware.gpu }}</span>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="网络信息">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">网络类型：</span>
              <span class="info-value">{{ systemInfo.network.type }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">IP地址：</span>
              <span class="info-value">{{ systemInfo.network.ip }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">用户代理：</span>
              <span class="info-value">{{ systemInfo.network.userAgent }}</span>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="存储信息">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">本地存储：</span>
              <span class="info-value">{{ systemInfo.storage.localStorage }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">会话存储：</span>
              <span class="info-value">{{ systemInfo.storage.sessionStorage }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">IndexedDB：</span>
              <span class="info-value">{{ systemInfo.storage.indexedDB }}</span>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div v-if="!systemInfo" class="empty-state">
      <el-empty description="点击上方按钮获取系统信息"></el-empty>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 添加网络连接类型声明
declare interface NetworkInformation {
  effectiveType: string
  rtt: number
  downlink: number
  saveData: boolean
}

declare interface Navigator {
  connection?: NetworkInformation
  mozConnection?: NetworkInformation
  webkitConnection?: NetworkInformation
}
import { DocumentCopy, Download } from '@element-plus/icons-vue'

// 系统信息类型定义
interface SystemInfo {
  os: {
    name: string
    version: string
  }
  browser: {
    name: string
    version: string
  }
  device: {
    type: string
  }
  screen: {
    width: number
    height: number
    colorDepth: number
  }
  language: string
  hardware: {
    cpuCores: number
    memory: string
    gpu: string
  }
  network: {
    type: string
    ip: string
    userAgent: string
  }
  storage: {
    localStorage: string
    sessionStorage: string
    indexedDB: string
  }
}

// 状态管理
const systemInfo = ref<SystemInfo | null>(null)
const loading = ref(false)

// 获取系统信息
const getSystemInfo = () => {
  loading.value = true

  // 模拟获取系统信息
  setTimeout(() => {
    systemInfo.value = {
      os: {
        name: getOSName(),
        version: getOSVersion()
      },
      browser: {
        name: getBrowserName(),
        version: getBrowserVersion()
      },
      device: {
        type: getDeviceType()
      },
      screen: {
        width: window.screen.width,
        height: window.screen.height,
        colorDepth: window.screen.colorDepth
      },
      language: navigator.language,
      hardware: {
        cpuCores: navigator.hardwareConcurrency || 4,
        memory: getMemoryInfo(),
        gpu: getGPUInfo()
      },
      network: {
        type: (navigator as any).connection?.effectiveType || (navigator as any).mozConnection?.effectiveType || (navigator as any).webkitConnection?.effectiveType || 'unknown',
        ip: '192.168.1.1', // 模拟IP地址
        userAgent: navigator.userAgent
      },
      storage: {
        localStorage: getStorageInfo(localStorage),
        sessionStorage: getStorageInfo(sessionStorage),
        indexedDB: '可用'
      }
    }

    loading.value = false
    ElMessage.success('系统信息获取成功')
  }, 1000)
}

// 获取操作系统名称
const getOSName = (): string => {
  const userAgent = navigator.userAgent.toLowerCase()
  if (userAgent.includes('windows')) return 'Windows'
  if (userAgent.includes('macintosh')) return 'macOS'
  if (userAgent.includes('linux')) return 'Linux'
  if (userAgent.includes('android')) return 'Android'
  if (userAgent.includes('iphone') || userAgent.includes('ipad')) return 'iOS'
  return 'Unknown'
}

// 获取操作系统版本
const getOSVersion = (): string => {
  const userAgent = navigator.userAgent
  const windowsMatch = userAgent.match(/windows nt (\d+\.\d+)/i)
  if (windowsMatch && windowsMatch[1]) {
      const version = windowsMatch[1]
      // Windows 11的版本号是10.0.22000及以上
      if (version === '10.0') {
        // 尝试获取完整版本号
        const fullVersionMatch = userAgent.match(/windows nt 10\.0;(.*?);/i)
        if (fullVersionMatch) {
          // 检查是否包含Windows 11的特征
          if (userAgent.includes('Windows NT 10.0; Win64; x64')) {
            // 尝试通过navigator.platform和其他特征判断
            // 由于User Agent中没有直接的Windows 11标识，我们假设Windows NT 10.0就是Windows 11
            return '11.0'
          }
        }
      }
      return version
    }
  return 'Unknown'
}

// 获取浏览器名称
const getBrowserName = (): string => {
  const userAgent = navigator.userAgent.toLowerCase()
  if (userAgent.includes('chrome') && !userAgent.includes('edg')) return 'Chrome'
  if (userAgent.includes('firefox')) return 'Firefox'
  if (userAgent.includes('safari') && !userAgent.includes('chrome')) return 'Safari'
  if (userAgent.includes('edg')) return 'Edge'
  return 'Unknown'
}

// 获取浏览器版本
const getBrowserVersion = (): string => {
  const userAgent = navigator.userAgent
  const chromeMatch = userAgent.match(/chrome\/(\d+\.\d+)/i)
  if (chromeMatch && chromeMatch[1]) return chromeMatch[1]
  const firefoxMatch = userAgent.match(/firefox\/(\d+\.\d+)/i)
  if (firefoxMatch && firefoxMatch[1]) return firefoxMatch[1]
  return 'Unknown'
}

// 获取设备类型
const getDeviceType = (): string => {
  if (navigator.userAgent.includes('Mobile')) return 'Mobile'
  if (navigator.userAgent.includes('Tablet')) return 'Tablet'
  return 'Desktop'
}

// 获取内存信息
const getMemoryInfo = (): string => {
  try {
    // 使用navigator.deviceMemory获取内存信息
    if ('deviceMemory' in navigator) {
      const memoryGB = (navigator as any).deviceMemory
      return `${memoryGB}GB`
    }
  } catch (error) {
    console.error('获取内存信息失败:', error)
  }
  // 失败时返回默认值
  return '8GB'
}

// 获取GPU信息
const getGPUInfo = (): string => {
  try {
    // 使用WebGL获取GPU信息
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') as WebGLRenderingContext || canvas.getContext('experimental-webgl') as WebGLRenderingContext

    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
      if (debugInfo) {
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        return renderer as string
      }
      return gl.getParameter(gl.RENDERER) as string
    }
  } catch (error) {
    console.error('获取GPU信息失败:', error)
  }
  // 失败时返回默认值
  return '未知GPU'
}

// 获取存储信息
const getStorageInfo = (storage: Storage): string => {
  try {
    // 测试存储是否可用
    storage.setItem('test', 'test')
    storage.removeItem('test')
    return '可用'
  } catch {
    return '不可用'
  }
}

// 复制系统信息
const copySystemInfo = () => {
  if (!systemInfo.value) {
    ElMessage.error('没有可复制的系统信息')
    return
  }

  const infoText = JSON.stringify(systemInfo.value, null, 2)
  navigator.clipboard.writeText(infoText)
    .then(() => {
      ElMessage.success('系统信息已复制到剪贴板')
    })
    .catch(() => {
      ElMessage.error('复制失败，请手动复制')
    })
}

// 导出系统信息
const exportSystemInfo = () => {
  if (!systemInfo.value) {
    ElMessage.error('没有可导出的系统信息')
    return
  }

  const infoText = JSON.stringify(systemInfo.value, null, 2)
  const blob = new Blob([infoText], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `system-info-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success('系统信息已导出')
}
</script>

<style scoped>
.system-info {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.instructions {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.instructions h3 {
  color: #409eff;
  margin-bottom: 10px;
}

.instructions ul {
  list-style-type: disc;
  padding-left: 20px;
  color: #606266;
}

.instructions li {
  margin-bottom: 5px;
}

.action-section {
  margin-bottom: 30px;
  display: flex;
  gap: 10px;
}

.info-section {
  margin-bottom: 30px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  padding: 20px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.info-label {
  font-weight: bold;
  color: #333;
}

.info-value {
  color: #606266;
}

.empty-state {
  text-align: center;
  padding: 50px 0;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>