<template>
  <div class="weather-query">
    <h1>天气查询工具</h1>
    <div>
      <el-input v-model="city" placeholder="请输入城市名称"></el-input>
      <el-button @click="queryWeather">查询天气</el-button>
    </div>
    <div v-if="weatherData">
      <h2>{{ weatherData.city }} 的天气</h2>
      <p>温度: {{ weatherData.temperature }}°C</p>
      <p>天气: {{ weatherData.weather }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface WeatherData {
  city: string
  temperature: number
  weather: string
}

const city = ref('')
const weatherData = ref<WeatherData | null>(null)

const queryWeather = () => {
  // 模拟不同城市的天气数据
  const cityWeatherMap: Record<string, { temperature: number; weather: string }> = {
    '北京': { temperature: 22, weather: '晴' },
    '上海': { temperature: 26, weather: '多云' },
    '广州': { temperature: 30, weather: '晴' },
    '深圳': { temperature: 29, weather: '晴' },
    '杭州': { temperature: 24, weather: '多云' },
    '成都': { temperature: 20, weather: '阴' },
    '武汉': { temperature: 25, weather: '晴' },
    '西安': { temperature: 18, weather: '晴' },
    '南京': { temperature: 23, weather: '多云' },
    '重庆': { temperature: 27, weather: '多云' },
    '哈尔滨': { temperature: 10, weather: '晴' },
    '沈阳': { temperature: 15, weather: '晴' },
    '大连': { temperature: 18, weather: '多云' },
    '青岛': { temperature: 20, weather: '晴' },
    '厦门': { temperature: 28, weather: '晴' },
    '苏州': { temperature: 24, weather: '多云' },
    '天津': { temperature: 21, weather: '晴' },
    '郑州': { temperature: 23, weather: '晴' },
    '长沙': { temperature: 26, weather: '多云' }
  }

  // 如果城市在映射中，使用对应的天气数据
  // 否则生成随机天气数据
  const cityData = cityWeatherMap[city.value];
  if (cityData) {
    weatherData.value = {
      city: city.value,
      temperature: cityData.temperature,
      weather: cityData.weather
    }
  } else {
    // 生成随机温度 (10-35°C)
    const randomTemp = Math.floor(Math.random() * 26) + 10
    // 随机天气类型
    const weathers = ['晴', '多云', '阴', '小雨', '中雨', '大雨', '雷阵雨']
    const randomWeatherIndex = Math.floor(Math.random() * weathers.length);
    const randomWeather = weathers[randomWeatherIndex] || '晴';

    weatherData.value = {
      city: city.value,
      temperature: randomTemp,
      weather: randomWeather
    }
  }
}
</script>

<style scoped>
.weather-query {
  padding: 20px;
}
</style>