<template>
  <div
    :class="['app-wrapper', config.customize.showAside ? '' : 'hide-sidebar']"
    :style="{
      height:
        (type || String(type) == 0) && config.customize.height
          ? config.customize.height[Number(type)] + 'px'
          : type == 3
          ? '150px'
          : '100px'
    }"
  >
    <div
      class="portal-layout-header"
      :style="{
        backgroundColor: config.customize.backgroundColor,
        padding: String(type) === '3' || String(type) === '0' ? '0 !important' : '0 10vw !important',
        height: '100%',
        backgroundImage:
          config.customize.backgroundType === 'image'
            ? backgroundImage.length > 0
              ? `url(${backgroundImage[0].src})`
              : 'url(' + navbg + ')'
            : '',
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat'
      }"
    >
      <div class="logo">
        <img
          style="height: auto; max-width: 100%; object-fit: cover"
          :src="logo.length > 0 ? logo[0].src : require('@/assets/images/logo.png')"
        />
        <div style="logo-left">
          <div
            v-if="type !== '3'"
            class="welcome"
            :style="{
              color: config.customize.welcome.color,
              fontSize: config.customize.welcome.fontSize + 'px',
              fontWeight: config.customize.welcome.fontWeight
            }"
          >
            {{ config.customize.welcome.text }}
          </div>
          <div
            class="title"
            :style="{
              color: config.customize.title.color,
              fontSize: config.customize.title.fontSize + 'px',
              fontWeight: config.customize.title.fontWeight
            }"
            @click="backHome"
          >
            {{ config.customize.title.text }}
          </div>
        </div>
      </div>
      <!-- <div v-if="type === '3'" class="switch-collapse">
        <i v-show="config.customize.showAside" class="el-icon-s-fold" @click="config.customize.showAside = !config.customize.showAside" />
        <i
          v-show="!config.customize.showAside"
          class="el-icon-s-unfold"
          @click="config.customize.showAside = !config.customize.showAside"
        />
      </div> -->
      <!-- 仅占位用 -->
      <div class="sub-menu" />
      <div class="ps-profile">
        <el-badge :value="messageCount" :max="99" class="notice">
          <!-- <el-button class="" icon="el-icon-message-solid" type="text" title="消息通知" @click="toMessage" /> -->
        </el-badge>
        <div class="selfPortal" @click="pushSelfPortal"><i class="el-icon-s-custom"></i>个人工作台</div>
        <div class="grid-line" />
        <img src="@/assets/images/profile-photo.png" alt="" class="img-photo" />
        <div class="grid-menu">
          <el-dropdown icon="el-icon-plus" class="topButonClass" trigger="hover" size="primary" type="primary" placement="bottom">
            <span class="el-dropdown-link">
              门户切换
              <i class="el-icon-arrow-down el-icon--right" />
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="portal in portalList" :key="portal.id">
                <el-button type="text" @click="changePortal(portal.code)">{{ portal.showName || portal.name }}</el-button>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <div class="grid-menu">
          <span>{{ organizeForm.selectedOrgName }}</span>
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
              <i class="el-icon-setting el-icon--right" />
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-if="showBackgroundBtn" command="enterBackStage"><i class="el-icon-coin" /> 管理后台</el-dropdown-item>
              <el-dropdown-item command="enterSelfDesign"><i class="el-icon-monitor" /> 工作台设置 </el-dropdown-item>
              <el-dropdown-item v-if="showOrganizeMenu" command="organizeChange"><i class="el-icon-sort" /> 组织切换 </el-dropdown-item>
              <el-dropdown-item command="userSetting"><i class="el-icon-setting" /> 个人设置</el-dropdown-item>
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
    <!-- 顶部菜单栏 -->
    <div
      v-if="type !== '3' && type !== '2'"
      class="top-menu"
      :style="{
        padding: String(type) === '' || String(type) === '0' ? '0 !important' : '0 10vw !important'
      }"
    >
      <top-menu
        :menu-list="menuList"
        :background-color="config.customize.menuColor"
        :text-color="config.customize.textColor"
        :active-text-color="config.customize.activeTextColor"
        :first-menu-color="config.customize.firstMenuColor"
        :first-menu-color-select="config.customize.firstMenuColorSelect"
        :second-menu-color="config.customize.secondMenuColor"
        :second-menu-color-select="config.customize.secondMenuColorSelect"
      />
    </div>

    <!-- 切换组织 Dialog -->
    <el-dialog title="切换组织" :visible.sync="showOrganizeDialog" width="420px">
      <el-form :model="organizeForm">
        <el-form-item label="选中组织">
          <el-select v-model="organizeForm.selectedOrganize" placeholder="请选择组织">
            <el-option v-for="organize in organizeList" :key="organize.orgId" :label="organize.orgName" :value="organize.orgId" />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="showOrganizeDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmOrganizeChange">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { logout, userBussOrganName } from '@jxcc/tr-plugin-api'
