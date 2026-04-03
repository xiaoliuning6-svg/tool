<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const red = ref(26)
const green = ref(115)
const blue = ref(232)
const alpha = ref(100)

const hex = computed(() => {
  const r = red.value.toString(16).padStart(2, '0')
  const g = green.value.toString(16).padStart(2, '0')
  const b = blue.value.toString(16).padStart(2, '0')
  return `#${r}${g}${b}`.toUpperCase()
})

const rgb = computed(() => {
  return `rgb(${red.value}, ${green.value}, ${blue.value})`
})

const rgba = computed(() => {
  return `rgba(${red.value}, ${green.value}, ${blue.value}, ${alpha.value / 100})`
})

const hsl = computed(() => {
  const r = red.value / 255
  const g = green.value / 255
  const b = blue.value / 255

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
})

const previewStyle = computed(() => ({
  backgroundColor: rgba.value,
}))

const copyColor = async (color: string) => {
  try {
    await navigator.clipboard.writeText(color)
    ElMessage.success(`已复制 ${color}`)
  } catch {
    ElMessage.error('复制失败')
  }
}

const handleHexInput = (value: string) => {
  const hex = value.replace('#', '')
  if (hex.length === 6 && /^[0-9A-Fa-f]{6}$/.test(hex)) {
    red.value = parseInt(hex.substring(0, 2), 16)
    green.value = parseInt(hex.substring(2, 4), 16)
    blue.value = parseInt(hex.substring(4, 6), 16)
  }
}

const randomColor = () => {
  red.value = Math.floor(Math.random() * 256)
  green.value = Math.floor(Math.random() * 256)
  blue.value = Math.floor(Math.random() * 256)
}
</script>

<template>
  <div class="color-picker">
    <div class="toolbar">
      <el-button @click="randomColor">
        <el-icon><Refresh /></el-icon>
        随机颜色
      </el-button>
    </div>

    <div class="main-content">
      <div class="sliders-panel">
        <h3 class="panel-title">🎚️ RGB 滑块</h3>

        <div class="slider-group">
          <label class="slider-label">
            <span>Red</span>
            <span class="slider-value">{{ red }}</span>
          </label>
          <el-slider v-model="red" :max="255" :show-tooltip="false" />
        </div>

        <div class="slider-group">
          <label class="slider-label">
            <span>Green</span>
            <span class="slider-value">{{ green }}</span>
          </label>
          <el-slider v-model="green" :max="255" :show-tooltip="false" />
        </div>

        <div class="slider-group">
          <label class="slider-label">
            <span>Blue</span>
            <span class="slider-value">{{ blue }}</span>
          </label>
          <el-slider v-model="blue" :max="255" :show-tooltip="false" />
        </div>

        <div class="slider-group">
          <label class="slider-label">
            <span>Alpha</span>
            <span class="slider-value">{{ alpha }}%</span>
          </label>
          <el-slider v-model="alpha" :max="100" :show-tooltip="false" />
        </div>

        <div class="hex-input">
          <label>HEX</label>
          <el-input
            :model-value="hex"
            @update:model-value="handleHexInput"
            maxlength="7"
          />
        </div>
      </div>

      <div class="preview-panel">
        <h3 class="panel-title">👁️ 预览</h3>
        <div class="color-preview" :style="previewStyle">
          <span class="preview-text" :style="{ color: (red + green + blue) / 3 > 128 ? '#000' : '#fff' }">
            {{ hex }}
          </span>
        </div>

        <div class="color-values">
          <div class="value-item" @click="copyColor(hex)">
            <span class="value-label">HEX</span>
            <span class="value-text">{{ hex }}</span>
            <el-icon class="copy-icon"><CopyDocument /></el-icon>
          </div>
          <div class="value-item" @click="copyColor(rgb)">
            <span class="value-label">RGB</span>
            <span class="value-text">{{ rgb }}</span>
            <el-icon class="copy-icon"><CopyDocument /></el-icon>
          </div>
          <div class="value-item" @click="copyColor(rgba)">
            <span class="value-label">RGBA</span>
            <span class="value-text">{{ rgba }}</span>
            <el-icon class="copy-icon"><CopyDocument /></el-icon>
          </div>
          <div class="value-item" @click="copyColor(hsl)">
            <span class="value-label">HSL</span>
            <span class="value-text">{{ hsl }}</span>
            <el-icon class="copy-icon"><CopyDocument /></el-icon>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.color-picker {
  max-width: 900px;
  margin: 0 auto;
}

.toolbar {
  margin-bottom: 20px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.sliders-panel,
.preview-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.panel-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 20px;
}

.slider-group {
  margin-bottom: 20px;
}

.slider-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.slider-value {
  font-weight: 600;
  color: #303133;
}

.hex-input {
  margin-top: 24px;
}

.hex-input label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.color-preview {
  height: 150px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.1);
}

.preview-text {
  font-size: 24px;
  font-weight: 600;
  font-family: 'Consolas', 'Monaco', monospace;
}

.color-values {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.value-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.value-item:hover {
  background: #e4e7ed;
}

.value-label {
  width: 60px;
  font-size: 13px;
  font-weight: 600;
  color: #909399;
}

.value-text {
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

.value-item:hover .copy-icon {
  opacity: 1;
}

@media (max-width: 768px) {
  .main-content {
    grid-template-columns: 1fr;
  }
}
</style>
