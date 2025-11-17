<template>
  <div class="tr-login-form">
    <h3 class="tr-login-form-title">{{ t('tr.login.resetPassword', '重置密码') }}</h3>
    <el-tabs v-model="resetMode" @tab-click="resetTypeSwitch">
      <el-tab-pane :label="t('tr.login.emailReset', '邮箱重置')" name="email">
        <el-form label-position="top" :model="resetModel">
          <el-form-item prop="email" :label="t('tr.login.email', '邮箱')">
            <el-input
              v-model.trim="resetModel.email"
              type="text"
              auto-complete="off"
              :placeholder="t('tr.login.emailTip', '请输入邮箱')"
              prefix-icon="el-icon-monitor"
            />
          </el-form-item>
          <el-form-item prop="email" :label="t('tr.login.emailCode', '邮箱验证码')">
            <el-row :gutter="10">
              <el-col :span="16">
                <el-input
                  v-model.trim="resetModel.verificationCode"
                  auto-complete="off"
                  :placeholder="t('tr.login.emailCodeTip', '请输入邮箱验证码')"
                  prefix-icon="el-icon-chat-dot-square"
                  @keyup.enter.native="connect"
                />
              </el-col>
              <el-col :span="8">
                <count-button
                  ref="count-button-reset-emial"
                  :start-text="t('tr.login.sendPhoneCode', '发送验证码')"
                  @click="getResetEmailCode"
                />
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item prop="newPassword" :label="t('tr.login.newPassword', '新密码')">
            <el-input
              v-model.trim="resetModel.newPassword"
              type="password"
              auto-complete="off"
              :placeholder="t('tr.login.newPasswordTip', '请输入新密码')"
              prefix-icon="el-icon-s-goods"
            />
          </el-form-item>
          <el-form-item prop="newPassword2" :label="t('tr.login.confirmPassword', '确认密码')">
            <el-input
              v-model.trim="resetModel.newPassword2"
              type="password"
              auto-complete="off"
              :placeholder="t('tr.login.confirmPasswordTip', '请输入确认密码')"
              prefix-icon="el-icon-s-goods"
            />
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="t('tr.login.phoneReset', '手机号重置')" name="mobile">
        <el-form label-position="top" :model="resetModel">
          <el-form-item prop="telePhone" :label="t('tr.login.phone', '手机号')">
            <el-input
              v-model.trim="resetModel.telePhone"
              type="text"
              auto-complete="off"
              :placeholder="t('tr.login.phoneTip', '请输入手机号')"
              prefix-icon="el-icon-mobile"
            />
          </el-form-item>
          <el-form-item prop="email" :label="t('tr.login.phoneCode', '手机验证码')">
            <el-row :gutter="10">
              <el-col :span="16">
                <el-input
                  v-model.trim="resetModel.verificationCode"
                  auto-complete="off"
                  :placeholder="t('tr.login.phoneCodeTip', '请输入手机验证码')"
                  prefix-icon="el-icon-chat-dot-square"
                  @keyup.enter.native="connect"
                />
              </el-col>
              <el-col :span="8">
                <count-button
                  ref="count-button-reset-mobile"
                  :start-text="t('tr.login.sendPhoneCode', '发送验证码')"
                  @click="getResetMobileCode"
                />
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item prop="newPassword" :label="t('tr.login.newPassword', '新密码')">
            <el-input
              v-model.trim="resetModel.newPassword"
              type="password"
              auto-complete="off"
              :placeholder="t('tr.login.newPasswordTip', '请输入新密码')"
              prefix-icon="el-icon-s-goods"
            />
          </el-form-item>
          <el-form-item prop="newPassword2" :label="t('tr.login.confirmPassword', '确认密码')">
            <el-input
              v-model.trim="resetModel.newPassword2"
              type="password"
              auto-complete="off"
              :placeholder="t('tr.login.confirmPasswordTip', '请输入确认密码')"
              prefix-icon="el-icon-s-goods"
            />
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
    <div style="width: 100%">
      <el-button type="primary" @click="reset"> {{ t('tr.login.reset', '重置') }} </el-button>
      <el-button @click="changeLoginType('username')"> {{ t('tr.login.back', '返回') }} </el-button>
    </div>
  </div>
</template>

<script>
const defaultResetModel = {
  email: '',
  telePhone: '',
  verificationCode: '',
  newPassword: '',
  newPassword2: ''
}
import CountButton from './CountButton.vue'
import { loginResetEmailCode, loginResetMobileCode, loginResetPassword } from '../apis'
import locale from '../mixins/locale'
export default {
  name: 'RestPwdForm',
  components: { CountButton },
  mixins: [locale],
  inject: ['changeLoginType'],
  data() {
    return {
      resetMode: 'email',
      resetModel: Object.assign({}, defaultResetModel)
    }
  },
  methods: {
    // 切换重置方式
    resetTypeSwitch() {
      this.resetModel = Object.assign({}, defaultResetModel)
    },
    // 获取邮箱验证码
    getResetEmailCode() {
      if (!this.resetModel.email) {
        this.$message.error(this.t('tr.login.emailErrorTip', '邮箱不能为空'))
        return
      }
      loginResetEmailCode(this.resetModel).then(res => {
        this.$refs['count-button-reset-emial'].restart()
        this.$message.success(this.t('tr.login.emailCodeSendSuccess', '邮箱验证码发送成功'))
      })
    },
    // 获取手机验证码
    getResetMobileCode() {
      if (!this.resetModel.telePhone) {
        this.$message.error(this.t('tr.login.phoneErrorTip', '手机号不能为空'))
        return
      }
      loginResetMobileCode(this.resetModel).then(res => {
        this.$refs['count-button-reset-mobile'].restart()
        this.$message.success(this.t('tr.login.phoneCodeSendSuccess', '手机验证码发送成功'))
      })
    },
    // 重置密码
    reset() {
      if (this.resetMode == 'email' && !this.resetModel.email) {
        this.$message.error(this.t('tr.login.emailErrorTip', '邮箱不能为空'))
        return
      }
      if (this.resetMode == 'mobile' && !this.resetModel.telePhone) {
        this.$message.error(this.t('tr.login.phoneErrorTip', '手机号不能为空'))
        return
      }
      if (!this.resetModel.verificationCode) {
        this.$message.error(this.t('tr.login.emailCodeErrorTip', '验证码不能为空'))
        return
      }
      if (!this.resetModel.newPassword) {
        this.$message.error(this.t('tr.login.newPasswordErrorTip', '新密码不能为空'))
        return
      }
      if (!this.resetModel.newPassword2) {
        this.$message.error(this.t('tr.login.confirmPasswordErrorTip', '确认密码不能为空'))
        return
      }

      if (this.resetModel.newPassword != this.resetModel.newPassword2) {
        this.$message.error(this.t('tr.login.confirmPasswordErrorTip2', '两次输入的密码不一致'))
        return
      }

      loginResetPassword(this.resetModel).then(res => {
        this.$message.success(this.t('tr.login.resetSuccess', '重置成功'))
        this.changeLoginType('username')
      })
    }
  }
}
</script>

<style></style>
