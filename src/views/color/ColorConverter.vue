<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const inputColor = ref('#1A73E8')
const inputType = ref<'hex' | 'rgb' | 'hsl'>('hex')

const parseColor = () => {
  const color = inputColor.value.trim()

  try {
    switch (inputType.value) {
      case 'hex':
        return parseHex(color)
      case 'rgb':
        return parseRgb(color)
      case 'hsl':
        return parseHsl(color)
    }
  } catch {
    return null
  }
}

const parseHex = (hex: string) => {
  const clean = hex.replace('#', '')
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  }
}

const parseRgb = (rgb: string) => {
  const match = rgb.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+)?\s*\)/)
  if (!match) return null

  return {
    r: parseInt(match[1] || '0'),
    g: parseInt(match[2] || '0'),
    b: parseInt(match[3] || '0'),
  }
}

const parseHsl = (hsl: string) => {
  const match = hsl.match(/hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*[\d.]+)?\s*\)/)
  if (!match) return null

  const h = parseInt(match[1] || '0') / 360
  const s = parseInt(match[2] || '0') / 100
  const l = parseInt(match[3] || '0') / 100

  let r, g, b

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

const rgbToHex = (r: number, g: number, b: number) => {
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0, s = 0, l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`
}

const rgbToCmyk = (r: number, g: number, b: number) => {
  let c = 1 - (r / 255)
  let m = 1 - (g / 255)
  let y = 1 - (b / 255)
  const k = Math.min(c, m, y)

  if (k === 1) {
    return 'cmyk(0%, 0%, 0%, 100%)'
  }

  c = (c - k) / (1 - k)
  m = (m - k) / (1 - k)
  y = (y - k) / (1 - k)

  return `cmyk(${Math.round(c * 100)}%, ${Math.round(m * 100)}%, ${Math.round(y * 100)}%, ${Math.round(k * 100)}%)`
}

const conversions = computed(() => {
  const rgb = parseColor()
  if (!rgb) return null

  return {
    hex: rgbToHex(rgb.r, rgb.g, rgb.b),
    rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    hsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
    cmyk: rgbToCmyk(rgb.r, rgb.g, rgb.b),
    preview: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
  }
})

const copyColor = async (color: string) => {
  try {
    await navigator.clipboard.writeText(color)
    ElMessage.success(`已复制 ${color}`)
  } catch {
    ElMessage.error('复制失败')
  }
}

const loadExample = () => {
  const examples = {
    hex: '#1A73E8',
    rgb: 'rgb(26, 115, 232)',
    hsl: 'hsl(217, 91%, 51%)',
  }
  inputColor.value = examples[inputType.value]
}
</script>

<template>
  <div class="color-converter">
    <div class="toolbar">
      <el-radio-group v-model="inputType">
        <el-radio-button label="hex">HEX</el-radio-button>
        <el-radio-button label="rgb">RGB</el-radio-button>
        <el-radio-button label="hsl">HSL</el-radio-button>
      </el-radio-group>

      <el-button @click="loadExample">
        <el-icon><Document /></el-icon>
        示例
      </el-button>
    </div>

    <div class="input-section">
      <el-input
        v-model="inputColor"
        :placeholder="inputType === 'hex' ? '输入HEX颜色 (如: #1A73E8)' : inputType === 'rgb' ? '输入RGB颜色 (如: rgb(26, 115, 232))' : '输入HSL颜色 (如: hsl(217, 91%, 51%))'"
        size="large"
      />
    </div>

    <div v-if="conversions" class="results-section">
      <div class="preview-box" :style="{ backgroundColor: conversions.preview }">
        <span class="preview-text">颜色预览</span>
      </div>

      <div class="conversions-list">
        <div class="conversion-item" @click="copyColor(conversions.hex)">
          <span class="conversion-label">HEX</span>
          <span class="conversion-value">{{ conversions.hex }}</span>
          <el-icon class="copy-icon"><CopyDocument /></el-icon>
        </div>

        <div class="conversion-item" @click="copyColor(conversions.rgb)">
          <span class="conversion-label">RGB</span>
          <span class="conversion-value">{{ conversions.rgb }}</span>
          <el-icon class="copy-icon"><CopyDocument /></el-icon>
        </div>

        <div class="conversion-item" @click="copyColor(conversions.hsl)">
          <span class="conversion-label">HSL</span>
          <span class="conversion-value">{{ conversions.hsl }}</span>
          <el-icon class="copy-icon"><CopyDocument /></el-icon>
        </div>

        <div class="conversion-item" @click="copyColor(conversions.cmyk)">
          <span class="conversion-label">CMYK</span>
          <span class="conversion-value">{{ conversions.cmyk }}</span>
          <el-icon class="copy-icon"><CopyDocument /></el-icon>
        </div>
      </div>
    </div>

    <div v-else-if="inputColor" class="error-message">
      <el-icon><Warning /></el-icon>
      <span>无效的颜色格式</span>
    </div>
  </div>
</template>

<style scoped>
.color-converter {
  max-width: 600px;
  margin: 0 auto;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.input-section {
  margin-bottom: 24px;
}

.results-section {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.preview-box {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-text {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

.conversions-list {
  padding: 16px;
}

.conversion-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  margin-bottom: 8px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.conversion-item:last-child {
  margin-bottom: 0;
}

.conversion-item:hover {
  background: #e4e7ed;
}

.conversion-label {
  width: 60px;
  font-size: 13px;
  font-weight: 600;
  color: #909399;
}

.conversion-value {
  flex: 1;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  color: #303133;
}

.copy-icon {
  color: #909399;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.conversion-item:hover .copy-icon {
  opacity: 1;
}

.error-message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px;
  color: #f56c6c;
  background: #fef0f0;
  border-radius: 12px;
}
</style>
