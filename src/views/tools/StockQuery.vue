<template>
  <div class="stock-query">
    <h1 class="title">股票查询工具</h1>
    <div class="instructions">
      <h3>使用说明</h3>
      <ul>
        <li>输入股票代码或选择热门股票</li>
        <li>点击"查询股票"按钮获取股票信息</li>
        <li>查看股票基本信息、实时价格和历史走势</li>
        <li>可以切换不同时间周期的K线图</li>
        <li>支持全球主要股票市场的股票查询</li>
      </ul>
    </div>
    
    <div class="stock-form">
      <el-form :model="stockForm" label-width="80px" class="stock-input-form">
        <el-form-item label="股票代码">
          <el-input
            v-model="stockForm.symbol"
            placeholder="请输入股票代码"
            clearable
          >
            <template #prefix>
              <el-icon><DataAnalysis /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="热门股票">
          <div class="hot-stocks">
            <el-button
              v-for="stock in hotStocks"
              :key="stock.symbol"
              size="small"
              @click="selectStock(stock)"
              :type="stockForm.symbol === stock.symbol ? 'primary' : 'default'"
            >
              {{ stock.name }} ({{ stock.symbol }})
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="时间周期">
          <el-select v-model="stockForm.timePeriod" placeholder="请选择时间周期">
            <el-option label="日K" value="1d" />
            <el-option label="周K" value="1w" />
            <el-option label="月K" value="1m" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <div class="action-section">
        <el-button type="primary" @click="queryStock" :loading="loading">
          {{ loading ? '查询中...' : '查询股票' }}
        </el-button>
        <el-button @click="resetForm">
          重置
        </el-button>
      </div>
    </div>
    
    <div v-if="stockData" class="stock-results">
      <div class="stock-info">
        <el-card shadow="hover" class="stock-info-card">
          <template #header>
            <div class="card-header">
              <span>{{ stockData.name }} ({{ stockData.symbol }})</span>
              <span class="update-time">更新时间：{{ formatUpdateTime(stockData.updateTime) }}</span>
            </div>
          </template>
          <div class="stock-info-content">
            <div class="stock-price">
              <div class="current-price">
                {{ stockData.currentPrice }}
                <span 
                  class="price-change" 
                  :class="stockData.changePercent >= 0 ? 'price-up' : 'price-down'"
                >
                  {{ stockData.changePercent >= 0 ? '+' : '' }}{{ stockData.changePercent }}%
                </span>
              </div>
              <div class="price-details">
                <span>开盘：{{ stockData.openPrice }}</span>
                <span>最高：{{ stockData.highPrice }}</span>
                <span>最低：{{ stockData.lowPrice }}</span>
                <span>成交量：{{ stockData.volume }}</span>
              </div>
            </div>
            <div class="stock-metrics">
              <div class="metric-item">
                <div class="metric-label">市值</div>
                <div class="metric-value">{{ stockData.marketCap }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">市盈率</div>
                <div class="metric-value">{{ stockData.pe }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">市净率</div>
                <div class="metric-value">{{ stockData.pb }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">股息率</div>
                <div class="metric-value">{{ stockData.dividendYield }}%</div>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      
      <div class="stock-chart">
        <h3>历史走势</h3>
        <div class="chart-container">
          <el-card shadow="hover" class="chart-card">
            <div class="chart-content">
              <div v-for="(item, index) in stockData.historicalData" :key="index" class="chart-bar">
                <div class="bar-date">{{ formatDate(item.date) }}</div>
                <div class="bar-container">
                  <div 
                    class="bar" 
                    :style="{ height: stockData.historicalData && stockData.historicalData[0] ? (item.close / stockData.historicalData[0].close) * 100 + '%' : '50%' }"
                    :class="item.close >= item.open ? 'bar-up' : 'bar-down'"
                  ></div>
                </div>
                <div class="bar-price">{{ item.close }}</div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
      
      <div class="stock-news">
        <h3>相关新闻</h3>
        <div class="news-list">
          <el-card
            v-for="(news, index) in stockData.news"
            :key="index"
            shadow="hover"
            class="news-card"
          >
            <div class="news-title">{{ news.title }}</div>
            <div class="news-content">{{ news.content }}</div>
            <div class="news-time">{{ news.time }}</div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { DataAnalysis } from '@element-plus/icons-vue'

// 类型定义
interface StockForm {
  symbol: string
  timePeriod: '1d' | '1w' | '1m'
}

interface HotStock {
  name: string
  symbol: string
}

interface HistoricalData {
  date: string
  open: number
  close: number
  high: number
  low: number
  volume: number
}

interface News {
  title: string
  content: string
  time: string
}

interface StockData {
  name: string
  symbol: string
  currentPrice: number
  openPrice: number
  highPrice: number
  lowPrice: number
  changePercent: number
  volume: string
  marketCap: string
  pe: number
  pb: number
  dividendYield: number
  updateTime: string
  historicalData: HistoricalData[]
  news: News[]
}

// 状态管理
const loading = ref(false)
const stockForm = ref<StockForm>({
  symbol: '',
  timePeriod: '1d'
})
const stockData = ref<StockData | null>(null)

// 热门股票
const hotStocks: HotStock[] = [
  { name: '苹果', symbol: 'AAPL' },
  { name: '微软', symbol: 'MSFT' },
  { name: '亚马逊', symbol: 'AMZN' },
  { name: '谷歌', symbol: 'GOOGL' },
  { name: '特斯拉', symbol: 'TSLA' },
  { name: '阿里巴巴', symbol: 'BABA' },
  { name: '腾讯控股', symbol: '0700.HK' },
  { name: '贵州茅台', symbol: '600519.SH' }
]

// 选择股票
const selectStock = (stock: HotStock) => {
  stockForm.value.symbol = stock.symbol
}

// 监听时间周期变化
watch(() => stockForm.value.timePeriod, () => {
  if (stockData.value) {
    // 重新生成历史数据（模拟）
    generateHistoricalData()
  }
})

// 生成历史数据
const generateHistoricalData = () => {
  if (!stockData.value) return
  
  const historicalData: HistoricalData[] = []
  const now = new Date()
  const days = stockForm.value.timePeriod === '1d' ? 30 : stockForm.value.timePeriod === '1w' ? 90 : 365
  
  let basePrice = stockData.value.currentPrice
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    
    const change = (Math.random() - 0.5) * 2
    const close = basePrice * (1 + change / 100)
    const open = close * (1 + (Math.random() - 0.5) * 1 / 100)
    const high = Math.max(open, close) * (1 + Math.random() * 0.5 / 100)
    const low = Math.min(open, close) * (1 - Math.random() * 0.5 / 100)
    const volume = Math.floor(Math.random() * 10000000) + 1000000
    
    historicalData.push({
      date: date.toISOString(),
      open: parseFloat(open.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      volume
    })
    
    basePrice = close
  }
  
  stockData.value.historicalData = historicalData
}

// 格式化日期
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric'
  })
}

