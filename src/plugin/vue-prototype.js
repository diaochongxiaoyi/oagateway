/*
 * @Descripttion: 挂载
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-11-11 11:03:21
 */
import { requireAuth } from '@/settings'
import { commonGet, commonPost, commonPut, commonDelete, commonCacheGet } from '../utils/common-request'
import { trRawRequest } from '@jxcc/tr-plugin-request'
import storage from '../utils/storage'
import dayjs from 'dayjs'
import utils from '../utils/lib'
import { Decimal } from 'decimal.js'
import store from '@/store'

export function injectToVue(Vue) {
  // 默认设置 element-ui size mini
  Vue.prototype.$ELEMENT = { size: 'mini' }
  // 原始request请求
  Vue.prototype.$https = trRawRequest
  // 包装请求
  Vue.prototype.$commonGet = commonGet
  Vue.prototype.$commonPost = commonPost
  Vue.prototype.$commonPut = commonPut
  Vue.prototype.$commonDelete = commonDelete
  Vue.prototype.$commonCacheGet = commonCacheGet
  // sessionStorage
  Vue.prototype.$storage = storage
  // dayjs 日期处理
  Vue.prototype.$dayjs = dayjs
  // decimal.js 计算处理
  Vue.prototype.$decimal = Decimal
  // 全局工具类
  Vue.prototype.$utils = utils
  Vue.prototype.$sync = utils.promise.sync

  Vue.prototype.$multiFormValidate = utils.common.multiFormValidate
  /**
   * 基础组件按钮权限控制
   */
  Vue.prototype.$buttonsPermissionHandle = buttons => {
    if (!requireAuth || store.getters.sysuser.username === 'admin') {
      return buttons
    } else {
      const permissionButtons = store.getters.permissionButton || []
      // 按钮resCode没有设置 不做检查
      const checkButton = buttons.filter(item => !item.resCode || (item.resCode && permissionButtons.includes(item.resCode)))
      return checkButton
    }
  }
  /**
   * 自定义表格 加载配置
   */
  Vue.prototype.$loadColumn = async params => {
    const response = await commonGet('common', 'getCommonTableSet', params)
    if (response.result.tableCol) {
      return {
        remoteColumn: JSON.parse(response.result.tableCol),
        remoteColumnId: response.result.id
      }
    } else {
      return {
        remoteColumn: [],
        remoteColumnId: null
      }
    }
  }
  /**
   * 自定义表格 保存配置
   */
  Vue.prototype.$saveColumn = async params => {
    params.userId = store.getters.sysuser.id
    const response = await commonPost('common', 'saveCommonTableSet', params)

    return response.result
  }

  /**
   * 多标签操作方法
   * @param {*} action
   * @param {*} data
   */
  Vue.prototype.$tabsHandle = (action, data) => {
    if (action == 'update') {
      store.dispatch('tabs/updateTab', data)
    } else if (action == 'del') {
      store.dispatch('tabs/delTab', data)
    }
  }
}
