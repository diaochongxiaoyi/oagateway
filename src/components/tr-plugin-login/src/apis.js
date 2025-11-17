/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-04-24 11:47:18
 */
import { trRequestPost, trRequestGet } from '@jxcc/tr-plugin-request'

const BASE_URL = '/gateway'

const apis = {
  // 登录
  login: BASE_URL + '/sso/login',
  // 退出登录
  logout: BASE_URL + '/sso/logout',
  // 获取图形验证码
  getCaptcha: BASE_URL + '/sso/kaptcha/generate',
  // 短信发送手机验证码
  loginByTelePhoneMessageSend: BASE_URL + '/sso/loginByTelePhone/messageSend/{phone}',
  // 邮箱密码找回发送验证码
  emailResetSendCode: BASE_URL + '/sso/loginFoundPassword/emailResetPasswordControl',
  // 邮箱密码找回发送验证码
  mobileResetSendCode: BASE_URL + '/sso/loginFoundPassword/messageResetPasswordControl',
  // 重置密码
  resetPassword: BASE_URL + '/sso/loginFoundPassword/checkVerificationCode',
  // 更具ticket获取token 基础平台用户服务
  onlineGetToken: BASE_URL + '/user/online/getToken',
  // 修改密码
  updatePassword: BASE_URL + '/user/user/forceChangePassword'
}

/**
 * 登录
 * @param {*} data
 * @param {*} headers
 * @returns
 */
export const login = async (data, config = {}) => {
  // 登录接口获取ticket
  let response = null
  try {
    response = await trRequestPost(apis.login, data, config)
  } catch (error) {
    // 初始密码时需要修改密码
    if (error.code === 14001) {
      return Promise.resolve(error)
    }
  }

  // 通过ticket转换token
  return trRequestGet(apis.onlineGetToken, { ticket: response.result.ticket })
}

/**
 * 获取图片验证码
 */
export const loginCaptcha = () => {
  return trRequestGet(apis.getCaptcha)
}

/**
 * 获取手机验证码
 */
export const loginPhoneCode = phone => {
  return trRequestPost(apis.loginByTelePhoneMessageSend, { phone })
}

/**
 * 重置密码
 * @param {*} data
 * @returns
 */
export const loginResetPassword = data => {
  return trRequestPost(apis.resetPassword, data)
}

/**
 * 重置密码 邮箱验证码
 * @param {*} data
 */
export const loginResetEmailCode = data => {
  return trRequestPost(apis.emailResetSendCode, data)
}

/**
 * 重置密码 短信验证码
 * @param {*} data
 */
export const loginResetMobileCode = data => {
  return trRequestPost(apis.mobileResetSendCode, data)
}

/**
 * 修改密码
 * @param {*} data
 */
export const updatePassword = data => {
  return trRequestPost(apis.updatePassword, data)
}
