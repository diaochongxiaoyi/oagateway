# 编码规范

## 一、Vue 项目规范

为了保证代码风格统一，建议统一使用 VS code 软件进行前端代码开发，并统一安装配置插件。

### VS code 环境配置

#### VS code 插件

`eslint`插件：用于代码格式检查，并实现代码保存后按要求自动格式化代码；

`vetur`插件：语法高亮显示；

`Prettier`: 用于`css` ` scss` ` less`的格式化；

`korofileheader`插件：头部注释插件，用于自动添加创建人、创建时间等头部信息。

`GitLens`插件：git 历史更新记录查看；

#### VS code 配置文件

模板中的配置文件路径：`.vscode/setting.json`，项目运行时会自动覆盖默认配置

```json
{
  // 使用vscode-icons主题
  "workbench.iconTheme": "vscode-icons",
  "fileheader.customMade": {
    "Descripttion": "",
    "Version": "1.0",
    "Author": "git config user.name && git config user.email",
    "Date": "Do not edit"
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
  "vetur.format.defaultFormatter.html": "prettyhtml",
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
    "prettyhtml": {
      "printWidth": 140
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

### Vue 编码基础

vue 项目规范以 Vue 官方规范 （​ ​https://cn.vuejs.org/v2/style-guide/​​） 中的 A 规范为基础，在其上面进行项目开发，故所有代码均遵守该规范。

请仔仔细细阅读 Vue 官方规范，切记，此为第一步。

#### 组件规范

1. 组件名为多个单词。
   组件名应该始终是多个单词组成（大于等于 2），且命名规范为 KebabCase 格式。

这样做可以避免跟现有的以及未来的 HTML 元素相冲突，因为所有的 HTML 元素名称都是单个单词的。

- ✅ 正例：

```js
export default {
  name: 'TodoItem'
  // ...
}
```

- ❌ 反例：

```js
export default {
  name: 'Todo',
  // ...
}
export default {
  name: 'todo-item',
  // ...
}
```

2. 组件文件名为大驼峰格式命名法：UserHome.vue（index.vue 除外）

- ✅ 正例：

```
components/
|- MyComponent.vue
```

- ❌ 反例：

```
components/
|- my-component.vue
|- myComponent.vue
```

3. 基础组件文件名为 base 开头，使用完整单词而不是缩写。

- ✅ 正例：

```
components/
|- BaseButton.vue
|- BaseTable.vue
|- BaseIcon.vue
```

- ❌ 反例：

```
components/
|- button.vue
|- table.vue
|- icon.vue
```

4. 和父组件紧密耦合的子组件应该以父组件名作为前缀命名

- ✅ 正例：

```
components/
|- TodoList.vue
|- TodoItem.vue
|- TodoButton.vue
|- UserProfileOptions.vue

