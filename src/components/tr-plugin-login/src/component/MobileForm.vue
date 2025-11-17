<template>
  <el-form class="tr-login-form" label-position="top" :model="loginModel">
    <h3 class="tr-login-form-title">{{ t('tr.login.title', '欢迎 登录') }}</h3>
    <!-- 手机验证码登录 -->
    <el-form-item prop="username" :label="t('tr.login.phone', '手机号')">
      <el-input
        v-model.trim="loginModel.username"
        type="text"
        auto-complete="off"
        :placeholder="t('tr.login.phoneTip', '请输入手机号')"
        prefix-icon="el-icon-user-solid"
        @keyup.enter.native="connect"
      />
    </el-form-item>
    <el-form-item prop="password" :label="t('tr.login.phoneCode', '手机验证码')">
      <el-row :gutter="10">
        <el-col :span="16">
          <el-input
            v-model.trim="loginModel.password"
            auto-complete="off"
            :placeholder="t('tr.login.phoneCodeTip', '请输入手机验证码')"
            prefix-icon="el-icon-chat-dot-square"
            @keyup.enter.native="connect"
          />
        </el-col>
        <el-col :span="8">
          <count-button ref="count-button" :start-text="t('tr.login.sendPhoneCode', '发送验证码')" @click="getPhoneCode" />
        </el-col>
      </el-row>
    </el-form-item>
    <el-button size="medium" type="primary" style="width: 100%; margin-top: 16px; margin-bottom: 16px" @click="connect">
      {{ t('tr.login.login', '登录') }}
    </el-button>
    <div class="tr-login-bottom-operate">
      <span @click="changeLoginType('username')">{{ t('tr.login.usernameLogin', '用户名/密码登录') }}</span>
      <span></span>
    </div>
  </el-form>
</template>

<script>
import CountButton from './CountButton.vue'
import { loginPhoneCode, login } from '../apis'
import locale from '../mixins/locale'
export default {
  name: 'MobileForm',
  components: { CountButton },
  mixins: [locale],
  inject: ['changeLoginType', 'emitLoginSuccess'],
  props: {
    // 自定义登录方法
    loginFunc: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      loginModel: {
        // 手机号
        username: '',
        // 验证码
        password: '',
        // 验证码标识
        verid: ''
      }
    }
  },
  methods: {
    getPhoneCode() {
      if (!this.loginModel.username) {
        this.$message.error(this.t('tr.login.phoneTip', '请输入手机号'))
        return
      }
      loginPhoneCode(this.loginModel.username).then(res => {
        this.loginModel.verid = res.result
        this.$refs['count-button'].restart()
        this.$message.success(this.t('tr.login.phoneCodeSendSuccess', '手机验证码发送成功'))
      })
    },
    connect() {
      if (!this.loginModel.username) {
        this.$message.error(this.t('tr.login.phoneErrorTip', '手机号不能为空'))
        return
      }
      if (!this.loginModel.password) {
        this.$message.error(this.t('tr.login.phoneCodeErrorTip', '验证码不能为空'))
        return
      }
      const params = Object.assign({}, this.loginModel)
      const config = {
        headers: {
          'login-type': 'mobile',
          'login-code': this.loginModel.password
        }
      }
      // 自定义登录方法
      if (this.loginFunc) {
        this.loginFunc(params, config)
      } else {
        // 默认登录方法
        login(params, config).then(resp => {
          this.emitLoginSuccess(resp)
        })
      }
    }
  }
}
</script>

<style></style>
