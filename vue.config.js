const path = require('path')
const CompressionPlugin = require('compression-webpack-plugin')
const TerserPlugin = require('terser-webpack-plugin')
const TrRouterPlugin = require('@jxcc/tr-plugin-router')
const packageName = require('./package.json').name
const HappyPack = require('happypack')
const happyThreadPool = HappyPack.ThreadPool({ size: 6 })
// 图形化打包详情
// const BundleAnalyzer = require('webpack-bundle-analyzer').BundleAnalyzerPlugin
const webpack = require('webpack')
const devServer = process.env.NODE_ENV === 'production' ? {} : require('./proxy-table.js').devServer
function resolve(dir) {
  return path.join(__dirname, dir)
}
module.exports = {
  publicPath: '/',
  productionSourceMap: false,
  outputDir: 'dist',
  // productionSourceMap: false,
  lintOnSave: false,
  filenameHashing: true,
  devServer: devServer,
  pages: {
    index: {
      entry: 'src/main.js',
      template: 'public/index.html',
      filename: 'index.html',
      title: '数字化办公平台',
      chunks: 'all'
    }
  },
  configureWebpack: config => {
    config.ignoreWarnings = [/chunk\.files was changed from Array to Set/]
    config.resolve = {
      ...config.resolve,
      fallback: {
        path: false,
        fs: false,
        assert: false
      }
    }
    config.plugins.push(
      new HappyPack({
        id: 'vue',
        loaders: ['vue-loader'],
        threadPool: happyThreadPool,
        verbose: true
      })
    )

    // 启用增量构建
    config.watchOptions = {
      ignored: /node_modules/,
      aggregateTimeout: 300,
      poll: 1000
    }

    config.output.library = `${packageName}`
    config.output.libraryTarget = 'umd'
    config.infrastructureLogging = {
      debug: [name => name.includes('webpack-dev-server')]
    }
    config.externals = {
      vue: 'Vue',
      axios: 'axios',
      vuex: 'Vuex'
      // 使用 CDN 加载
    }
    config.plugins.push(
      new CompressionPlugin({
        algorithm: 'gzip',
        test: /\.js$|\.css$|\.png$|\.jpg/, // 需要压缩的文件类型
        threshold: 1024, // 对超过1k的数据压缩
        deleteOriginalAssets: false // 不删除源文件
        // minRatio: 0.8 // 压缩比
      })
    )
    config.plugins.push(
      new TrRouterPlugin({
        prefix: '@',
        directory: 'src/views/modules',
        routeFilePath: 'src/router/.auto.js'
      })
    )
    config.plugins.push(
      new webpack.ProvidePlugin({
        $: 'jquery',
        jQuery: 'jquery',
        'window.jQuery': 'jquery',
        Popper: ['popper.js', 'default']
      })
    )

    // 配合路由meta配置生成 自定义loader
    config.module.rules.push({
      resourceQuery: /blockType=config/,
      loader: require.resolve('./loaders/vue-config-loader.js')
    })

    console.log(process.env.NODE_ENV)
    if (process.env.NODE_ENV === 'production') {
      // 为生产环境修改配置...
      config.mode = 'production'
      config.optimization.minimizer = [
        new TerserPlugin({
          parallel: Math.ceil(require('os').cpus().length / 2),
          terserOptions: {
            ecma: 6,
            compress: {
              drop_console: false,
              drop_debugger: true
              // pure_funcs: ['console.log'] // 额外移除console
            },
            output: {
              comments: false
            }
          }
        })
      ]

      config.plugins.push(
        new webpack.optimize.LimitChunkCountPlugin({
          maxChunks: 5 // 控制代码分片数量，减少内存峰值
        })
      )

      // config.plugins.push(new BundleAnalyzer())
    } else {
      // 打包资源图形化显示
      // config.plugins.push(new BundleAnalyzer())
      // 为开发环境修改配置...
      config.mode = 'development'
    }
  },
  chainWebpack(config) {
    config.plugins.delete('preload') // TODO: need test
    config.plugins.delete('prefetch') // TODO: need test
    config.plugins.delete('hmr') // 生产环境移除热更新
    config.plugins.delete('friendly-errors') // 减少控制台输出

    // set svg-sprite-loader
    config.module
      .rule('svg')
      .exclude.add(resolve('src/assets/icons'))
      .add(resolve('src/designModule/assets/images/dataSourceIcon/svg'))
      .add(resolve('src/designModule/assets/images/bigScreenIcon/svg'))
      .add(resolve('src/designModule/assets/images/appPrependIcon/svg'))
      .add(resolve('src/designModule/assets/images/pageIcon/svg'))
      .add(resolve('src/designModule/assets/images/terminalIcon/svg'))
      .end()
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(resolve('src/assets/icons'))
      .add(resolve('src/designModule/assets/images/dataSourceIcon/svg'))
      .add(resolve('src/designModule/assets/images/bigScreenIcon/svg'))
      .add(resolve('src/designModule/assets/images/appPrependIcon/svg'))
      .add(resolve('src/designModule/assets/images/pageIcon/svg'))
      .add(resolve('src/designModule/assets/images/terminalIcon/svg'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]'
      })
      .end()
    config.module.rule('image').test(/\.ico$/)

    // set preserveWhitespace
    config.module
      .rule('vue')
      .use('vue-loader')
      .loader('vue-loader')
      .tap(options => {
        options.compilerOptions.preserveWhitespace = true
        return options
      })
      .end()
    config.resolve.alias.set('@', resolve('src')) // key,value自行定义，比如.set('@@', resolve('src/components'))
    config
      // https://webpack.js.org/configuration/devtool/#development
      .when(process.env.NODE_ENV === 'development', config => config.devtool('cheap-source-map'))

    config.when(process.env.NODE_ENV !== 'development', config => {
      config.optimization.splitChunks({
        chunks: 'async', // async异步代码分割 initial同步代码分割 all同步异步分割都开启
        minSize: 300000, // 字节 引入的文件大于500kb才进行分割
        maxSize: 500000, // 尝试将大于500kb的文件拆分成n个500kb的文件
        minChunks: 2, // 模块至少使用次数
        maxAsyncRequests: 3, // 同时加载的模块数量最多是5个，只分割出同时引入的前5个文件
        maxInitialRequests: 3, // 首页加载的时候引入的文件最多3个
        automaticNameDelimiter: '~', // 缓存组和生成文件名称之间的连接符
        cacheGroups: {
          common: {
            name: 'chunk-common', // 打包后的文件名
            chunks: 'initial', //
            minChunks: 2,
            maxInitialRequests: 5,
            minSize: 0,
            priority: -20,
            reuseExistingChunk: true
          },
          vendors: {
            maxSize: 244000, // 单个vendor包最大体积
            priority: -10 // 降低优先级防止过度分包
          },

          components: {
            name: 'chunk-components',
            test: resolve('src/components'), // can customize your rules
            minChunks: 3, //  minimum common number
            priority: 5,
            reuseExistingChunk: true
          }
        }
      })
      config.optimization.runtimeChunk('single')
    })
  }
}