// 格式化更新时间
const formatUpdateTime = (timeString: string): string => {
  const date = new Date(timeString)
  return date.toLocaleString('zh-CN')
}

// 查询股票
const queryStock = () => {
  if (!stockForm.value.symbol) {
    ElMessage.error('请输入股票代码')
    return
  }
  
  loading.value = true
  
  // 模拟股票数据
  setTimeout(() => {
    const basePrice = Math.floor(Math.random() * 1000) + 10
    const changePercent = parseFloat(((Math.random() - 0.5) * 10).toFixed(2))
    const currentPrice = parseFloat((basePrice * (1 + changePercent / 100)).toFixed(2))
    
    stockData.value = {
      name: getStockName(stockForm.value.symbol),
      symbol: stockForm.value.symbol,
      currentPrice,
      openPrice: parseFloat((basePrice * (1 + (Math.random() - 0.5) * 2 / 100)).toFixed(2)),
      highPrice: parseFloat((currentPrice * (1 + Math.random() * 2 / 100)).toFixed(2)),
      lowPrice: parseFloat((currentPrice * (1 - Math.random() * 2 / 100)).toFixed(2)),
      changePercent,
      volume: (Math.floor(Math.random() * 100000000) + 10000000).toLocaleString(),
      marketCap: (Math.floor(Math.random() * 1000) + 100).toLocaleString() + '亿',
      pe: parseFloat((Math.random() * 50 + 5).toFixed(2)),
      pb: parseFloat((Math.random() * 10 + 1).toFixed(2)),
      dividendYield: parseFloat((Math.random() * 5 + 0.5).toFixed(2)),
      updateTime: new Date().toISOString(),
      historicalData: [],
      news: [
        {
          title: `${getStockName(stockForm.value.symbol)}发布季度财报，业绩超预期`,
          content: `${getStockName(stockForm.value.symbol)}今日发布最新季度财报，营收和利润均超出市场预期，股价应声上涨。`,
          time: new Date(Date.now() - 86400000).toLocaleString('zh-CN')
        },
        {
          title: `${getStockName(stockForm.value.symbol)}宣布重大战略投资`,
          content: `${getStockName(stockForm.value.symbol)}今日宣布将投资10亿美元用于人工智能领域的研发，计划未来三年推出多款AI产品。`,
          time: new Date(Date.now() - 172800000).toLocaleString('zh-CN')
        },
        {
          title: `分析师上调${getStockName(stockForm.value.symbol)}目标价`,
          content: `多家投行分析师上调${getStockName(stockForm.value.symbol)}目标价，认为公司在云计算领域的市场份额将持续增长。`,
          time: new Date(Date.now() - 259200000).toLocaleString('zh-CN')
        }
      ]
    }
    
    // 生成历史数据
    generateHistoricalData()
    
    loading.value = false
    ElMessage.success('股票查询成功')
  }, 1500)
}

