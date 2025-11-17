## 环境配置

### HOST配置
目前所有系统都是对内的，需要配置host才能访问，先配置以下host

- 开发环境的ip是10.99.186.32
- 测试环境的ip是10.99.186.55或10.99.186.54
- 生产环境的ip都是10.99.102.88

测试环境的所有项目IP都是一致的，会根据不同域名进行分发

**host配置**
```bash
#开发环境
10.99.186.32 devbaseplatform.jxcc.com  #基础平台

#测试环境
10.99.186.55 newtestbaseplatform.jxcc.com  #基础平台
10.99.186.55 newtestportal.jxcc.com      #qiankun基座
10.99.186.55 testpaas.jxcc.com          #测试环境的k8s
10.99.186.55 test-docs.jxcc.com/        #文档

#生产环境
10.99.102.88 trade.jxcc.com   #贸易项目
10.99.102.88 portal.jxcc.com  #qiankun基座
10.99.102.88 cdn.jxcc.com      #前端静态资源cdn
10.99.102.88 baseplatform.jxcc.com #基础平台
```

### Eslint  统一开发规范

**已经内置到项目.vscode文件夹内**

```json
{
  // 使用vscode-icons主题
  "workbench.iconTheme": "vscode-icons",
  "fileheader.customMade": {
    "Descripttion": "",
    "Version": "1.0",
    "Author": "git config user.name && git config user.email",
    "Date": "Do not edit"
  },
  // 每次保存的时候将代码按格式进行修复
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll": true
  },
  "eslint.validate": ["javascript", "javascriptreact", "vue"],
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[vue]": {
    "editor.defaultFormatter": "octref.vetur"
  },
  "[jsonc]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[html]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[css]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  // 默认使用prettier格式化支持的文件
  "vetur.format.defaultFormatter.js": "prettier",
  "vetur.format.defaultFormatter.html": "prettier",
  "vetur.format.defaultFormatterOptions": {
    "prettier": {
      // 结尾无分号
      "semi": false,
      // 超过140个字符换行
      "printWidth": 140,
      // 使用单引号
      "singleQuote": true,
      // 无尾随逗号
      "trailingComma": "none",
      // 箭头函数单个参数不加分号
      "arrowParens": "avoid"
    },
    "js-beautify-html": {
      "wrap_line_length": 140
    }
  },
  // 同上prettier格式化代码
  "prettier.semi": false,
  "prettier.printWidth": 140,
  "prettier.trailingComma": "none",
  "prettier.singleQuote": true,
  "prettier.arrowParens": "avoid",
  "files.associations": {
    "*.cjson": "jsonc",
    "*.wxss": "css",
    "*.wxs": "javascript"
  }
}
```

## 代码提交规范
commit message 格式

```
<type>: <subject>
```

**（1）type**

`type`用于说明 commit 的类别，只允许使用下面 7 个标识。

```
- feat：新功能（feature）
- fix：修补bug
- docs：文档（documentation）
- style： 格式（不影响代码运行的变动）
- refactor：重构（即不是新增功能，也不是修改bug的代码变动）
- test：增加测试
- chore：构建过程或辅助工具的变动
```

**（2）subject**

`subject`是 commit 目的的简短描述，不超过 50 个字符，使用中文。

- 结尾不加句号或其他标点符号。
- 根据以上规范 git commit message 将是如下的格式：

```sh
fix: 用户查询缺少username属性
feat: 用户查询接口开发
```
## 目录结构

  项目主要内容都放在src目录下，以下是src目录的目录结构

```bash
├── .husky                    git commit前的校验
├── deploy                    在k8s上持续集成的配置文件
├── loaders                   在k8s上持续集成的配置文件
    ├—— vue-config-loader     用于自动生成路由
├── public                    打包所需静态资源
├──  src                      项目主要代码
    ├── apis                  存放与后端交互的接口请求
    └── assets                项目静态资源
        └── images            图片资源
    ├── components            业务组件
    ├── directive             自定义指令
    ├── icons                 自定义图标资源
    ├── router                路由配置
    ├── mixins                Vue组件中可复用功能
    ├── plugin                公共组件的引入入口
    ├── router                路由配置
    ├── store                 Vuex配置
    ├── utils                 封装工具函数
      └── lib                  与业务无关的工具函数
    ├── views                 页面文件
      └── modules              存放生成的前端页面
    ├── public-path.js        qiankun微前端必要文件
    └── setting.js           项目配置文件
├── Dockerfile                在k8s上持续集成的配置文件
└── Jenkinsfile               在k8s上持续集成的pipe文件示例
```

## 安装

```shell
# 设置npm私有仓库
npm config set registry http://10.99.180.187:8081/repository/npm-group/

# 安装依赖
npm install

# 启动服务
npm run serve
```

## 介绍

前端模板工程集成了基础平台的登录模块，内置了一些项目通用的组件
开发环境登录用户名： admin/Aa123456?!

