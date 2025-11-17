<!--
 * @Descripttion: header
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-31 15:35:44
-->

<template>
  <div class="tr-layout-header">
    <div class="logo" @click="$router.push('/dashboard')">
      <img src="@/assets/images/logo200.png" />
    </div>
    <div class="switch-collapse">
      <i v-show="showAside" class="el-icon-s-fold" @click="switchCollapse" />
      <i v-show="!showAside" class="el-icon-s-unfold" @click="switchCollapse" />
    </div>
    <div class="sub-menu" />
    <div class="ps-profile">
      <el-badge :value="messageCount" :max="99" class="notice">
        <!-- <el-button class="" icon="el-icon-message-solid" type="text" title="消息通知" @click="toMessage" /> -->
      </el-badge>
      <div class="grid-line" />
      <img src="@/assets/images/profile-photo.png" alt="" class="img-photo" />

      <div class="grid-menu">
        <span>{{ currBussName }}</span>
        <el-dropdown
          icon="el-icon-plus"
          class="topButonClass"
          trigger="hover"
          size="primary"
          type="primary"
          placement="bottom"
          @command="handleCommand"
        >
          <span class="el-dropdown-link">
            {{ name }}
            <i class="el-icon-arrow-down el-icon--right" />
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="main"><i class="el-icon-s-home" />回到主门户</el-dropdown-item>
            <el-dropdown-item v-if="!isElectron" command="pwd"><i class="el-icon-lock" /> 修改密码</el-dropdown-item>
            <el-dropdown-item command="business"><i class="el-icon-sort" /> 切换业务组织</el-dropdown-item>
            <el-dropdown-item command="userSetting"><i class="el-icon-setting" /> 个人设置</el-dropdown-item>
            <el-dropdown-item command="helpCenter"><i class="el-icon-setting" /> 帮助中心</el-dropdown-item>
            <el-dropdown-item v-if="!isElectron" command="logout"><i class="el-icon-switch-button" /> 退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <!-- 修改密码 -->
      <tr-change-password-dialog ref="update-pwd-dialog" :username="username" @success="updatePwdSuccess" />
      <!-- 切换业务组织 -->
      <tr-switch-business-dialog
        ref="switch-business-dialog"
        :username="username"
        :sys-id="systemId"
        :current-buss-organ-id="currentBussOrganId"
        @success="switchBusinessSuccess"
      />
    </div>
  </div>
</template>

<script>
import { logout, userBussOrganName } from '@jxcc/tr-plugin-api'
import { mapGetters } from 'vuex'
import store from '@/store'
export default {
  name: 'index',
  data() {
    return {
      messageCount: null,
      currBussName: ''
    }
  },
  computed: {
    ...mapGetters(['showAside', 'sysuser', 'currentBussOrganId', 'systemId']),
    // 用户名称
    name() {
      return this.$store.getters.sysuser.name
    },
    // 账号
    username() {
      return this.$store.getters.sysuser.username
    },
    isElectron() {
      return window.electronProcess && window.electronProcess.version
    }
  },
  watch: {
    currentBussOrganId: {
      handler(newValue, oldValue) {
        // 业务实体id名称转换
        userBussOrganName(newValue).then(res => {
          this.currBussName = res.result[0].orgname
        })
      },
      immediate: true
    }
  },
  methods: {
    /**
     *  左侧菜单收缩切换
     */
    switchCollapse() {
      this.$store.dispatch('changeSideBar')
    },
    /**
     * 查看消息通知
     */
    toMessage() {
      this.$router.push({ path: '/dashboard' })
    },
    /**
     * 更多操作
     */
    handleCommand(command) {
      switch (command) {
        case 'main':
          this.getPortal()
          break
        case 'pwd':
          this.$refs['update-pwd-dialog'].show()
          break
        case 'business':
          this.$refs['switch-business-dialog'].show()
          break
        case 'logout':
          this._handleMessage(() => this.doLogout(), { msg: '请确认是否退出登录?' })
          break
        case 'userSetting':
          this.toUserSetting()
          break
        case 'helpCenter':
          window.open('https://wiki.jxcc.com/wiki/page/share/view?pageId=411&space=994f007ada98459499e71999b078b71b')
          break
      }
    },
    getPortal() {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0].orgPathIds
      this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
        if ((res.code = 200 && res.result && res.result.rows)) {
          const code = res.result.rows[0].code
          this.$router.push({
            path: '/design-manage/net-design/module/preview',
            query: {
              code
            }
          })
        }
      })
    },
    updatePwdSuccess() {
      this.$store.commit('CLEAR_USER')
      this.$router.push('/', () => {})
    },
    switchBusinessSuccess({ res, bussOrganId }) {
      const newToken = res.result.newToken
      // 修改token
      this.$store.commit('CHANGE_TOKEN', newToken)
      // 删除所有tab标签
      this.$store.commit('tabs/DEL_ALL_TABS')
      // 修改业务实体
      this.$store.commit('SET_CURRENT_BUSS_ORGAN_ID', bussOrganId)
      // 跳转到后台首页
      this.$router.push({ path: '/dashboard' })
      this.$message({
        type: 'success',
        message: '业务实体切换成功！'
      })
    },
    doLogout() {
      logout().then(res => {
        // 清除用户信息
        const redirect = encodeURI(window.location.href)
        const url = `${res.result}?redirect=${redirect}`
        window.location.href = url
      })
    },
    toUserSetting() {
      this.$router.push({
        path: '/userSetting'
      })
    }
  }
}
</script>