// 获取股票名称
const getStockName = (symbol: string): string => {
  const stockMap: Record<string, string> = {
    'AAPL': '苹果',
    'MSFT': '微软',
    'AMZN': '亚马逊',
    'GOOGL': '谷歌',
    'TSLA': '特斯拉',
    'BABA': '阿里巴巴',
    '0700.HK': '腾讯控股',
    '600519.SH': '贵州茅台'
  }
  
  return stockMap[symbol] || '未知股票'
}

// 重置表单
const resetForm = () => {
  stockForm.value = {
    symbol: '',
    timePeriod: '1d'
  }
  stockData.value = null
  ElMessage.success('表单已重置')
}
</script>

<style scoped>
.stock-query {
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

.stock-form {
  margin-bottom: 40px;
}

.stock-input-form {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.hot-stocks {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.action-section {
  display: flex;
  gap: 10px;
}

.stock-results {
  margin-top: 40px;
}

.stock-info {
  margin-bottom: 40px;
}

.stock-info-card {
  max-width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-weight: bold;
  color: #333;
}

.update-time {
  font-size: 14px;
  color: #606266;
  font-weight: normal;
}

.stock-info-content {
  padding: 20px 0;
}

.stock-price {
  margin-bottom: 30px;
}

.current-price {
  font-size: 48px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
  display: flex;
  align-items: baseline;
  gap: 20px;
}

.price-change {
  font-size: 24px;
  font-weight: bold;
}

.price-up {
  color: #f56c6c;
}

.price-down {
  color: #67c23a;
}

.price-details {
  display: flex;
  gap: 30px;
  font-size: 14px;
  color: #606266;
}

.stock-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.metric-item {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
}

.metric-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
}

.metric-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.stock-chart {
  margin-bottom: 40px;
}

.stock-chart h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.chart-container {
  width: 100%;
}

.chart-card {
  width: 100%;
}

.chart-content {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 20px;
  min-height: 300px;
  overflow-x: auto;
}

.chart-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  min-width: 40px;
}

.bar-date {
  font-size: 12px;
  color: #909399;
  margin-bottom: 5px;
}

.bar-container {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  margin-bottom: 5px;
}

.bar {
  width: 100%;
  transition: height 0.5s ease;
}

.bar-up {
  background-color: #f56c6c;
}

.bar-down {
  background-color: #67c23a;
}

.bar-price {
  font-size: 12px;
  color: #606266;
}

.stock-news {
  margin-bottom: 40px;
}

.stock-news h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.news-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.news-card {
  padding: 20px;
}

.news-title {
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
  font-size: 16px;
}

.news-content {
  color: #606266;
  margin-bottom: 15px;
  font-size: 14px;
  line-height: 1.5;
}

.news-time {
  font-size: 12px;
  color: #909399;
  text-align: right;
}

@media (max-width: 768px) {
  .action-section {
    flex-direction: column;
  }
  
  .price-details {
    flex-direction: column;
    gap: 5px;
  }
  
  .stock-metrics {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  
  .chart-content {
    min-height: 200px;
  }
  
  .news-list {
    grid-template-columns: 1fr;
  }
}
</style>