```

- ❌ 反例：

```
components/
|- todo-list.vue
|- todo-list-item.vue
|- todo-list-item-button.vue
|- user-profile-options.vue
```

5. 在 Template 模板中使用组件，应使用 `kebab-case` 中划线，并且使用自闭合组件。

- ✅ 正例：

```html
<my-component></my-component>
```

- ❌ 反例：

```html
<!-- 在单文件组件、字符串模板和 JSX 中 -->
<MyComponent />
<Row><table :column="data"/></Row>
```

6. 组件的 data 必须是一个函数

   当在组件中使用 data 属性的时候 (除了 new Vue 外的任何地方)，它的值必须是返回一个对象的函数。因为如果直接是一个对象的话，子组件之间的属性值会互相影响。

- ✅ 正例：

```js
export default {
  data() {
    return {
      name: 'jack'
    }
  }
}
```

- ❌ 反例：

```
export default {
  data: {
    name: 'jack'
  }
```

7. Prop 定义应该尽量详细

- 必须使用 camelCase 驼峰命名

- 必须指定类型

- 必须加上注释，表明其含义

- 必须加上 required 或者 default，两者二选其一

- 如果有业务需要，必须加上 validator 验证

- ✅ 正例：

```js
props: {
  // 组件状态，用于控制组件的颜色
   status: {
     type: String,
     required: true,
     validator: function (value) {
       return [
         'succ',
         'info',
         'error'
       ].indexOf(value) !== -1
     }
   },
    // 用户级别，用于显示皇冠个数
   userLevel：{
      type: String,
      required: true
   }
}
```

8. 为组件样式设置作用域

- ✅ 正例：

```html
<template>
  <button class="btn btn-close">X</button>
</template>
<!-- 使用 `scoped` 特性 -->
<style scoped>
  .btn-close {
    background-color: red;
  }
</style>
```

- ❌ 反例：

```html
<template>
  <button class="btn btn-close">X</button>
</template>
<!-- 没有使用 `scoped` 特性 -->
<style>
  .btn-close {
    background-color: red;
  }
</style>
```

9. 如果特性元素较多，应该主动换行。

- ✅ 正例：

```html
<MyComponent foo="a" bar="b" baz="c"
    foo="a" bar="b" baz="c"
    foo="a" bar="b" baz="c"
 />
```

- ❌ 反例：

```html
<MyComponent foo="a" bar="b" baz="c" foo="a" bar="b" baz="c" foo="a" bar="b" baz="c" foo="a" bar="b" baz="c"/>
```

#### 模板中使用简单的表达式

    组件模板应该只包含简单的表达式，复杂的表达式则应该重构为计算属性或方法。复杂表达式会让你的模板变得不那么声明式。我们应该尽量描述应该出现的是什么，而非如何计算那个值。而且计算属性和方法使得代码可以重用。

- ✅ 正例：

```html
<template>
  <p>{{ normalizedFullName }}</p>
</template>
// 复杂表达式已经移入一个计算属性
computed: {
  normalizedFullName: function () {
    return this.fullName.split(' ').map(function (word) {
      return word[0].toUpperCase() + word.slice(1)
    }).join(' ')
  }
}
```

- ❌ 反例：

```html
<template>
  <p>
       {{
          fullName.split(' ').map(function (word) {
             return word[0].toUpperCase() + word.slice(1)
           }).join(' ')
        }}
  </p>
</template>
```

#### 指令都使用缩写形式

指令推荐都使用缩写形式，(用 `:` 表示 `v-bind:` 、用 `@` 表示` v-on:` 和用 `#` 表示 `v-slot:`)

- ✅ 正例：

```html
<input
  @input="onInput"
  @focus="onFocus"
>
```

- ❌ 反例：

```html
<input
  v-on:input="onInput"
  @focus="onFocus"
>
```

#### 标签顺序保持一致

单文件组件应该总是让标签顺序保持为 `template > script > style`

- ✅ 正例：

```html
<template>...</template>
<script>...</script>
<style>...</style>
```

- ❌ 反例：

```html
<template>...</template>
<style>...</style>
<script>...</script>
```

#### 必须为 v-for 设置键值 key

#### v-show 与 v-if 选择

如果运行时，需要非常频繁地切换，使用 v-show ；如果在运行时，条件很少改变，使用 v-if。

#### script 标签内部结构顺序

`components > props > data > computed > watch > filter > 钩子函数（钩子函数按其执行顺序） > methods`

### Vue 项目目录规范

#### 目录说明

目录名按照上面的命名规范，其中 components 组件用`大写驼峰`，其余除 components 组件目录外的所有目录均使用 `kebab-case` 命名。

```js
src                                  源码目录
|-- apis                              所有api接口
|-- assets                           静态资源，images, icons, styles等
|-- components                       公用组件
|-- constants                        常量信息，项目所有Enum, 全局常量等
|-- filters                          过滤器，全局工具
|-- mock                             模拟接口，临时存放
|-- router                           路由，统一管理
|-- store                            vuex, 统一管理
|-- utils                            封装工具函数
|-- views                            视图目录
|   |--layout                        布局组件
|   |--modules                       业务模块
|   	|-- role                     role模块名
|   	    |-- role-list.vue        role列表页面
|   	    |-- role-add.vue         role新建页面
|   	    |-- role-update.vue      role更新页面
|   	    |-- index.scss           role模块样式
|   	    |-- components           role模块通用组件文件夹
|   	|-- employee                 employee模块
```

1. api 目录

文件、变量命名要与后端保持一致。
此目录对应后端 API 接口，按照后端一个 controller 一个 api js 文件。若项目较大时，可以按照业务划分子目录，并与后端保持一致。
api 中的方法名字要与后端 api url 尽量保持语义高度一致性。
对于 api 中的每个方法要添加注释，注释与后端 swagger 文档保持一致。

- ✅ 正例：

```JS
// 后端 url： EmployeeController.java

/employee/add
/employee/delete/{id}
/employee/update

// 前端： employee.js
/apis/modules/employee.js
```

2. assets 目录
   assets 为静态资源，里面存放 images, styles, icons 等静态资源，静态资源命名格式为 kebab-case

```JS
|assets
|-- icons
|-- images
|   |-- background-color.png
|   |-- upload-header.png
|-- styles
```

3. components 目录
   此目录应按照组件进行目录划分，目录命名为`PascalCase` ，组件命名规则也为`PascalCase`

```JS
|components
|-- ErrorLog
|   |-- index.vue
|   |-- index.less
|-- MarkdownEditor
|   |-- index.vue
|   |-- index.js
|-- PascalCase
```

4. constants 目录
   此目录存放项目所有常量，如果常量在 vue 中使用，请使用 vue-enum 插件(​ ​https://www.npmjs.com/package/vue-enum​​)

目录结构：

```js
|constants
|-- index.js
|-- role.js
|-- employee.js

// 例子： employee.js

export const EMPLOYEE_STATUS = {
  NORMAL: {
    value: 1,
    desc: '正常'
  },
  DISABLED: {
    value: 1,
    desc: '禁用'
  },
  DELETED: {
    value: 2,
    desc: '已删除'
  }
};
export const EMPLOYEE_ACCOUNT_TYPE = {
  QQ: {
    value: 1,
    desc: 'QQ登录'
  },
  WECHAT: {
    value: 2,
    desc: '微信登录'
  },
  DINGDING: {
    value: 3,
    desc: '钉钉登录'
  },
  USERNAME: {
    value: 4,
    desc: '用户名密码登录'
  }
};
export default {
  EMPLOYEE_STATUS,
  EMPLOYEE_ACCOUNT_TYPE
};
```

5. router 与 store 目录
   这两个目录一定要将业务进行拆分，不能放到一个 js 文件里。

- router 尽量按照 views 中的结构保持一致

- store 按照业务进行拆分不同的 js 文件

6. views 目录
   命名要与后端、router、api 等保持一致

`components` 中组件命名要使用 `PascalCase` 规则，其他使用`kebab-case`规则

```js
|-- modules                                    视图目录
|   |-- role                                 role模块名
|   |   |-- role-list.vue                    role列表页面
|   |   |-- role-add.vue                     role新建页面
|   |   |-- role-update.vue                  role更新页面
|   |   |-- index.less                      role模块样式
|   |   |-- components                      role模块通用组件文件夹
|   |   |   |-- RoleHeader.vue             role头部组件
|   |   |   |-- RoleModal.vue              role弹出框组件
|   |-- employee                            employee模块
|   |-- behavior-log                        行为日志log模块
|   |-- code-generator                      代码生成器模块
```

#### 注释说明

整理必须加注释的地方

- 公共组件使用说明
- api 目录的接口 js 文件必须加注释
- store 中的 state, mutation, action 等必须加注释
- vue 文件中的 template 必须加注释，若文件较大添加 start end 注释
- vue 文件的 methods，每个 method 必须添加注释
- vue 文件的 data, 非常见单词要加注释

#### 其他

1. 尽量不要手动操作 DOM
   因使用 vue 框架，所以在项目开发中尽量使用 vue 的数据驱动更新 DOM，尽量（不到万不得已）不要手动操作 DOM，包括：增删改 dom 元素、以及更改样式、添加事件等。

2. 删除无用代码
   因使用了 git/svn 等代码版本工具，对于无用代码必须及时删除，例如：一些调试的 console 语句、无用的弃用功能代码。

## 二、编程规约

### 命名规范

前端命名可总结如下：

1. 类命名是名词，表示一个对象，采用大驼峰命名法：`class Account`
2. 方法命名是动词或动宾短语，表示一个动作，采用小驼峰命名法：`function translateArticle()`
3. 变量命名，采用小驼峰命名法：`userName`
4. 常量命名，采用大写蛇形命名法：`MAX_NUM`
5. 文件模块命名，采用串行命名法：`export-excel.js`
6. 组件命名，采用大驼峰命名法：`UserHome.vue`（index.vue 除外）
7. css 类命名，采用串行命名法：`.header-logo`
8. 图片命名，采用串行命名法：`add-plus.png`
9. 目录命名，采用串行命名法：`user-list`
10. 项目命名，采用串行命名法：`flow-portal`

#### 项目命名

全部采用小写方式，以中线分隔。

- ✅ 正例： `​​mall-management-system​​`
- ❌ 反例： `mall_management-system / mallManagementSystem`

#### 目录命名

全部采用小写方式， 以中划线分隔，有复数结构时，要采用复数命名法， 缩写不用复数。

- ✅ 正例： `​​scripts/styles/components/images/utils/layouts/demo-styles/demo-scripts/img/doc​​`

- ❌ 反例：` ​​script/style/demo_scripts/demoStyles/imgs/docs​​`

【特殊】VUE 的项目中的 ​​components​​​ 中的组件目录，使用 ​​kebab-case​​ 命名。

- ✅ 正例：` ​​head-search/page-loading/authorized/notice-icon​​`
  `
- ❌ 反例：`​​HeadSearch/PageLoading​​`

【特殊】VUE 的项目中的除 ​​components​​​ 组件目录外的所有目录也使用 ​​kebab-case​​ 命名。

- ✅ 正例： ​​`page-one/shopping-car/user-management​​`

- ❌ 反例： ​​`ShoppingCar/UserManagement​​`

#### JS、CSS、SCSS、HTML、PNG 文件命名

全部采用小写方式， 以中划线分隔。

- ✅ 正例：`render-dom.js/signup.css/index.html/company-logo.png​​`

- ❌ 反例： `​​renderDom.js/UserManagement.html​​`

#### 命名严谨性

代码中的命名严禁使用拼音与英文混合的方式，更不允许直接使用中文的方式。 说明：正确的 英文拼写和语法可以让阅读者易于理解，避免歧义。注意，即使纯拼音命名方式也要避免采用

- ✅ 正例：`​​henan/luoyang/rmb` 等国际通用的名称，可视同英文 ​​

- ❌ 反例： `​​DaZhePromotion [打折] / getPingfenByName() [评分] / int 某变量 = 3​​`

杜绝完全不规范的缩写，避免望文不知义：

- ❌ 反例： ​​`AbstractClass​​​`“缩写”命名成 `​​AbsClass`​​​；`​​condition`​​​ “缩写”命名成 `​​condi`​​，此类随意缩写严重 降低了代码的可阅读性。

### HTML 规范 （Vue Template 同样适用）

#### HTML 类型

推荐使用 HTML5 的文档类型申明：

（建议使用 text/html 格式的 HTML。避免使用 XHTML。XHTML 以及它的属性，比如 application/xhtml+xml 在浏览器中的应用支持与优化空间都十分有限）。

1. 规定字符编码

2. IE 兼容模式

3. 规定字符编码

4. doctype 大写

- ✅ 正例：

```html
<!DOCTYPE html>
<html>
  <head>
    <meta http-equiv="X-UA-Compatible" content="IE=Edge" />
    <meta charset="UTF-8" />
    <title>Page title</title>
  </head>
  <body>
    <img src="images/company-logo.png" alt="Company">
  </body>
</html>
```

#### 缩进

缩进使用 2 个空格（一个 tab）；

嵌套的节点应该缩进。

#### 分块注释

在每一个块状元素，列表元素和表格元素后，加上一对 HTML 注释。

#### 语义化标签

HTML5 中新增很多语义化标签，所以优先使用语义化标签，避免一个页面都是 div 或者 p 标 签。

- ✅ 正例

```html
<header></header>
<footer></footer>
```

- ❌ 反例

```html
<div>
  <p></p>
</div>
```

#### 引号

使用双引号(" ") 而不是单引号(’ ') 。

- ✅ 正例

```html
<div class=”box”></div>
```

- ❌ 反例

```html
<div class=’box’></div>
```

### CSS 规范

#### 命名

    ID 和 class 的名称总是使用可以反应元素目的和用途的名称，或其他通用的名称，代替表象和 晦涩难懂的名称。

1. 类名使用小写字母，以中划线分隔

2. id 采用驼峰式命名

3. scss 中的变量、函数、混合、placeholder 采用驼峰式命名

- ✅ 正例

```css
.heavy {
  font-weight: 800;
}
.important {
  color: red;
}
.card-list {
  color: red;
}
```

- ❌ 反例

```css
.fw-800 {
  font-weight: 800;
}
.red {
  color: red;
}
.cardList{
  color: red;
}
```

#### 选择器

1. css 选择器中避免使用标签名

从结构、表现、行为分离的原则来看，应该尽量避免 css 中出现 HTML 标签，并且在 css 选择 器中出现标签名会存在潜在的问题。

2. 使用直接子选择器

很多前端开发人员写选择器链的时候不使用 直接子选择器（注：直接子选择器和后代选择器的
区别）。有时，这可能会导致疼痛的设计问题并且有时候可能会很耗性能。然而，在任何情况下，
这是一个非常不好的做法。如果你不写很通用的，需要匹配到 DOM 末端的选择器， 你应该总 是考虑直接子选择器。

- ✅ 正例

```css
.content > .title {
  font-size: 2rem;
}
```

- ❌ 反例

```css
.content .title {
  font-size: 2rem;
}
```

#### 尽量使用缩写属性

- ✅ 正例

```css
border-top: 0;
font: 100%/1.6 palatino, georgia, serif;
padding: 0 1em 2em;
```

- ❌ 反例

```css
border-top-style: none;
font-family: palatino, georgia, serif;
font-size: 100%;
line-height: 1.6;
padding-bottom: 2em;
padding-left: 1em;
padding-right: 1em;
padding-top: 0;
```

### Javascript 规范

#### 命名

1. 采用小写驼峰命名 `lowerCamelCase`，代码中的命名均不能以下划线， 也不能以下划线或美元符号结束

- ❌ 反例： `name- / name_ / name$`

2. 方法名、参数名、成员变量、局部变量都统一使用 `lowerCamelCase` 风格，必须遵从驼峰形式

- ✅ 正例：`localValue / getHttpMessage() / inputUserId`

其中 method 方法命名必须是 动词 或者 动词+名词 形式

- ✅ 正例： `saveShopCarData /openShopCarInfoDialog`

- ❌ 反例：` save / open / show / go`

特此说明，增删查改，详情统一使用如下 5 个单词，不得使用其他（目的是为了统一各个端）

`add / update / delete / detail / get `

3. 常量命名全部大写，单词间用下划线隔开，力求语义表达完整清楚， 不要嫌名字长

- ✅ 正例： `MAX_STOCK_COUNT`

- ❌ 反例： `MAX_COUNT`

#### 代码格式

1. 使用 2 个空格进行缩进

- ✅ 正例：

```js
if (x < y) {
  x += 10
} else {
  x += 1
}
```

2. 不同逻辑、不同语义、不同业务的代码之间插入一个空行分隔开来以 提升可读性

   tip: 说明：任何情形，没有必要插入多个空行进行隔开。

#### 字符串

统一使用单引号(‘)，不使用双引号(“)。这在创建 HTML 字符串非常有好处：

- ✅ 正例:

```js
let str = 'foo'
let testDiv = '<div id="test"></div>'
```

- ❌ 反例：

```js
let str = 'foo'
let testDiv = "<div id='test'></div>"
```

#### 对象声明

1. 使用字面值创建对象

- ✅ 正例：

```js
let user = {};​​
```

- ❌ 反例：

```js
 ​​let user = new Object();​​
```

2. 使用字面量来代替对象构造器

- ✅ 正例：

```js
var user = { age: 0, name: 1, city: 3 };​​
```

- ❌ 反例：

```js
var user = new Object()
user.age = 0
user.name = 0
user.city = 0
```

#### 使用 ES6+

必须优先使用 ES6+ 中新增的语法糖和函数。这将简化你的程序，并让你的代码更加灵活和可复 用。比如箭头函数、await/async ， 解构， let ， for…of 等等。

#### 括号

下列关键字后必须有大括号（即使代码块的内容只有一行）：`if, else, for, while, do, switch, try,catch, finally, with`

- ✅ 正例：

```js
if (condition) {
  doSomething()
}
```

- ❌ 反例：

```js
if (condition) doSomething()
```

#### undefined 判断

永远不要直接使用 `undefined` 进行变量判断；使用 typeof 和字符串’undefined’对变量进行判断。

- ✅ 正例：

```js
if (typeof person === 'undefined') { ... }
```

- ❌ 反例：

```js
if (person === undefined) { ... }
```

#### 条件判断和循环最多三层

    条件判断能使用三目运算符和逻辑运算符解决的，就不要使用条件判断，但是谨记不要写太长的 三目运算符。如果超过 3 层请抽成函数，并写清楚注释。

#### this 的转换命名

对上下文 this 的引用只能使用 `self` 来命名。

## 三、Git 规范

#### git commit 规范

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

```text
fix: 用户查询缺少username属性
feat: 用户查询接口开发
```
