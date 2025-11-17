<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-26 17:08:09
-->
<template>
  <div class="tr-login" :class="customClass">
    <div class="tr-login-logo" />
    <!-- 自定义页面内容 -->
    <slot></slot>
    <div class="tr-login-form-box">
      <username-form v-if="loginType === 'username'" :mobile="mobile" :rest-pwd="restPwd" :login-func="loginFunc" />
      <mobile-form v-else-if="loginType === 'mobile'" :login-func="loginFunc" />
      <rest-pwd-form v-else-if="loginType === 'restPwd'" />
      <update-pwd-form v-else-if="loginType === 'updatePwd'" :login-info="loginInfo" />
    </div>
  </div>
</template>

<script>
import UsernameForm from './component/UsernameForm.vue'
import MobileForm from './component/MobileForm.vue'
import RestPwdForm from './component/RestPwdForm.vue'
import UpdatePwdForm from './component/UpdatePwdForm.vue'
import { LoginTypeEnum } from './constants'
export default {
  name: 'TrLoginForm',
  components: { UsernameForm, MobileForm, RestPwdForm, UpdatePwdForm },
  provide() {
    return {
      changeLoginType: this.changeLoginType,
      emitLoginSuccess: this.emitLoginSuccess
    }
  },
  props: {
    /** 是否开启重置密码 */
    restPwd: {
      type: Boolean,
      default: true
    },
    /** 是否开启手机验证码登录 */
    mobile: {
      type: Boolean,
      default: true
    },
    /** 自定义样式 修改页面背景/logo等 */
    customClass: {
      type: String,
      default: ''
    },
    /** 自定义登录方法 */
    loginFunc: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      loginType: LoginTypeEnum.USERNAME,
      loginInfo: {}
    }
  },
  methods: {
    changeLoginType(type, info) {
      this.loginType = type
      this.loginInfo = info
    },
    emitLoginSuccess(resp) {
      this.$emit('success', resp)
    }
  }
}
</script>

<style lang="scss"></style>
