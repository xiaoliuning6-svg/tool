import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginPlaywright from 'eslint-plugin-playwright'
import pluginVitest from '@vitest/eslint-plugin'
import pluginOxlint from 'eslint-plugin-oxlint'
import pluginSecurity from 'eslint-plugin-security'
import skipFormatting from 'eslint-config-prettier/flat'

// To allow more languages other than `ts` in `.vue` files, uncomment the following lines:
// import { configureVueProject } from '@vue/eslint-config-typescript'
// configureVueProject({ scriptLangs: ['ts', 'tsx'] })
// More info at https://github.com/vuejs/eslint-config-typescript/#advanced-setup

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**']),

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,

  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  },

  {
    ...pluginVitest.configs.recommended,
    files: ['src/**/__tests__/*'],
  },

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  // 增强代码风格与语法规则
  {
    name: 'app/code-style',
    rules: {
      // 强制小驼峰命名
      'camelcase': 'error',
      // 禁止生产环境console
      'no-console': 'error',
      // 禁止未使用的变量
      'no-unused-vars': 'error',
      // 强制使用const
      'prefer-const': 'error',
      // 禁止使用已废弃的API
      'vue/no-deprecated-slot-attribute': 'error',
      'vue/no-deprecated-v-on-native-modifier': 'error',
    },
  },

  // 架构约束规则
  {
    name: 'app/architecture',
    rules: {
      // 禁止在组件中直接操作DOM
      'no-restricted-globals': ['error', 'document', 'window'],
      // 禁止使用eval
      'no-eval': 'error',
      // 禁止使用with语句
      'no-with': 'error',
    },
  },

  // 安全规则
  pluginSecurity.configs.recommended,
  {
    name: 'app/security',
    rules: {
      // 禁止使用eval
      'no-eval': 'error',
      // 禁止使用with语句
      'no-with': 'error',
      // 禁止使用alert
      'no-alert': 'error',
      // 安全插件规则
      'security/detect-buffer-noassert': 'error',
      'security/detect-child-process': 'error',
      'security/detect-disable-mustache-escape': 'error',
      'security/detect-eval-with-expression': 'error',
      'security/detect-no-csrf-before-method-override': 'error',
      'security/detect-non-literal-fs-filename': 'error',
      'security/detect-non-literal-regexp': 'error',
      'security/detect-non-literal-require': 'error',
      'security/detect-object-injection': 'error',
      'security/detect-possible-timing-attacks': 'error',
    },
  },

  skipFormatting,
)