import { mapGetters } from 'vuex'
import leftMenu from './leftMenu'
import topMenu from './topMenu'
import navbg from '@/assets/images/navbg.png'
import { transToblob } from '@/utils'
export default {
  name: 'navigation-base',
  components: {
    leftMenu,
    topMenu
  },
  props: {
    config: {
      type: Object,
      default: () => {}
    },
    flag: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: '0'
    },
    menuList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      messageCount: null,
      currBussName: '',
      portalList: [],
      navbg,
      logo: [],
      backgroundImage: [],
      showOrganizeDialog: false,
      organizeForm: {
        selectedOrganize: null,
        selectedOrgName: ''
      },
      organizeList: []
    }
  },
  computed: {
    ...mapGetters(['showAside', 'sysuser', 'currentBussOrganId', 'systemId', 'showBackgroundBtn', 'res.result']),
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
    },
    showOrganizeMenu() {
      return this.organizeList.length > 1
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
    },
    'config.customize.logo': {
      handler(newVal) {
        if (newVal.length > 0) {
          this.setLogo(newVal)
        } else {
          this.logo = []
        }
      },
      immediate: true
    },
    'config.customize.backgroundImage': {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.setBackgroundImage(newVal)
        }
      },
      immediate: true
    }
  },
  created() {
    this.initializeOrganizeData()
  },
  mounted() {
    this.getPortal()
  },
  methods: {
    transToblob,
    async setLogo(val) {
      const temp = { src: await this.transToblob(val[0].fileUri) }

      this.logo.splice(0, 1, temp)
    },
    async setBackgroundImage(val) {
      const temp = { src: await this.transToblob(val[0].fileUri) }

      this.backgroundImage.splice(0, 1, temp)
    },
    // 进入个人门户
    pushSelfPortal() {
      this.$commonGet('designManage', 'getSelfDesignInfo').then(res => {
        if (res.code === 200) {
          if (res.result && res.result.code) {
            if (this.$route.query.terminal) {
              const { href } = this.$router.resolve({
                path: '/design-manage/net-design/module/preview',
                query: {
                  code: res.result.code
                }
              })
              window.open(href, '_blank')
            } else {
              this.$router.push({
                path: '/design-manage/net-design/module/preview',
                query: {
                  code: res.result.code
                }
              })
            }
          } else {
            this.$store.commit('dashboard/resetStoreData')
            this.$router.push({
              path: '/design-manage/net-design/module/index?type=self&&terminal=pc'
            })
          }
        } else {
          this.$message.warning('获取个人门户失败')
          return
        }
      })
    },
    // 切换门户
    changePortal(code) {
      const { href } = this.$router.resolve({
        path: '/design-manage/net-design/module/preview',
        query: {
          code: code
        }
      })
      window.open(href, '_self')
    },
    backHome() {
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
    // 获取可选择门户
    getPortal() {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
        if ((res.code = 200 && res.result)) {
          this.portalList = res.result.rows
        }
      })
    },
    // 初始化组织数据
    async initializeOrganizeData() {
      const res = await this.$commonPost('common', 'getUserMenuRoleOrg')
      if (res.code === 200) {
        if (res.result.length > 0) {
          this.organizeList = res.result
          this.organizeForm.selectedOrganize = res.result[0].orgId
          this.organizeForm.selectedOrgName = res.result[0].orgName
        }
        this.$commonGet('common', 'addUserMenuRoleOrg', { orgId: res.result[0].orgId }).then(res => {})
      }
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
        case 'pwd':
          this.$refs['update-pwd-dialog'].show()
          break
        case 'business':
          this.$refs['switch-business-dialog'].show()
          break
        case 'logout':
          this._handleMessage(() => this.doLogout(), { msg: '请确认是否退出登录?' })
          break
        case 'enterBackStage':
          this.$router.push({
            path: '/dashboard'
          })
          break
        case 'enterSelfDesign':
          this.$store.commit('dashboard/resetStoreData')
          this.$router.push({
            path: '/design-manage/net-design/module/index?type=self&&terminal=pc'
          })
          break
        case 'organizeChange':
          this.showOrganizeDialog = true
          break
        case 'userSetting':
          this.$router.push({
            path: '/userSetting'
          })
          break
      }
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
    confirmOrganizeChange() {
      // 在这里处理确认切换组织的逻辑
      this.$commonGet('common', 'addUserMenuRoleOrg', { orgId: this.organizeForm.selectedOrganize }).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.getUserMenuRoleOrg()
        }
      })
      this.showOrganizeDialog = false
    },
    async getUserMenuRoleOrg() {
      this.initializeOrganizeData()
      location.reload()
    },
    doLogout() {
      debugger
      logout().then(res => {
        const redirect = encodeURI(window.location.href)
        const url = `${res.result}?redirect=${redirect}`
        window.location.href = url
      })
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-tabs__item {
  background-color: #fff;
  border-left: 1px solid #e4e7ed;
  border-bottom: 1px solid #e4e7ed !important;
}
::v-deep .el-tabs__header {
  margin: 0;
}
.selfPortal {
  padding: 5px;
  border-radius: 10px;
  cursor: pointer;
  > i {
    margin-right: 5px;
  }
  &:hover {
    background-color: rgba(0, 0, 0, 0.3);
  }
}
// 顶部操作栏
.app-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
  // &.mobile.openSidebar {
  //   position: fixed;
  //   top: 0;
  // }
  .app-main-content {
    margin-left: 10px;
  }
  .top-menu {
    margin-top: -40px;
    font-weight: bold;
  }
}
.portal-layout-header {
  text-align: center;
  width: 100%;
  flex: 0 0 auto;
  display: flex;
  height: 100%;
  .logo {
    position: absolute;
    left: 5%;
    bottom: 33%;
    max-width: 25%;
    display: flex;
    align-items: center;
    justify-content: center;
    .logo-left {
      display: flex;
      flex-direction: column;
    }
  }
  .title {
    margin-left: 5px;
    margin-top: 5px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .welcome {
    margin-left: 5px;
    margin-top: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .switch-collapse {
    color: #eceff1;
    margin-top: 21px;
    height: 80px;
    line-height: 80px;
    font-size: 25px;
    margin-left: 16px;
    cursor: pointer;
  }
  .sub-menu {
    flex: 1;
    height: 48px;
    font-weight: bold;
  }
  .ps-profile {
    box-sizing: border-box;
    padding-right: 16px;
    height: 48px;
    display: flex;
    justify-content: flex-end;
    color: #fff;
    align-items: center;

    .notice {
      .el-button {
        font-weight: bold;
      }
      .el-button--text {
        font-size: 20px;
        font-weight: bold;
        color: rgb(236, 239, 241);
      }
      .el-button--text:hover {
        color: rgb(236, 239, 241);
        // background-color: rgba(126, 188, 194, 0.32);
      }
    }

    .img-photo {
      width: 30px;
      height: 30px;
      margin-left: 24px;
      margin-right: 5px;
    }
    .grid-line {
      width: 1px;
      height: 30px;
      background: #ffffff;
      opacity: 0.18;
      margin-left: 24px;
    }
    .grid-menu {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 0 10px;
      height: 100%;
      font-size: 12px;

      &:hover {
        background: rgba(0, 0, 0, 0.2);
      }
    }

    .el-badge__content {
      border: none;
    }
    .el-badge__content.is-fixed {
      top: 8px;
      right: 12px;
    }

    .el-dropdown-link {
      font-size: 12px;
      cursor: pointer;
      font-weight: bold;

      &:hover {
        .el-icon-arrow-down {
          transform: rotate(180deg);
        }
      }
    }

    .topButonClass {
      line-height: 18px;
      color: #eceff1;
      text-align: left;
    }
  }
}
</style>
