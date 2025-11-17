<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:38:35
-->
<template>
  <div class="grid-box">
    <div class="header">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <div class="bottom bottom-height" :style="leftLandCss">
      <div class="left" :style="{ width: leftMenuWidth }">
        <h3 class="title-wrapper">
          <transition name="fade-menu-text">
            <span v-show="!hideMenuText" class="title-wrapper--title">会议管理</span>
          </transition>
          <span class="title-wrapper--icon" @click="handleCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu
          ref="menus"
          :default-openeds="['0']"
          :default-active="$route.path"
          class="el-menu-vertical-demo"
          :collapse="isCollapse"
          unique-opened
        >
          <div v-for="(item, index) in componentList" :key="index">
            <el-submenu v-if="item.children" :index="item.subId">
              <template slot="title">
                <transition name="fade-menu-text">
                  <span v-show="!hideMenuText">{{ item.nameNum || item.name }}</span>
                </transition>
              </template>
              <el-menu-item
                v-for="(child, childIndex) in item.children"
                :key="childIndex"
                :index="child.component"
                class="menu-item"
                @click.native.prevent="selectMenu(child)"
              >
                <transition name="fade-menu-text">
                  <span v-show="!hideMenuText">{{ child.nameNum || child.name }}</span>
                </transition>
              </el-menu-item>
            </el-submenu>
            <el-menu-item v-else :index="item.component" class="menu-item-title" @click="selectMenu(item)">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">{{ item.nameNum || item.name }}</span>
              </transition>
            </el-menu-item>
          </div>
        </el-menu>
      </div>
      <div class="right">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>
<config>
      {
          "title": "会议管理",
      }
</config>
<script>
import { center } from '@antv/g2plot/lib/plots/sankey/sankey'
import errorPage from '../../error-page/404.vue'
import NavigationBase from '../navigationManage/modules/navigation-base.vue'
export default {
  name: 'user-setting',
  components: {
    errorPage,
    NavigationBase
  },
  data() {
    return {
      toDoNum: 0,
      selectComponent: '/meetingManage/myMeeting',
      selectClass: '',
      ifChangeMatters: false,
      menuCode: this.$route.query.menuCode,
      leftMenuShow: true,
      classification: 'all',
      isCollapse: false,
      hideMenuText: false,
      componentList: [],
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {}
    }
  },
  computed: {
    leftMenuWidth() {
      return this.isCollapse ? '64px' : '200px'
    },
    leftLandCss() {
      return {
        '--width': this.isCollapse ? '64px' : '200px'
      }
    }
  },
  mounted() {
    this.getCompoent()
    // this.getUserRole()
  },
  activated() {
    this.selectComponent = this.$route.path
  },
  methods: {
    // getUserRole() {
    //   const params = {
    //     userId: this.$store.state.user.sysuser.id,
    //     sysId: this.$store.state.user.systemId,
    //     orgId: this.$store.state.user.buss_organ_id
    //   }
    //   this.$commonGet('auth', 'userrole2', params).then(res => {
    //     if (res.code === 200) {
    //       window.sessionStorage.setItem('userRole', JSON.stringify(res.result.records))
    //       const orgIdListPromises =
    //         res.result &&
    //         res.result.records &&
    //         res.result.records.map(async (item, index) => {
    //           const resp = await this.$commonGet('auth', 'rolemeper', { id: item.roleId, sysid: this.$store.state.user.systemId })
    //           if (resp.code === 200) {
    //             resp.result[0].roleIndex = index
    //             return resp.result[0]
    //           }
    //         })
    //       Promise.all(orgIdListPromises).then(permission => {
    //         window.sessionStorage.setItem('userRolePermission', JSON.stringify(permission))
    //       })
    //     }
    //   })
    // },
    getCompoent() {
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { name: '我的会议', component: '/meetingManage/myMeeting' },
        { name: '会议预定', component: '/meetingManage/meetingReservation' },
        { name: '会议审批', component: '/meetingManage/meetingApproval' },
        { name: '会议管理', component: '/meetingManage/meetingManage' },
        { name: '会议室管理', component: '/meetingManage/meetingroomManage' },
        { name: '会议纪要', component: '/meetingManage/meetingSummary' },
        { name: '纪要审批', component: '/meetingManage/summaryApproval' }
      ]
      this.componentList = this.filterComponents(componentList, permissionButton)
    },
    filterComponents(components, permissions) {
      return components.reduce((acc, item) => {
        // Check if the current component is in the permissions list
        if (permissions.includes(item.component)) {
          acc.push(item)
        }

        // Check if the children components are in the permissions list
        if (item.children) {
          const filteredChildren = item.children.filter(child => permissions.includes(child.component))
          if (filteredChildren.length > 0) {
            acc.push({ ...item, children: filteredChildren })
          }
        }

        return acc
      }, [])
    },
    ifLeftMenuShow() {
      this.leftMenuShow = !this.leftMenuShow
    },
    selectMenu(item) {
      console.log(this.$refs, 121)
      this.selectComponent = item.component
      // if (item.component == 'NewMatters') this.ifChangeMatters = false
      this.$router.push({
        path: `${item.component}`
      })
    },
    changeItem() {
      this.selectComponent = 'NewMatters'
      this.ifChangeMatters = true
    },
    selectItems(key) {
      this.selectClass = key
    },
    handleCollapse() {
      if (!this.isCollapse) {
        this.hideMenuText = true
        setTimeout(() => {
          this.isCollapse = true
        }, 200)
      } else {
        this.isCollapse = false
        setTimeout(() => {
          this.hideMenuText = false
        }, 200)
      }
    }
  }
}
</script>
<style>
@import '../../../assets/css/leftNav/left-navigation-bar.scss';
</style>
<style lang="scss" scoped>
.left {
  transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
// 菜单文字淡入淡出动画
.fade-menu-text-enter-active,
.fade-menu-text-leave-active {
  transition: opacity 0.18s;
}
.fade-menu-text-enter,
.fade-menu-text-leave-to {
  opacity: 0;
}
</style>
