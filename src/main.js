import './public-path'
import Vue from 'vue'
import App from './App.vue'
import actions from '@/utils/actions'
import 'core-js/stable'
import 'regenerator-runtime/runtime'
// 基础css
import 'normalize.css/normalize.css'
import '@/assets/css/theme/main.scss'
import '@/assets/css/index.scss'
//导航css
import '@/assets/css/leftNav/left-navigation-bar.scss'
// 导入工作流，表单设计单体css
import { setupComponent, pluginManager } from '@jxcc/tr-form-design-core'
import '@jxcc/tr-workflow/lib/index.css'
import '@jxcc/tr-form-design-lite/lib/index.css'
import '@jxcc/tr-form-design-core/lib/index.css'
import '@jxcc/tr-workflow-lite/lib/index.css'
setupComponent(pluginManager) // 初始化 design-core里面的组件，必须要做的！！
import TrRichEditor from '@jxcc/tr-plugin-rich-editor/index'
import '@jxcc/tr-plugin-rich-editor/lib/index.css'
Vue.use(TrRichEditor, { url: '/tinymce/tinymce.min.js' })
// vuex
import store from './store'
// 路由
import router from '@/router'
import { resetRouter } from '@/router'
import '@/router/routers'
//注册水印
import watermark from './utils/waterMark'
Vue.prototype.$watermark = watermark
// 全局自定义directive
import directive from './directive'
import inputTrim from './directive/inputTrim'
Vue.directive('input-trim', inputTrim)
// 全局 mixins
import mixin from '@/mixins'
import { Table } from 'element-ui'

import './plugin'
import { injectToVue } from '@/plugin/vue-prototype'

// 铜锐基础UI
import TrUI from '@jxcc/tr-ui'
import '@jxcc/tr-ui/lib/tr-ui.css'
// 引入本地tr-form-search覆盖TrUI中tr-form-search
import TrFormSearch from '@/components/base/TrSearchForm'
Vue.use(TrFormSearch)
// 引入本地tr-form-search覆盖TrUI中tr-form-search
import TrFormSearchNext from '@/components/base/TrSearchFormNext'
Vue.use(TrFormSearchNext)
// 引入onlyoffice
import TrOnlyOffice from '@jxcc/tr-component-onlyoffice'
Vue.use(TrOnlyOffice)

//引入裁剪
import VueCropper from 'vue-cropper'
Vue.use(VueCropper)

// 引入封装好的代码编辑器
import TrMonacoEditor from '@jxcc/tr-plugin-monaco-editor'
import '@jxcc/tr-plugin-monaco-editor/lib/index.css'
Vue.use(TrMonacoEditor, {
  paths: {
    vs: '/monaco-editor/0.49.0/min/vs'
  }
})

// 基础平台业务组件
import trComponentBase from '@jxcc/tr-component-base'
import '@jxcc/tr-component-base/lib/index.css'
import { systemCode } from '@/settings'

// 注册主题
import { registerTheme } from '@/designModule/js/utils/registerConfig'
import { commonGet } from '@/utils/common-request'
import { trRequestGet } from '@jxcc/tr-plugin-request'
registerTheme()

// 解决 ElTable 自动宽度高度导致的「ResizeObserver loop limit exceeded」问题
const fixElTableErr = table => {
  const oldResizeListener = table.methods.resizeListener
  table.methods.resizeListener = function () {
    window.requestAnimationFrame(oldResizeListener.bind(this))
  }
}
fixElTableErr(Table)

Vue.use(TrUI)
Vue.use(trComponentBase)

// 全局mixin
Vue.mixin(mixin)
// 自定义 directive
Vue.use(directive)
// vue 挂载
injectToVue(Vue)

let instance = null

