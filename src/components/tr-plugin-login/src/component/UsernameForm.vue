<template>
  <el-form class="tr-login-form" label-position="top" :model="loginModel">
    <h3 v-if="!showWeChatLogin" class="tr-login-form-title">{{ t('tr.login.title', '欢迎 登录') }}</h3>
    <!-- 用户名/密码登录 -->
    <div v-if="!showWeChatLogin">
      <el-form-item prop="username" :label="t('tr.login.username', '用户名')">
        <el-input
          v-model.trim="loginModel.username"
          type="text"
          auto-complete="off"
          :placeholder="t('tr.login.usernameTip', '请输入用户名')"
          prefix-icon="el-icon-user-solid"
          @keyup.enter.native="connect"
        />
      </el-form-item>

      <el-form-item prop="password" :label="t('tr.login.password', '密码')">
        <el-input
          v-model.trim="loginModel.password"
          type="password"
          auto-complete="off"
          :placeholder="t('tr.login.passwordTip', '请输入密码')"
          show-password
          prefix-icon="el-icon-s-goods"
          @keyup.enter.native="connect"
        />
      </el-form-item>
      <!-- 图形验证码 -->
      <el-form-item prop="captchaCode" :label="t('tr.login.captcha', '验证码')">
        <el-row :gutter="10">
          <el-col :span="18">
            <el-input
              v-model.trim="loginModel.kaptchaCode"
              :placeholder="t('tr.login.captchaTip', '请输入验证码')"
              prefix-icon="el-icon-chat-line-square"
              @keyup.enter.native="connect"
            >
            </el-input>
          </el-col>
          <el-tooltip effect="dark" :content="t('tr.login.captchaRefresh', '点击刷新')" placement="top">
            <el-col :span="6">
              <captcha-code ref="captcha-code" @change="handleCaptchaCodeChange" />
            </el-col>
          </el-tooltip>
        </el-row>
      </el-form-item>

      <el-checkbox v-model="rememberPassword">{{ t('tr.login.remember', '记住用户名/密码') }}</el-checkbox>
    </div>
    <div v-show="showWeChatLogin" id="wx-qrcode" class="wechat-qrcode"></div>
    <div v-if="iswxLogin" class="button-container">
      <el-button v-if="!showWeChatLogin" size="medium" type="primary" @click="connect">
        {{ t('tr.login.login', '账号登录') }}
      </el-button>
      <el-button v-if="showWeChatLogin" style="margin-top: 55px" size="medium" type="primary" @click="showAccountLogin">
        {{ t('tr.login.back', '返回') }}
      </el-button>
      <el-button v-if="showWeChatLogin" size="medium" style="margin-top: 55px" circle @click="refreshQRCode">
        {{ t('tr.login.refresh', '刷新二维码') }}
      </el-button>
      <el-button v-if="!showWeChatLogin" size="medium" class="wechat-button" @click="qywxLogin">
        <img src="../assets/wecart.svg" alt="WeChat" class="wechat-icon" />
        {{ t('tr.login.wechatLogin', '企业微信登录') }}
      </el-button>
    </div>
    <div v-else class="button-container">
      <el-button v-if="!showWeChatLogin" size="medium" type="primary" @click="connect">
        {{ t('tr.login.login', '账号登录') }}
      </el-button>
    </div>
    <div class="tr-login-bottom-operate">
      <span v-if="mobile" @click="changeLoginType('mobile')">{{ t('tr.login.mobileLogin', '手机验证码登录') }}</span>
      <span v-if="restPwd" @click="changeLoginType('restPwd')">{{ t('tr.login.forgetPassword', '忘记密码？') }}</span>
    </div>
  </el-form>
</template>

<script>
import CaptchaCode from './CaptchaCode.vue'
import { loginPwdEncrypt, base64Decode, base64Encode } from '@jxcc/tr-utils'
import { login } from '../apis'
import locale from '../mixins/locale'
import { iswxLogin } from '../../../../settings'

