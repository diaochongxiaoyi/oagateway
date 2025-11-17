/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-05-18 20:33:45
 */
import Vue from 'vue'
import Vuex from 'vuex'
import getters from './getters'
import vuexStoragePersistence from './persistence' // 'vuex-storage-persistence'
import dashboardStore from '@/designModule/js/store'

Vue.use(Vuex)

// https://webpack.js.org/guides/dependency-management/#requirecontext
const modulesFiles = require.context('./modules', true, /\.js$/)

// you do not need `import app from './modules/app'`
// it will auto require all vuex module from modules file
const modules = modulesFiles.keys().reduce((modules, modulePath) => {
  // set './app.js' => 'app'
  const moduleName = modulePath.replace(/^\.\/(.*)\.\w+$/, '$1')
  const value = modulesFiles(modulePath)
  modules[moduleName] = value.default
  return modules
}, {})

const store = new Vuex.Store({
  modules: {
    ...modules,
    dashboard: dashboardStore
  },
  getters,
  plugins: [
    vuexStoragePersistence({
      storage: window.sessionStorage,
      paths: ['user', 'tabs'],
      key: 'oa-gateway'
    })
  ]
})

export default store