[前端基础组件文档](https://test-docs.jxcc.com/PC/)

前端模板工程提供功能

| 功能                   | 介绍                                                         |
| ---------------------- | ------------------------------------------------------------ |
| 登录                   | 集成了基础平台的登录模块                                     |
| 字典模块               | 自带字典模块，可直接连后台使用，提供下拉组件、展示组件供使用 |
| 文件上传下载           | 文件上传下载方法已与后台功能联通                             |
| 自动注册路由           | 能根据新增的vue文件自动添加路由                              |
| 权限管理               | 集成基础平台的菜单、按钮管理权限                             |
| 内置通用组件、公共组件 | [组件介绍地址](https://test-docs.jxcc.com/)                  |
| 内置基本组件示例       |                                                              |
## 开发介绍

### 项目配置修改
开发之前需要再setting.js修改对应自己项目的系统name和系统code
- name与package.json中name一直
- systemCode 为基础平台注册的系统code
- requireAuth 是否打开全局按钮权限检查

```
module.exports = {
  /**
   * 项目名称
   */
  name: 'pc-template',
  /**
   * 系统code
   */
  systemCode: 'demo',
  /**
   * 是否检查权限
   */
  requireAuth: true
}
```
### 路由
模板工程会根据src/views/modules文件路径自动生成路由到src/router/.auto.js文件内
![image.png](http://10.99.186.37:80/group1/M00/01/B8/CmO6JWStFZmAXuE5AALUo-kw4p4289.png)
页面内的路由meta配置使用<config>标签配置，路由插件会自解析
注意：<config>标签内的内容为标准json
![image.png](http://10.99.186.37:80/group1/M00/01/B8/CmO6JWSuEKyAAyQiAALeK883EV0675.png)
#### 注册路由菜单
添加菜单 **路由地址对应的为路由path**
![image.png](http://10.99.186.37:80/group1/M00/01/B8/CmO6JWStF1CAbJCKAAFucTLuvFg305.png)
#### keep-live
keep-live默认15个 
![image.png](http://10.99.186.37:80/group1/M00/01/B9/CmO6JWSuFmiAXigZAALH-5OIk9E261.png)
#### 开发注意

- 路由跳转 统一使用path+query
- 在本地开发时，为了方便开发，默认不会根据菜单配置重置路由，可以根据路由地址直接访问
- 在非本地开发是，会根据菜单配置重置路由 （是否打开和关闭可自行决定）
![image.png](http://10.99.186.37:80/group1/M00/01/B8/CmO6JWSuEB6AQ53CAAM_mGRkFSg259.png)

### 代理配置
项目代理统一放置在proxy-table.js中，vue.config.js会引用
```js
/*
 * @Descripttion: 本地运行代理设置
 * @Version: 1.0
 * @Author: qinwc qinwc@jxcc.com
 * @Date: 2022-06-02 08:35:50
 */
module.exports = {
  devServer: {
    // 监听端口
    port: 8670,
    // 关闭主机检查，使微应用可以被 fetch
    // disableHostCheck: true,
    // 配置跨域请求头，解决开发环境的跨域问题
    headers: {
      'Access-Control-Allow-Origin': '*'
    },
    proxy: {
      '/gateway': {
        // target: 'https://devbaseplatform.jxcc.com', // 基础平台开发环境
        target: 'http://newtestbaseplatform.jxcc.com/', // 基础平台测试环境
        // target: 'http://baseplatform.jxcc.com/', // 基础平台正式环境环境
        changeOrigin: true,
        logLevel: 'debug',
        pathRewrite: {
          '^/gateway': '/gateway'
        }
      }
    },
    hot: true,
    client: {
      logging: 'error',
      overlay: {
        errors: true,
        warnings: false
      }
    }
  }
}
```
### 后端API定义
接口统一定义在src/api文件夹下，按功能模块区分放置在modules文件夹内
![image.png](http://10.99.186.37:80/group1/M00/01/B9/CmO6JWSuGGKAe5ZIAANn4h5b6yw990.png)
### Vue prototype 挂载
统一定义在plugin/vue-prototype.js文件内
![image.png](http://10.99.186.37:80/group1/M00/01/B9/CmO6JWSuGt6AVTENAANeV8ARzs8251.png)
### 全局组件和插件初始化
统一定义在plugin/index.js文件内
![image.png](http://10.99.186.37:80/group1/M00/01/B9/CmO6JWSuGz-AblwqAAJ03k1X9HY181.png)
### 基础组件扩展组件
基础组件扩展组件统一定义在src/components/TrExtendComp文件内
![image.png](http://10.99.186.37:80/group1/M00/01/B9/CmO6JWSuPEGAUOEqAAFL5qmE-FU825.png)
### 主题定义配置
在app.vue内设置theme对象
![image.png](http://10.99.186.37:80/group1/M00/01/B9/CmO6JWSuPPGAdDVoAAJCrbijbbU168.png)
### 单元测试
项目要求components文件公共组件编写单元测试
#### 测试配置
项目根目录下jest.config.js文件
```js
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
```
#### 测试用例编写
测试用例编写统一在 src/tests/unit/components文件夹内
测试用例文件命名规则 组件名.spec.js
#### 测试报告
执行命令
```shell
npm run test:unit
```
测试报告将会生成在项目根目录下coverage文件夹内

参考文档：[jest](https://www.jestjs.cn/)；[vue-test-utils](https://v1.test-utils.vuejs.org/zh/)