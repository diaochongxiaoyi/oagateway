/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-06-13 09:25:27
 */
const { defineConfig } = require('@vue/cli-service')
const path = require('path')

module.exports = defineConfig({
  transpileDependencies: true,
  configureWebpack: config => {
    // 剔除，引用主项目中的包
    config.externals = {
      '@jxcc/tr-plugin-request': '@jxcc/tr-plugin-request',
      '@jxcc/tr-component-rich-editor': '@jxcc/tr-component-rich-editor'
    }
  }
})
