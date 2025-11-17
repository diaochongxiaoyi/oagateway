<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <card-title title="修改密码" :collapse="false">
      <div>
        <el-form v-if="showForm" ref="changePass" :model="passwords" :rules="rules" label-width="120px" class="password-form">
          <el-form-item prop="oldpassword" label="原密码：" style="aligin: right">
            <el-input
              v-model="passwords.oldpassword"
              class="pass"
              :type="inputType"
              placeholder="请输入原密码"
              autocomplete="new-password"
              @change="showOldPassword = false"
            />
          </el-form-item>
          <el-form-item prop="password" label="新密码：">
            <el-input v-model="passwords.password" class="pass" :type="inputType" placeholder="请输入新密码" autocomplete="new-password" />
          </el-form-item>
          <el-form-item prop="confirmpassword" label="确认密码：">
            <el-input
              v-model="passwords.confirmpassword"
              class="pass"
              :type="inputType"
              width="100%"
              placeholder="请再次输入新密码"
              autocomplete="new-password"
            />
          </el-form-item>
          <el-form-item class="password-notice" label="修改说明："> 修改密码后将退出登录，使用新密码可登录系统，旧密码将无效 </el-form-item>
          <div class="clear:both" />
        </el-form>
        <div class="footer">
          <el-button @click="clear">取 消</el-button>
          <el-button type="primary" @click="confirm">确 定</el-button>
        </div>
      </div>
    </card-title>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle'
import { unmount } from '@/main'
export default {
  name: 'change-password',
  components: {
    CardTitle
  },
  data() {
    return {
      visible: false,
      save: false,
      inputType: 'password', // 初始类型为password
      showForm: true,
      passwords: {
        username: this.$store.getters.sysuser.username,
        oldpassword: '',
        password: '',
        confirmpassword: ''
      },
      rules: {
        oldpassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' },
          { validator: this.validateOldPassword, trigger: ['change', 'blur'] }
        ],
        password: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { validator: this.validateNewPassword, trigger: 'blur' }
        ],
        confirmpassword: [
          { required: true, message: '请确认新密码', trigger: 'blur' },
          { validator: this.validateConfirmPassword, trigger: 'blur' }
        ]
      },
      showOldPassword: false
    }
  },
  methods: {
    // 老密码
    validateOldPassword(rule, value, callback) {
      if (value && this.showOldPassword) {
        callback(new Error('旧密码输入错误！'))
      } else {
        callback()
      }
    },
    // 校验新密码
    validateNewPassword(rule, value, callback) {
      if (value === this.passwords.oldpassword) {
        callback(new Error('新密码不能与旧密码相同'))
      } else if (/\s/.test(value)) {
        callback(new Error('新密码不能有空格'))
      } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(value)) {
        callback(new Error('新密码必须包含大小写字母、数字和特殊字符,且长度大于8'))
      } else {
        callback()
      }
    },
    // 校验确认密码
    validateConfirmPassword(rule, value, callback) {
      if (value !== this.passwords.password) {
        callback(new Error('确认密码必须与新密码相同'))
      } else {
        callback()
      }
    },
    confirm() {
      this.$refs['changePass'].validate(valid => {
        if (valid) {
          this.$commonPost('base', 'updatePasswordNew', this.passwords)
            .then(res => {
              this.$message({
                message: '修改成功',
                type: 'success'
              })
              // 清除用户信息
              this.save = true
              this.$store.commit('CLEAR_USER')
              this.$router.push('/', () => {})
            })
            .catch(res => {
              if (res === 'passwordError') {
                this.showOldPassword = true
                this.$refs['changePass'].validate()
              }
            })
        }
      })
    },
    clear() {
      this.passwords = {
        username: this.$store.getters.sysuser.username,
        oldpassword: '',
        password: '',
        confirmpassword: ''
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.footer {
  margin: 10px auto;
  display: flex;
  justify-content: center;
}
</style>
