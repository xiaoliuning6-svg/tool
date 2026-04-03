import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
    },
    {
      path: '/code/json-formatter',
      name: 'json-formatter',
      component: () => import('../views/code/JsonFormatter.vue'),
    },
    {
      path: '/code/code-formatter',
      name: 'code-formatter',
      component: () => import('../views/code/CodeFormatter.vue'),
    },
    {
      path: '/code/json-to-entity',
      name: 'json-to-entity',
      component: () => import('../views/code/JsonToEntity.vue'),
    },
    {
      path: '/code/regex-tester',
      name: 'regex-tester',
      component: () => import('../views/code/RegexTester.vue'),
    },
    {
      path: '/code/timestamp-converter',
      name: 'timestamp-converter',
      component: () => import('../views/code/TimestampConverter.vue'),
    },
    {
      path: '/code/uuid-generator',
      name: 'uuid-generator',
      component: () => import('../views/code/UuidGenerator.vue'),
    },
    {
      path: '/code/password-generator',
      name: 'password-generator',
      component: () => import('../views/code/PasswordGenerator.vue'),
    },
    {
      path: '/code/code-obfuscator',
      name: 'code-obfuscator',
      component: () => import('../views/code/CodeObfuscator.vue'),
    },
    {
      path: '/code/code-deobfuscator',
      name: 'code-deobfuscator',
      component: () => import('../views/code/CodeDeobfuscator.vue'),
    },
    {
    path: '/code/markdown-to-html',
    name: 'markdown-to-html',
    component: () => import('../views/code/MarkdownToHtml.vue'),
  },
  {
    path: '/crypto/md5',
    name: 'md5',
    component: () => import('../views/crypto/Md5Encrypt.vue'),
  },
  {
    path: '/crypto/sha',
    name: 'sha',
    component: () => import('../views/crypto/ShaEncrypt.vue'),
  },
  {
    path: '/crypto/base64',
    name: 'base64',
    component: () => import('../views/crypto/Base64EncodeDecode.vue'),
  },
  {
    path: '/text/diff',
    name: 'text-diff',
    component: () => import('../views/text/TextDiff.vue'),
  },
  {
    path: '/text/statistics',
    name: 'text-statistics',
    component: () => import('../views/text/TextStatistics.vue'),
  },
  {
    path: '/text/deduplicate',
    name: 'text-deduplicate',
    component: () => import('../views/text/TextDeduplicate.vue'),
  },
  {
    path: '/text/replace',
    name: 'text-replace',
    component: () => import('../views/text/TextReplace.vue'),
  },
  {
    path: '/text/split',
    name: 'text-split',
    component: () => import('../views/text/TextSplit.vue'),
  },
  {
    path: '/text/extract',
    name: 'text-extract',
    component: () => import('../views/text/TextExtract.vue'),
  },
  {
    path: '/text/format',
    name: 'text-format',
    component: () => import('../views/text/TextFormat.vue'),
  },
  {
    path: '/text/encoding',
    name: 'text-encoding',
    component: () => import('../views/text/TextEncoding.vue'),
  },
  {
    path: '/text/translator',
    name: 'text-translator',
    component: () => import('../views/text/TextTranslator.vue'),
  },
  {
    path: '/text/summarizer',
    name: 'text-summarizer',
    component: () => import('../views/text/TextSummarizer.vue'),
  },
  {
    path: '/text/keyword-extractor',
    name: 'keyword-extractor',
    component: () => import('../views/text/KeywordExtractor.vue'),
  },
  {
    path: '/text/sentiment-analyzer',
    name: 'sentiment-analyzer',
    component: () => import('../views/text/SentimentAnalyzer.vue'),
  },
  {
    path: '/text/corrector',
    name: 'text-corrector',
    component: () => import('../views/text/TextCorrector.vue'),
  },
  {
    path: '/text/text-to-speech',
    name: 'text-to-speech',
    component: () => import('../views/text/TextToSpeech.vue'),
  },
  {
    path: '/text/speech-to-text',
    name: 'speech-to-text',
    component: () => import('../views/text/SpeechToText.vue'),
  },
  {
    path: '/network/ip-lookup',
    name: 'ip-lookup',
    component: () => import('../views/network/IpLookup.vue'),
  },
  {
    path: '/network/domain-lookup',
    name: 'domain-lookup',
    component: () => import('../views/network/DomainLookup.vue'),
  },
  {
    path: '/network/port-scanner',
    name: 'port-scanner',
    component: () => import('../views/network/PortScanner.vue'),
  },
  {
    path: '/network/ping',
    name: 'ping',
    component: () => import('../views/network/PingTest.vue'),
  },
  {
    path: '/network/dns-lookup',
    name: 'dns-lookup',
    component: () => import('../views/network/DnsLookup.vue'),
  },
  {
    path: '/network/url-shortener',
    name: 'url-shortener',
    component: () => import('../views/network/UrlShortener.vue'),
  },
  {
    path: '/network/speed-test',
    name: 'speed-test',
    component: () => import('../views/network/SpeedTest.vue'),
  },
  {
    path: '/network/http-status',
    name: 'http-status',
    component: () => import('../views/network/HttpStatus.vue'),
  },
  {
    path: '/network/api-tester',
    name: 'api-tester',
    component: () => import('../views/network/ApiTester.vue'),
  },
  {
    path: '/network/network-monitor',
    name: 'network-monitor',
    component: () => import('../views/network/NetworkMonitor.vue'),
  },
  {
    path: '/crypto/url',
    name: 'url-codec',
    component: () => import('../views/crypto/UrlCodec.vue'),
  },
  {
    path: '/crypto/file-encrypt',
    name: 'file-encrypt',
    component: () => import('../views/crypto/FileEncrypt.vue'),
  },
  {
    path: '/crypto/https-checker',
    name: 'https-checker',
    component: () => import('../views/crypto/HttpsChecker.vue'),
  },
  {
    path: '/crypto/password-strength',
    name: 'password-strength',
    component: () => import('../views/crypto/PasswordStrength.vue'),
  },
  {
    path: '/crypto/digital-signature',
    name: 'digital-signature',
    component: () => import('../views/crypto/DigitalSignature.vue'),
  },
  {
    path: '/crypto/rsa-key-generator',
    name: 'rsa-key-generator',
    component: () => import('../views/crypto/RsaKeyGenerator.vue'),
  },
  {
    path: '/qrcode/generator',
    name: 'qrcode-generator',
    component: () => import('../views/qrcode/QrCodeGenerator.vue'),
  },
    {
      path: '/qrcode/scanner',
      name: 'qrcode-scanner',
      component: () => import('../views/qrcode/QrCodeScanner.vue'),
    },
    {
      path: '/calculator/scientific',
      name: 'scientific-calculator',
      component: () => import('../views/calculator/ScientificCalculator.vue'),
    },
    {
      path: '/calculator/converter',
      name: 'unit-converter',
      component: () => import('../views/calculator/UnitConverter.vue'),
    },
    {
      path: '/calculator/mortgage',
      name: 'mortgage-calculator',
      component: () => import('../views/calculator/MortgageCalculator.vue'),
    },
    {
      path: '/calculator/tax',
      name: 'tax-calculator',
      component: () => import('../views/calculator/TaxCalculator.vue'),
    },
    {
      path: '/calculator/bmi',
      name: 'bmi-calculator',
      component: () => import('../views/calculator/BmiCalculator.vue'),
    },
    {
      path: '/calculator/compound-interest',
      name: 'compound-interest-calculator',
      component: () => import('../views/calculator/CompoundInterestCalculator.vue'),
    },
    {
      path: '/calculator/currency',
      name: 'currency-converter',
      component: () => import('../views/calculator/CurrencyConverter.vue'),
    },
    {
      path: '/color/picker',
      name: 'color-picker',
      component: () => import('../views/color/ColorPicker.vue'),
    },
    {
      path: '/color/converter',
      name: 'color-converter',
      component: () => import('../views/color/ColorConverter.vue'),
    },
    {
      path: '/image/compress',
      name: 'image-compress',
      component: () => import('../views/image/ImageCompress.vue'),
    },
    {
      path: '/image/to-base64',
      name: 'image-to-base64',
      component: () => import('../views/image/ImageToBase64.vue'),
    },
    {
      path: '/image/crop',
      name: 'image-crop',
      component: () => import('../views/image/ImageCrop.vue'),
    },
    {
      path: '/image/rotate',
      name: 'image-rotate',
      component: () => import('../views/image/ImageRotate.vue'),
    },
    {
      path: '/image/watermark',
      name: 'image-watermark',
      component: () => import('../views/image/ImageWatermark.vue'),
    },
    {
      path: '/image/rename',
      name: 'image-rename',
      component: () => import('../views/image/ImageRename.vue'),
    },
    {
      path: '/image/collage',
      name: 'image-collage',
      component: () => import('../views/image/ImageCollage.vue'),
    },
    {
      path: '/image/ocr',
      name: 'image-ocr',
      component: () => import('../views/image/ImageOcr.vue'),
    },
    {
      path: '/image/filter',
      name: 'image-filter',
      component: () => import('../views/image/ImageFilter.vue'),
    },
    {
      path: '/image/batch-convert',
      name: 'image-batch-convert',
      component: () => import('../views/image/ImageBatchConvert.vue'),
    },
    {
      path: '/pdf/to-word',
      name: 'pdf-to-word',
      component: () => import('../views/pdf/PdfToWord.vue'),
    },
    {
      path: '/pdf/merge',
      name: 'pdf-merge',
      component: () => import('../views/pdf/PdfMerge.vue'),
    },
    {
      path: '/pdf/split',
      name: 'pdf-split',
      component: () => import('../views/pdf/PdfSplit.vue'),
    },
    {
      path: '/pdf/compress',
      name: 'pdf-compress',
      component: () => import('../views/pdf/PdfCompress.vue'),
    },
    {
      path: '/pdf/encrypt',
      name: 'pdf-encrypt',
      component: () => import('../views/pdf/PdfEncrypt.vue'),
    },
    {
      path: '/pdf/decrypt',
      name: 'pdf-decrypt',
      component: () => import('../views/pdf/PdfDecrypt.vue'),
    },
    {
      path: '/pdf/watermark',
      name: 'pdf-watermark',
      component: () => import('../views/pdf/PdfWatermark.vue'),
    },
    {
      path: '/format/excel',
      name: 'excel-converter',
      component: () => import('../views/format/ExcelConverter.vue'),
    },
    {
      path: '/format/image',
      name: 'image-format-converter',
      component: () => import('../views/format/ImageFormatConverter.vue'),
    },
    {
      path: '/format/document',
      name: 'document-converter',
      component: () => import('../views/format/DocumentConverter.vue'),
    },
    {
      path: '/format/ebook',
      name: 'ebook-format-convert',
      component: () => import('../views/format/EbookFormatConvert.vue'),
    },
    {
      path: '/format/cad',
      name: 'cad-format-convert',
      component: () => import('../views/format/CadFormatConvert.vue'),
    },
    {
      path: '/format/model',
      name: 'model-format-convert',
      component: () => import('../views/format/ModelFormatConvert.vue'),
    },
    {
      path: '/media/video-compress',
      name: 'video-compress',
      component: () => import('../views/media/VideoCompress.vue'),
    },
    {
      path: '/media/audio-convert',
      name: 'audio-convert',
      component: () => import('../views/media/AudioConvert.vue'),
    },
    {
      path: '/media/video-format-convert',
      name: 'video-format-convert',
      component: () => import('../views/media/VideoFormatConvert.vue'),
    },
    {
      path: '/media/audio-format-convert',
      name: 'audio-format-convert',
      component: () => import('../views/media/AudioFormatConvert.vue'),
    },
    {
      path: '/media/audio-editor',
      name: 'audio-editor',
      component: () => import('../views/media/AudioEditor.vue'),
    },
    {
      path: '/media/video-editor',
      name: 'video-editor',
      component: () => import('../views/media/VideoEditor.vue'),
    },
    {
      path: '/media/audio-extractor',
      name: 'audio-extractor',
      component: () => import('../views/media/AudioExtractor.vue'),
    },
    {
      path: '/media/video-frame-extractor',
      name: 'video-frame-extractor',
      component: () => import('../views/media/VideoFrameExtractor.vue'),
    },
    {
      path: '/media/gif-maker',
      name: 'gif-maker',
      component: () => import('../views/media/GifMaker.vue'),
    },
    {
      path: '/tools/file-hash',
      name: 'file-hash',
      component: () => import('../views/tools/FileHash.vue'),
    },
    {
      path: '/tools/system-info',
      name: 'system-info',
      component: () => import('../views/tools/SystemInfo.vue'),
    },
    {
      path: '/tools/process-manager',
      name: 'process-manager',
      component: () => import('../views/tools/ProcessManager.vue'),
    },
    {
      path: '/tools/disk-analyzer',
      name: 'disk-analyzer',
      component: () => import('../views/tools/DiskAnalyzer.vue'),
    },
    {
      path: '/tools/network-connection',
      name: 'network-connection',
      component: () => import('../views/tools/NetworkConnection.vue'),
    },
    {
      path: '/tools/api-doc-generator',
      name: 'api-doc-generator',
      component: () => import('../views/tools/ApiDocGenerator.vue'),
    },
    {
      path: '/tools/database-designer',
      name: 'database-designer',
      component: () => import('../views/tools/DatabaseDesigner.vue'),
    },
    {
      path: '/tools/repo-analyzer',
      name: 'repo-analyzer',
      component: () => import('../views/tools/RepoAnalyzer.vue'),
    },
    {
      path: '/tools/dependency-analyzer',
      name: 'dependency-analyzer',
      component: () => import('../views/tools/DependencyAnalyzer.vue'),
    },
    {
      path: '/tools/performance-tester',
      name: 'performance-tester',
      component: () => import('../views/tools/PerformanceTester.vue'),
    },
    {
      path: '/tools/weather-query',
      name: 'weather-query',
      component: () => import('../views/tools/WeatherQuery.vue'),
    },
    {
      path: '/tools/stock-query',
      name: 'stock-query',
      component: () => import('../views/tools/StockQuery.vue'),
    },
    {
      path: '/tools/timezone-converter',
      name: 'timezone-converter',
      component: () => import('../views/tools/TimezoneConverter.vue'),
    },
  ],
})

export default router
