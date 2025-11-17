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
            <span v-show="!hideMenuText" class="title-wrapper--title">办公物品管理</span>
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
        <keep-alive>
          <router-view v-if="$route.meta.keepAlive" />
        </keep-alive>
        <router-view v-if="!$route.meta.keepAlive" />
      </div>
    </div>
  </div>
</template>
<config>
      {
          "title": "办公用品",
      }
</config>
<script>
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
      selectComponent: '/officeSupplies/apply/approval/list',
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
    getUserRole() {
      const params = {
        userId: this.$store.state.user.sysuser.id,
        sysId: this.$store.state.user.systemId,
        orgId: this.$store.state.user.buss_organ_id
      }
      this.$commonGet('auth', 'userrole2', params).then(res => {
        if (res.code === 200) {
          window.sessionStorage.setItem('userRole', JSON.stringify(res.result.records))
          const orgIdListPromises = res.result.records.map(async (item, index) => {
            const resp = await this.$commonGet('auth', 'rolemeper', { id: item.roleId, sysid: this.$store.state.user.systemId })
            if (resp.code === 200) {
              resp.result[0].roleIndex = index
              return resp.result[0]
            }
          })
          Promise.all(orgIdListPromises).then(permission => {
            window.sessionStorage.setItem('userRolePermission', JSON.stringify(permission))
          })
        }
      })
    },
    getCompoent() {
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { name: '我的申请', component: '/officeSupplies/apply/apply/list' },
        { name: '申请审批', component: '/officeSupplies/apply/approval/list' },
        { name: '类别管理', component: '/officeSupplies/category/category/list' },
        { name: '物品管理', component: '/officeSupplies/supplies/supplies/list' },
        { name: '出入库统计', component: '/officeSupplies/supplies/store/list' },
        { name: '个人统计', component: '/officeSupplies/statistic/personal/list' },
        { name: '部门统计', component: '/officeSupplies/statistic/dept/list' }
      ]
      this.componentList = this.filterComponents(componentList, permissionButton)
    },
    filterComponents(components, permissions) {
      return components.reduce((acc, item) => {
        // Check if the current component is in the permissions lis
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
