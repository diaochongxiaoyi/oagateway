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
      <div class="left" :style="{ width: !isCollapse ? '200px' : '64px' }">
        <h3 class="title-wrapper">
          <span v-show="!isCollapse" class="title-wrapper--title">用车管理</span>
          <span class="title-wrapper--icon">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" @click="isCollapse = !isCollapse" />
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
          <!-- <el-submenu :index="'0'">
              <template slot="title">
                <span>会议管理</span>
              </template> -->
          <div v-for="(item, index) in componentList" :key="index">
            <el-submenu v-if="item.children" :index="item.subId">
              <template slot="title">
                <span>{{ item.nameNum || item.name }}</span>
              </template>
              <el-menu-item
                v-for="(child, childIndex) in item.children"
                :key="childIndex"
                :index="child.component"
                class="menu-item"
                @click.native.prevent="selectMenu(child)"
              >
                <span slot="title">{{ child.nameNum || child.name }}</span>
              </el-menu-item>
            </el-submenu>
            <el-menu-item v-else :index="item.component" class="menu-item-title" @click="selectMenu(item)">
              <span slot="title">{{ item.nameNum || item.name }}</span>
            </el-menu-item>
          </div>
          <!-- </el-submenu> -->
        </el-menu>
        <!-- </div> -->
        <!-- <div class="padLand" @click="ifLeftMenuShow">
            <div :class="[{ 'triangle-left': leftMenuShow }, { 'triangle-right': !leftMenuShow }]"></div>
          </div> -->
      </div>
      <div class="right">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>
<config>
        {
            "title": "用车管理",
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
      componentList: [],
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {}
    }
  },
  computed: {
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
          const orgIdListPromises =
            res.result &&
            res.result.records &&
            res.result.records.map(async (item, index) => {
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
        { name: '用车申请', component: '/vehicleManagement/vehicleApply' },
        { name: '用车审批', component: '/vehicleManagement/vehicleApproval' },
        { name: '车辆分配', component: '/vehicleManagement/vehicleAllocation' },
        { name: '车辆信息', component: '/vehicleManagement/vehicleMessage' },
        { name: '维保信息', component: '/vehicleManagement/maintenanceInformation' },
        { name: '司机管理', component: '/vehicleManagement/driverManage' },
        { name: '统计分析', component: '/vehicleManagement/statistical' },
        { name: '维保数据', component: '/vehicleManagement/maintenanceList' }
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
    }
  }
}
</script>
<style>
@import '../../../assets/css/leftNav/left-navigation-bar.scss';
</style>
<style lang="scss" scoped></style>