async function render(props) {
  Vue.config.productionTip = false
  const container = props ? props.container : undefined
  if (props) {
    // 注入 actions 实例
    actions.setActions(props)
    // eslint-disable-next-line no-unused-vars
    props.onGlobalStateChange((state, prevState) => {
      // state: 变更后的状态; prev 变更前的状态
      if (state.token) {
        store.commit('changeToken', state.token)
      }
    }, true)
  }

  store.commit('SET_LOAD_MENU', true)

  let userInfoResp
  // 集成到铜锐IM中运行
  const flag = window.electronProcess && window.electronProcess.version
  if (flag) {
    // 当前页面运行在electon中
    const ipcRenderer = window.electronProcess
    const getToken = ipcRenderer.sendSync('getStore', 'token')
    console.log('getToken', getToken)
    store.commit('CHANGE_TOKEN', getToken)
    let params = {}
    if (store.state.user.buss_organ_id) {
      params = { orgId: store.state.user.buss_organ_id }
    }
    userInfoResp = await trRequestGet('/gateway/user/online/getUserInfo', params, { headers: { isToken: true } })
  } else {
    // url中获取token打开
    // const currentUrl = new URL(window.location.href)
    // console.log(currentUrl, '当前url')
    // const searchParams = new URLSearchParams(currentUrl.search)
    // if (searchParams.has('ticket')) {
    //   console.log('getToken', searchParams.get('ticket'))
    //   const tokenRes = await trRequestGet('/gateway/user/online/getToken', { ticket: searchParams.get('ticket') })
    //   if (tokenRes.code === 200) {
    //     store.commit('CHANGE_TOKEN', tokenRes.result.accessToken)
    //     let params = {}
    //     if (store.state.user.buss_organ_id) {
    //       params = { orgId: store.state.user.buss_organ_id }
    //     }
    //     userInfoResp = await trRequestGet('/gateway/user/online/getUserInfo', params, { headers: { isToken: true } })
    //   }
    // }
    if (process.env.NODE_ENV !== 'development') {
      // 根据cookie获取登录信息
      if (store.state.user.buss_organ_id) {
        userInfoResp = await trRequestGet('/gateway/user/online/getUserInfo', { orgId: store.state.user.buss_organ_id })
      } else {
        userInfoResp = await trRequestGet('/gateway/user/online/getUserInfo')
      }
      store.commit('CHANGE_TOKEN', userInfoResp.result.accessToken)
    }
  }
  if (userInfoResp) {
    // const userInfoResp = await getUserInfo(params)
    // const userInfo = userInfoResp.result
    // userInfoResp.data = userInfoResp.result
    // userInfoResp.token = userInfoResp.result.accessToken
    // console.log('userInfoResp', userInfoResp)
    // // TODO 获取用户信息后做后续操作
    const systemList = userInfoResp.result.sysuserorg.filter(item => item.syscode === systemCode)
    store.commit('SET_SYSTEM_ID', systemList?.[0]?.sysid ?? '')
    store.commit('SAVE_USER', userInfoResp.result)
    // 允许加载菜单
    store.commit('SET_LOAD_MENU', true)
    setTimeout(() => {
      store.dispatch('getDictionaryList')
      store.dispatch('getAllPublicKey')
    }, 200)
  }

  // eslint-disable-next-line vue/require-name-property
  instance = new Vue({
    router,
    store,
    render: h => h(App)
  }).$mount(container ? container.querySelector('#micro-app-vue') : '#micro-app-vue')
}

// 检查子应用运行的环境，如果是独立运行，直接渲染节点
if (!window.__POWERED_BY_QIANKUN__) {
  render()
}
// bootstrap 只会在微应用初始化的时候调用一次，下次微应用重新进入时会直接调用 mount 钩子，不会再重复触发 bootstrap。
// 通常我们可以在这里做一些全局变量的初始化，比如不会在 unmount 阶段被销毁的应用级别的缓存等。
export async function bootstrap(props) {
  // console.log('bootsrap执行', props)
}
// 应用每次进入都会调用 mount 方法，通常触发渲染方法和一些初始化方法，例如设置动态路由
export async function mount(props) {
  render(props)
}
// 应用每次 切出/卸载 会调用的方法，通常在这里我们会卸载微应用的应用实例
export async function unmount() {
  console.log('子应用执行了一次unmount')
  resetRouter()
  store.commit('SET_LOAD_MENU', true)
  instance.$destroy()
  instance.$el.innerHTML = ''
}
// 参数更新执行的方法
export async function update(props) {
  // console.log('update props', props)
}
