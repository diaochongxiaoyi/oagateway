/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-05-18 20:33:45
 */
import Vue from 'vue'
import store from '@/store'
import Router from 'vue-router'
import Layout from '@/views/layout'
import API from '../components/ArchiveConfig/api'
import { trRequestPost } from '@jxcc/tr-plugin-request'
import { systemCode } from '@/settings'
import staticRouter from './static-router'
import { commonGet, commonPost } from '@/utils/common-request'
import autoRouter from './.auto'
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import {
  routerData as workflowLiteRouter,
  setLiteSysCode,
  getLiteSysCode,
  setFilePreviewEvent,
  setFileDownloadEvent,
  setWorkFlowArchiveEvent,
  setWorkflowDesignCallback,
  setFormDownloadCallback
} from '@jxcc/tr-workflow-lite'
import { routerData as formDesignLiteRouter, setLiteSysCode as setFormSysCode } from '@jxcc/tr-form-design-lite'
setLiteSysCode('oaGateway')
setFormSysCode('oaGateway')
setWorkFlowArchiveEvent(({ type, processInfo, idEditDisabled }) => {
  store.dispatch('workFlowArchiveEvent', processInfo)
  store.dispatch('workFlowArchiveType', type)
  store.dispatch('workFlowArchiveEdit', idEditDisabled)
  console.log('workFlowArchiveEvent', processInfo, type, idEditDisabled)
})
setFilePreviewEvent(({ type, data }) => {
  let file
  if (data.fileType) {
    file = data
  } else {
    file = data.file
  }
  const fileType = file.fileType
  if (
    fileType.indexOf('pdf') > -1 ||
    fileType.indexOf('xls') > -1 ||
    fileType.indexOf('xlsx') > -1 ||
    fileType.indexOf('doc') > -1 ||
    fileType.indexOf('docx') > -1 ||
    fileType.indexOf('rar') > -1 ||
    fileType.indexOf('zip') > -1 ||
    fileType.indexOf('jpg') > -1 ||
    fileType.indexOf('jpeg') > -1 ||
    fileType.indexOf('png') > -1
  )
    store.dispatch('fetchPreviewFile', file)
  else {
    Vue.prototype.$message.warning('暂不支持预览的文件类型:' + fileType)
  }
})
setWorkflowDesignCallback(({ type, data }) => {
  console.log('workflowDesignCallback:', type, data)
  // 除开返回后 提交数据
  const archiveSaveModel = store.state.workflow.archiveSaveModel
  if (type != 'back' && archiveSaveModel && Object.keys(archiveSaveModel).length > 0) {
    console.log('archiveSaveModel:', archiveSaveModel)
    const apiName = archiveSaveModel.id ? 'updateById' : 'save'
    trRequestPost(API[apiName], archiveSaveModel).then(res => {
      if (res.code === 200) {
        // 成功后清空vuex中的数据
        store.commit('workflow/setArchiveSaveModel', {})
      }
    })
  } else {
    store.commit('workflow/setArchiveSaveModel', {})
  }
})
setFileDownloadEvent(({ type, data }) => {
  // 说明是多个文件，则批量下载
  if (Array.isArray(data)) {
    commonPost('common', 'downloadBatch', data, {
      responseType: 'blob'
    }).then(res => {
      if (res && res.type === 'application/json') {
        return
      } else {
        const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
        const downTitle = `${timestamp}.zip`
        filters.downloadFn(res.data, `${downTitle}`)
      }
    })
    return
  }
  let file
  if (data.fileType) {
    file = data
  } else {
    file = data.file
  }
  const a = document.createElement('a')
  a.style.display = 'none'
  a.download = file.fileName // 自定义下载的文件名
  a.href = '/' + file.fileUri
  a.click()
})
setFormDownloadCallback(params => {
  console.log(params)
  commonGet('workflow-instance', 'commonPrintNew', params, { responseType: 'blob' }).then(res => {
    if (res) {
      const blob = new Blob([res.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = params.fileName + '.pdf' // 设置下载的文件名
      link.click()
      window.URL.revokeObjectURL(url) // 释放URL对象
    }
  })
})
console.log('workflowLiteRouter = ', workflowLiteRouter)
console.log('formDesignLiteRouter = ', formDesignLiteRouter)
Vue.use(Router)
// 从产生的autoRouter中分出独立页面
const independent = autoRouter.filter(item => {
  return item.meta.independent
})
const dependent = autoRouter.filter(item => {
  return !item.meta.independent
})
const dynamicRouter = [...dependent]
// 外部业务系统
const outerLiteSysRouter = [...workflowLiteRouter, ...formDesignLiteRouter]
export const constantRoutes = [
  ...staticRouter,
  {
    path: '/',
    component: Layout,
    children: [...dynamicRouter, ...outerLiteSysRouter] // 放在children是因为outerLiteSysRouter是管理系统
  }
]

const createRouter = routes =>
  new Router({
    mode: 'history',
    scrollBehavior: () => ({ y: 0 }),
    routes: routes,
    base: window.__POWERED_BY_QIANKUN__ ? `/main/${systemCode}` : ''
  })

const router = createRouter(constantRoutes)
// 重置路由
export function resetRouter(routers = []) {
  const newRouter = createRouter([...staticRouter, ...routers])
  router.matcher = newRouter.matcher
}

export function resetRouterWithMenu(menuMap) {
  // 将系统自动生成的路由和外部lite类型引入的路由合在一起
  const allRouters = [...outerLiteSysRouter, ...autoRouter]
  const realRouters = allRouters.filter(it => {
    if (menuMap.has(it.path)) {
      // 同步菜单服务端配置的名称
      it.meta.title = menuMap.get(it.path).name
      return true
    }
    return false
  })
  const newRouter = createRouter([
    ...staticRouter,
    {
      path: '/',
      component: Layout,
      children: [...realRouters]
    }
  ])
  router.matcher = newRouter.matcher
}

const originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => err)
}

// 保存原始的 router.go 方法
const originalGo = Router.prototype.go
Router.prototype.go = function go(location) {
  // 解决从im进入返回无效的问题
  const url = new URL(window.location.href)
  const path = String(url.pathname)
  const params = String(url.searchParams)
  if (location === -1) {
    if (params.includes('enterFrom') && params.includes('pcim')) {
      const paths = path.split('/')
      // 协同审批待办特殊逻辑
      if (path.includes('single-approveFlow')) {
        return originalPush.call(this, '/collaborative-approval/todo-list')
      }
      return originalPush.call(this, '/' + paths[1])
    }
  }

  return originalGo.call(this, location)
}

export default router