const LOCAL_STORAGE_KEY = {
  USERNAME: 'r-u-k',
  PASSWORD: 'r-p-k',
  REMEMBER_PASSWORD: 'r-p-k-s'
}
export default {
  name: 'UsernameForm',
  components: { CaptchaCode },
  mixins: [locale],
  inject: ['changeLoginType', 'emitLoginSuccess'],
  props: {
    /**是否开启重置密码 */
    restPwd: {
      type: Boolean,
      default: true
    },
    /**是否开启手机验证码登录 */
    mobile: {
      type: Boolean,
      default: true
    },
    /**自定义登录方法 */
    loginFunc: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      iswxLogin: iswxLogin,
      encodedRedirectUri: encodeURIComponent('https://oa.jrqh.com.cn:8418/login'), // 对 redirectUri 进行 URL 编码
      config: {
        corpId: 'ww9cee3f2cee5e32f3', // 企业 CorpID
        agentId: '1000002', // 应用 AgentID
        redirectUri: 'http://newtestoagateway.jxcc.com/login', // 回调路径（需与配置的域名组合）
        domain: 'http://newtestoagateway.jxcc.com' // 部署域名（必须 HTTPS）
      },
      rememberPassword: Boolean(window.localStorage.getItem('r-p-k-s')),
      loginModel: {
        // 用户名
        username: '',
        // 密码
        password: '',
        // 验证码
        kaptchaCode: '',
        // 验证码标识
        kaptcha: ''
      },
      showWeChatLogin: false,
      sdkLoaded: false
    }
  },
  mounted() {
    const script = document.createElement('script')
    script.src = 'https://wwcdn.weixin.qq.com/node/wework/wwopen/js/wwLogin-1.2.7.js'
    script.onload = () => {
      this.sdkLoaded = true
      console.log('企业微信 SDK 加载完成')
    }
    script.onerror = () => {
      console.error('企业微信 SDK 加载失败')
      this.$message.warning('企业微信 SDK 加载失败，请检查网络或域名配置')
    }
    document.head.appendChild(script)
  },
  created() {
    // 获取本地存储用户名和密码
    if (this.rememberPassword) {
      const showUsername = base64Decode(window.localStorage.getItem(LOCAL_STORAGE_KEY.USERNAME) ?? '')
      const showPassword = base64Decode(window.localStorage.getItem(LOCAL_STORAGE_KEY.PASSWORD) ?? '')
      this.loginModel.password = showPassword
      this.loginModel.username = showUsername
    }
  },
  methods: {
    showAccountLogin() {
      this.showWeChatLogin = false
    },
    refreshQRCode() {
      this.initQRCode()
    },
    // 生成随机 state 参数（防 CSRF）
    generateState() {
      return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    },
    initQRCode() {
      const container = document.getElementById('wx-qrcode')
      if (container.children && container.children.length > 0) {
        container.innerHTML = ''
      }
      // 3. 初始化二维码
      try {
        new window.WwLogin({
          id: 'wx-qrcode', // 容器 ID
          appid: this.config.corpId,
          agentid: this.config.agentId,
          redirect_uri: this.config.redirectUri,
          state: this.generateState(), // 可选防伪参数
          href: '', // 自定义样式文件 URL（可选）

          // 高级配置（可选）
          lang: 'zh', // 语言 zh|en
          self_redirect: false, // true 时页面将自动跳转
          style: 'black' // 二维码样式（需配合 href 使用）
        })

        this.loading = false
      } catch (err) {
        this.$message.warning(`二维码生成失败: ${err.message}`)
      }

      // 4. 设置超时检测（15秒）
      setTimeout(() => {
        if (this.loading) {
          this.$message.warning('二维码加载超时，请刷新重试')
        }
      }, 15000)
    },
    qywxLogin() {
      this.showWeChatLogin = true
      if (!this.sdkLoaded || typeof window.WwLogin !== 'function') {
        this.$message.warning('企业微信 SDK 加载失败，请检查网络或域名配置')
        return
      }
      this.initQRCode()
    },
    connect() {
      if (!this.loginModel.username) {
        this.$message.error(this.t('tr.login.usernameErrorTip', '用户名不能为空'))
        return
      }
      if (!this.loginModel.password) {
        this.$message.error(this.t('tr.login.passwordErrorTip', '密码不能为空'))
        return
      }
      if (!this.loginModel.kaptchaCode) {
        this.$message.error(this.t('tr.login.captchaErrorTip', '验证码不能为空'))
        return
      }

      // 登录前 检查是否记住密码
      if (this.rememberPassword) {
        const localUsername = base64Encode(this.loginModel.username)
        const localPassword = base64Encode(this.loginModel.password)
        window.localStorage.setItem(LOCAL_STORAGE_KEY.USERNAME, localUsername)
        window.localStorage.setItem(LOCAL_STORAGE_KEY.PASSWORD, localPassword)
        window.localStorage.setItem(LOCAL_STORAGE_KEY.REMEMBER_PASSWORD, this.rememberPassword)
      } else {
        window.localStorage.removeItem(LOCAL_STORAGE_KEY.USERNAME)
        window.localStorage.removeItem(LOCAL_STORAGE_KEY.PASSWORD)
        window.localStorage.removeItem(LOCAL_STORAGE_KEY.REMEMBER_PASSWORD)
      }

      const params = Object.assign({}, this.loginModel)
      // 密码非明文传输
      params.password = loginPwdEncrypt(params.username, params.password)
      // 自定义登录方法
      if (this.loginFunc) {
        const captchaCode = this.$refs['captcha-code']
        this.loginFunc(params, {}, { captchaCode })
      } else {
        // 默认登录方法
        login(params)
          .then(resp => {
            if (resp.code === 14001) {
              this.$confirm(resp.message, '提示').then(() => {
                this.changeLoginType('updatePwd', {
                  ticket: resp.result.ticket,
                  username: this.loginModel.username,
                  oldpassword: this.loginModel.password
                })
              })
            } else {
              this.emitLoginSuccess(resp)
            }
          })
          .catch(e => {
            // 刷新验证码
            this.$refs['captcha-code'].refresh()
          })
      }
    },
    handleCaptchaCodeChange(value) {
      this.loginModel.kaptcha = value
    }
  }
}
</script>

<style scoped>
.button-container {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
}

.button-container .el-button {
  flex: 1;
  margin: 5px;
}

.wechat-icon {
  width: 20px;
  height: 20px;
  vertical-align: middle;
  margin-right: 8px;
}

.wechat-button {
  display: flex;
  align-items: center;
  justify-content: center;
}

.wechat-qrcode {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.wechat-qrcode-img {
  width: 150px;
  height: 150px;
}
</style>
<style scoped>
.tr-login-form {
  height: 447px !important;
}
#wx-qrcode {
  margin-top: 50px;
}
.wechat-qrcode {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 250px; /* 调整背景高度 */
  border-radius: 10px; /* 添加圆角 */
  padding: 20px; /* 添加内边距 */
}

.wechat-qrcode img {
  width: 180px; /* 调整二维码宽度 */
  height: 180px; /* 调整二维码高度 */
}
</style>
