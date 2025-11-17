import Vue from 'vue'

import ElementUI, { Table } from 'element-ui'

const fixElTableErr = table => {
  const oldResizeListener = table.methods.resizeListener
  table.methods.resizeListener = function () {
    window.requestAnimationFrame(oldResizeListener.bind(this))
  }
}
fixElTableErr(Table)
Vue.use(ElementUI)

import TrUiCommon from '@jxcc/tr-ui-common'
import '@jxcc/tr-ui-common/lib/index.css'
Vue.use(TrUiCommon)

import TrUIPC from '@jxcc/tr-ui-pc'
import '@jxcc/tr-ui-pc/lib/index.css'
Vue.use(TrUIPC)

import TrPluginTable from '@jxcc/tr-plugin-table'
import '@jxcc/tr-plugin-table/lib/index.css'
Vue.use(TrPluginTable)

import TrUI from '@jxcc/tr-ui'
import '@jxcc/tr-ui/lib/tr-ui.css'
Vue.use(TrUI)

// 表单设计基础包
import trFormDesignCore from '@jxcc/tr-form-design-core'
import '@jxcc/tr-form-design-core/lib/index.css'
Vue.use(trFormDesignCore, { documentType: 'wps' })

// 工作流设计基础包
import trWorkflow from '@jxcc/tr-workflow'
import '@jxcc/tr-workflow/lib/index.css'
Vue.use(trWorkflow)

// 工作流审批组件
import trApprove from '@jxcc/tr-approve'
import '@jxcc/tr-approve/lib/index.css'
Vue.use(trApprove)

// 基础平台业务组件
import trComponentBase from '@jxcc/tr-component-base'
import '@jxcc/tr-component-base/lib/index.css'
Vue.use(trComponentBase)

import TrPluginBasePlatform from '@jxcc/tr-plugin-base-platform'
import '@jxcc/tr-plugin-base-platform/lib/index.css'
Vue.use(TrPluginBasePlatform)
