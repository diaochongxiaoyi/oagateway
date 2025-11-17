/*
 * @Descripttion: 初始化request
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-06-02 16:06:14
 */
import axios from 'axios'
import { initRequest } from '@jxcc/tr-plugin-request'
import { systemCode } from '@/settings'
import store from '@/store'
import router from '@/router'
import { aesDecrypt, rsaDecrypt } from '@/utils/security'
// import { publicKey, privateKey } from '../settings'
let requestNum = 0
let timer = null
let loadingInstance = null

// 请求loading 计数
const startLoading = () => {
  if (requestNum === 0) {
    // 接口请求时间在300ms以内不loading
    timer = setTimeout(() => {
      loadingInstance = window.ELEMENT.Loading.service({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
    }, 300)
  }
  requestNum++
}

const closeLoading = () => {
  if (requestNum <= 0) return
  requestNum--
  if (requestNum === 0) {
    clearInterval(timer)
    setTimeout(() => {
      loadingInstance && loadingInstance.close()
    }, 500)
  }
}
/**
 * 初始化
 * @param {*} store
 * @param {*} router
 */
const initRquestPlugin = () => {
  // 获取token
  const getToken = () => {
    return store.state.user.token
  }

  const getPublicKey = () => {
    return store.state.user.publicKey
  }

  const getPrivateKey = () => {
    return store.state.user.privateKey
  }

  initRequest({
    // 是否启用数据传输加解密
    // encrypt: false,
    // 加解密使用公钥
    // publicKey: 'xxxxxxxx',
    // privateKey: 'xxxxxxxx',
    // 是否启用数据防篡改
    // md5: false,
    timeout: 60000,
    paramsSerializer: {
      encode: params => {
        return encodeURIComponent(params)
      }
    },
    requestInterceptor: config => {
      if (!config.hideLoading) {
        startLoading()
      }
      // 是否需要设置 token
      const isToken = (config.headers || {}).isToken === false
      // 所有请求都要带上对应的syscode  在 settings.js 中配置
      config.headers['syscode'] = systemCode
      if (config.sign) {
        config.headers['md5-sign'] = config.sign
      }
      if (getToken() && !isToken) {
        // 让每个请求携带自定义token 请根据实际情况自行修改
        config.headers['accessToken'] = getToken()
      }
      if (getPublicKey()) {
        config.publicKey = getPublicKey()
      }
      if (getPrivateKey()) {
        config.privateKey = getPrivateKey()
      }
      return config
    },
    requestInterceptorCatch: error => {
      closeLoading()
      return Promise.reject(error)
    },
    responseInterceptor: res => {
      closeLoading()
      // 未设置状态码则默认成功状态
      const code = res.data.code || res.data.status || 200
      // 获取错误信息
      if (code === 401) {
        const redirect = encodeURI(window.location.href)
        const url = `${res.data.result}?redirect=${redirect}`
        window.location.href = url
        return Promise.reject('error')
      } else if (code === 1401) {
        // 状态码1401 代表cookie过期，需要跳转到单点登录的页面
        store.commit('CLEAR_USER')
        router.push('/login')
        const redirect = encodeURI(window.location.href)
        window.location.href = `${res.data.result}?redirect=${redirect}`
        return Promise.reject(res.data)
      } else if (code !== 200) {
        try {
          if (res.config.url === '/gateway/api/user/updatePassword') {
            return Promise.reject('passwordError')
          } else if (res.data.message?.includes('会签分支或人员已有选择，请重新提交')) {
            return Promise.reject(res.data)
          } else {
            window.ELEMENT.Message({ message: res.data.message || res.data.msg, type: 'error' })
            return Promise.reject(res.data)
          }
        } catch (error) {
          window.ELEMENT.Message({ message: '哎呀，服务响应出现问题啦！', type: 'error' })
          return Promise.reject(res.data)
        }
      } else {
        const responseType = res.request.responseType
        if (responseType && (responseType.toLowerCase() === 'arraybuffer' || responseType === 'blob')) {
          return res
        } else {
          const json = { ...res.data }
          if (json.result && json.result.aesKeyByRsa) {
            const key = rsaDecrypt(json.result.aesKeyByRsa)
            console.log(key)
            const newData = aesDecrypt(key, json.result.data)
            console.log(newData)
            json.result = JSON.parse(newData)
            return json
          } else {
            return json
          }
        }
      }
    },
    responseInterceptorCatch: error => {
      closeLoading()
      let msg
      const { message, response } = error
      if (response?.data?.message) {
        msg = response.data.message
      } else if (axios.isCancel(error)) {
        msg = '请勿重复请求'
      } else if (message === 'Network Error') {
        msg = '后端接口连接异常'
      } else if (message.includes('timeout')) {
        msg = '系统接口请求超时'
      } else if (message.includes('Request failed with status code')) {
        msg = '系统接口' + message.substr(message.length - 3) + '异常'
      } else if (message.includes('开启了传输加密')) {
        msg = message
      }
      window.ELEMENT.Message({ message: msg, type: 'error' })
      return Promise.reject(error)
    }
  })
}

export default initRquestPlugin
