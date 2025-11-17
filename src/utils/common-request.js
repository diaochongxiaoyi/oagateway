import { trRawRequest } from '@jxcc/tr-plugin-request'
import api from '@/apis'
import CryptoJS from 'crypto-js'

/**
 * get 方法
 * @param {*} apimod
 * @param {*} apiName
 * @param {*} params
 * @param {*} config
 * @returns
 */
export function commonGet(apimod, apiName, params = {}, config = {}) {
  const options = commonData(apimod, apiName, 'GET')
  options.url = compatPathParams(params, options.url)
  options.params = params
  return trRawRequest({ ...options, ...config })
}
/**
 * post 方法
 * @param {*} apimod
 * @param {*} apiName
 * @param {*} data
 * @param {*} config
 * @returns
 */
export function commonPost(apimod, apiName, data = {}, config = {}) {
  const options = commonData(apimod, apiName, 'POST')
  options.url = compatPathParams(data, options.url)
  //启用加密
  options.data = data

  //启用防篡改
  if (config.md5) {
    options.sign = CryptoJS.MD5(sortDataStr(data)).toString().toUpperCase()
  }
  return trRawRequest({ ...options, ...config })
}

//对参数进行排序 依照字母顺序
function sortDataStr(data) {
  const sortKeyData = {}
  const keys = Object.keys(data)
  for (const key of keys) {
    sortKeyData[key] = data[key]
  }
  console.log(JSON.stringify(sortKeyData))
  return JSON.stringify(sortKeyData)
}

/**
 * put 方法
 * @param {*} apimod
 * @param {*} apiName
 * @param {*} params
 * @param {*} config
 * @returns
 */
export function commonPut(apimod, apiName, params = {}, config = {}) {
  const options = commonData(apimod, apiName, 'PUT')
  options.data = params
  //启用加密
  //启用防篡改
  if (config.md5) {
    options.sign = CryptoJS.MD5(sortDataStr(params)).toString().toUpperCase()
  }
  return trRawRequest({ ...options, ...config })
}

/**
 * delete 方法
 * @param {*} apimod
 * @param {*} apiName
 * @param {*} params
 * @param {*} config
 * @returns
 */
export function commonDelete(apimod, apiName, params = {}, config = {}) {
  const options = commonData(apimod, apiName, 'DELETE')
  options.url = compatPathParams(params, options.url)
  options.params = params
  return trRawRequest({ ...options, ...config })
}

/**
 * 自带缓存的get方法
 * @param {*} apimod
 * @param {*} apiName
 * @param {*} params
 * @param {*} config
 * @returns
 */
export function commonCacheGet(apimod, apiName, params = {}, config = {}) {
  const options = commonData(apimod, apiName, 'GET')
  options.url = compatPathParams(params, options.url)
  options.params = params
  options.cache = true
  return trRawRequest({ ...options, ...config })
}

export default {
  commonGet,
  commonPost,
  commonPut,
  commonDelete,
  commonCacheGet,
  api
}

/**
 * api转换
 * @param {*} apimod
 * @param {*} apiName
 * @param {*} method
 * @returns
 */
function commonData(apimod, apiName, method) {
  const options = {}
  options.url = api[apimod][apiName]
  options.method = method
  return options
}

/**
 * 处理 url path传参数
 * @param {*} data
 * @param {*} url
 * @returns
 */
function compatPathParams(data, url) {
  if (url.includes('{') && url.includes('}')) {
    for (const key in data) {
      const keys = '{' + key + '}'
      url = url.replace(keys, data[key])
    }
  }
  return url
}
