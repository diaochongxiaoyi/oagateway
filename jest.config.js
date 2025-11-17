/*
 * @Descripttion: 单元测试配置项
 * @Version: 1.0
 * @Author: qinwc qinwc@jxcc.com
 * @Date: 2022-08-22 12:15:33
 */
module.exports = {
  preset: '@vue/cli-plugin-unit-jest',
  roots: ['<rootDir>'],
  // 在每个测试之间自动清除mock调用和实例
  clearMocks: true,
  // 是否启用测试覆盖率
  collectCoverage: true,
  coverageReporters: ['html', 'text-summary'],
  // 测试覆盖率报错文件输出的目录
  coverageDirectory: '<rootDir>/coverage',
  // 配置需要检查覆盖率的文件
  collectCoverageFrom: ['**/components/**/*.{js,vue}', '!**/node_modules/**'],
  // 用于覆盖率收集需要忽略的文件
  coveragePathIgnorePatterns: ['/node_modules/'],
  // 用于指定模块文件类型
  moduleFileExtensions: ['js', 'json', 'jsx', 'vue'],
  // 用于设置引入时路径的别名
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  // 用于指定测试运行的环境
  testEnvironment: 'jsdom',
  // 用于指定测试文件
  testMatch: ['**/tests/unit/**/*.spec.(js|jsx|ts|tsx)'],
  testURL: 'http://localhost/',
  // 用于指定对应类型的文件转换器
  transform: {
    '^.+\\.vue$': require.resolve('@vue/vue2-jest'), // 告诉Jest用 vue-jest 处理 `*.vue` 文件
    '.+\\.(css|styl|less|sass|scss|svg|png|jpg|ttf|woff|woff2)$': require.resolve('jest-transform-stub'),
    '^.+\\.js?$': require.resolve('babel-jest') //来告诉 Jest 用 babel-jest 处理 JavaScript 测试文件
  },
  // 用于指定文件转换器需要忽略的文件
  transformIgnorePatterns: ['/node_modules/']
}
