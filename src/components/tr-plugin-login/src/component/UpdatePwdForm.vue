<template>
  <div class="tr-login-form">
    <h3 class="tr-login-form-title">修改密码</h3>
    <el-form label-position="top" :model="updateModel">
      <el-form-item prop="username" :label="t('tr.login.username', '用户名')">
        <el-input
          v-model.trim="updateModel.username"
          type="text"
          auto-complete="off"
          :placeholder="t('tr.login.usernameTip', '请输入用户名')"
          prefix-icon="el-icon-user-solid"
          @keyup.enter.native="handleUpdate"
        />
      </el-form-item>
      <el-form-item prop="oldpassword" :label="t('tr.login.password', '密码')">
        <el-input
          v-model.trim="updateModel.oldpassword"
          type="oldpassword"
          auto-complete="off"
          :placeholder="t('tr.login.passwordTip', '请输入密码')"
          show-password
          prefix-icon="el-icon-s-goods"
          @keyup.enter.native="handleUpdate"
        />
      </el-form-item>
      <el-form-item prop="password" :label="t('tr.login.newPassword', '新密码')">
        <el-input
          v-model.trim="updateModel.password"
          type="password"
          auto-complete="off"
          show-password
          :placeholder="t('tr.login.newPasswordTip', '请输入新密码')"
          prefix-icon="el-icon-s-goods"
          @keyup.enter.native="handleUpdate"
        />
      </el-form-item>
      <el-form-item prop="confirmpassword" :label="t('tr.login.confirmPassword', '确认密码')">
        <el-input
          v-model.trim="updateModel.confirmpassword"
          type="password"
          auto-complete="off"
          show-password
          :placeholder="t('tr.login.confirmPasswordTip', '请输入确认密码')"
          prefix-icon="el-icon-s-goods"
          @keyup.enter.native="handleUpdate"
        />
      </el-form-item>
    </el-form>
    <div style="width: 100%">
      <el-button type="primary" @click="handleUpdate"> 修改 </el-button>
      <el-button @click="changeLoginType('username')"> {{ t('tr.login.back', '返回') }} </el-button>
    </div>
  </div>
</template>

<script>
import { updatePassword } from '../apis'
import { loginPwdEncrypt } from '@jxcc/tr-utils'
import locale from '../mixins/locale'
export default {
  name: 'UpdatePwdForm',
  mixins: [locale],
  inject: ['changeLoginType'],
  props: {
    loginInfo: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      updateModel: {}
    }
  },
  watch: {
    loginInfo: {
      handler(val) {
        if (val) {
          this.updateModel = val
        }
      },
      immediate: true
    }
  },
  methods: {
    // 重置密码
    handleUpdate() {
      if (!this.updateModel.username) {
        this.$message.error(this.t('tr.login.usernameErrorTip', '用户名不能为空'))
        return
      }
      if (!this.updateModel.oldpassword) {
        this.$message.error(this.t('tr.login.passwordErrorTip', '密码不能为空'))
        return
      }
      if (!this.updateModel.password) {
        this.$message.error(this.t('tr.login.newPasswordErrorTip', '新密码不能为空'))
        return
      }
      if (!this.updateModel.confirmpassword) {
        this.$message.error(this.t('tr.login.confirmPasswordErrorTip', '确认密码不能为空'))
        return
      }

      if (this.updateModel.password != this.updateModel.confirmpassword) {
        this.$message.error(this.t('tr.login.confirmPasswordErrorTip2', '两次输入的密码不一致'))
        return
      }
      const params = Object.assign({}, this.updateModel)
      // 密码非明文传输
      params.oldpassword = loginPwdEncrypt(params.username, params.oldpassword)
      params.password = loginPwdEncrypt(params.username, params.password)
      params.confirmpassword = loginPwdEncrypt(params.username, params.confirmpassword)
      updatePassword(params).then(res => {
        this.$message.success('修改成功')
        this.changeLoginType('username')
      })
    }
  }
}
</script>

<style></style>
