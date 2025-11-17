<template>
  <div class="grid-box">
    <div class="header">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <div class="bottom bottom-height" :style="leftLandCss">
      <div class="left" :style="{ width: leftMenuWidth }">
        <h3 class="title-wrapper">
          <transition name="fade-menu-text">
            <span v-show="!hideMenuText" key="menu-title" class="title-wrapper--title">协同审批</span>
          </transition>
          <span class="title-wrapper--icon" @click="handleCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu
          :collapse-tooltip="false"
          :default-openeds="['0', '1']"
          :default-active="$route.path"
          :collapse="isCollapse"
          class="el-menu-vertical-demo"
        >
          <el-submenu :index="'0'">
            <template slot="title">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText" key="menu-main">流程审批</span>
              </transition>
            </template>
            <el-menu-item-group>
              <el-menu-item
                v-for="(item, index) in componentList"
                :key="index"
                :index="item.component"
                class="menu-item"
                @click="selectMenu(item)"
              >
                <transition name="fade-menu-text">
                  <span v-show="!hideMenuText" :key="item.component">{{ item.name }}</span>
                </transition>
              </el-menu-item>
            </el-menu-item-group>
          </el-submenu>
          <el-submenu :index="'1'">
            <template slot="title">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText" key="menu-setting">个人设置</span>
              </transition>
            </template>
            <el-menu-item-group>
              <el-menu-item
                v-for="(item, index) in personalSettingList"
                :key="index"
                class="menu-item"
                :index="item.component"
                @click="selectMenu(item)"
              >
                <transition name="fade-menu-text">
                  <span v-show="!hideMenuText" :key="item.component">{{ item.name }}</span>
                </transition>
              </el-menu-item>
            </el-menu-item-group>
          </el-submenu>
        </el-menu>
      </div>
      <div class="right">
        <div class="right--bottom" :style="{ width: isCollapse ? 'calc(100vw - 84px)' : 'calc(100vw - 220px)' }">
          <keep-alive>
            <router-view v-if="$route.meta.keepAlive" />
          </keep-alive>
          <router-view v-if="!$route.meta.keepAlive" />
        </div>
      </div>
    </div>
  </div>
</template>
<config>
{
"title": "协同审批",
}
</config>
<script>
import NavigationBase from '../navigationManage/modules/navigation-base'
import flowStart from './flow-start.vue'
import MyFlowTabs from './components/my-flow-tabs.vue'
import { EventBus } from '@/designModule/js/utils/eventBus'
const BASE_URL = '/collaborative-approval'
export default {
  name: 'index',
  components: {
    NavigationBase,
    flowStart,
    MyFlowTabs
  },
  data() {
    return {
      ifChangeMatters: false,
      leftMenuShow: true,
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {},
      classification: 'all',
      showAside: true,
      permentItem: { name: '流程发起', fullPath: `${BASE_URL}/flow-start`, component: `${BASE_URL}/flow-start` },
      componentList: [],
      personalSettingList: [],
      activeMenues: [],
      selectComponent: '',
      isCollapse: false,
      hideMenuText: false
    }
  },
  computed: {
    allowedRoutes() {
      return [...this.componentList.map(i => i.component), ...this.personalSettingList.map(i => i.component)]
    },
    leftMenuWidth() {
      return this.isCollapse ? '64px' : '200px'
    },
    leftLandCss() {
      return {
        '--width': this.isCollapse ? '64px' : '200px'
      }
    }
  },
  activated() {
    this.getBtnPermission()
    EventBus.$on('setClassList', val => {
      this.itemList = val
    })
  },
  mounted() {
    this.getBtnPermission()
    EventBus.$on('setClassList', val => {
      this.itemList = val
    })
  },
  beforeDestroy() {
    EventBus.$off('setClassList')
  },
  methods: {
    getBtnPermission() {
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { name: '流程发起', component: `${BASE_URL}/flow-start` },
        { name: '我的发起', component: `${BASE_URL}/my-start` },
        { name: '我的待办', component: `${BASE_URL}/todo-list` },
        { name: '我的已办', component: `${BASE_URL}/done-list` },
        { name: '我的通知', component: `${BASE_URL}/my-notice` },
        { name: '我的草稿', component: `${BASE_URL}/my-draft` }
      ]
      const personalSettingList = [
        {
          name: '个人常用意见',
          component: `${BASE_URL}/personal-settings`
        },
        {
          name: '流程委托',
          component: `${BASE_URL}/workflow-agent`
        },
        {
          name: '表单数据查询',
          component: `${BASE_URL}/form-search`
        }
      ]
      this.componentList = componentList.filter(item => {
        return permissionButton.includes(item.component)
      })
      this.personalSettingList = personalSettingList.filter(item => {
        return permissionButton.includes(item.component)
      })
    },
    switchCollapse() {
      this.leftMenuShow = !this.leftMenuShow
      this.showAside = !this.showAside
    },
    handleCollapse() {
      if (!this.isCollapse) {
        // 收缩：先隐藏文字，再收缩宽度
        this.hideMenuText = true
        setTimeout(() => {
          this.isCollapse = true
        }, 200)
      } else {
        // 展开：先展开宽度，再显示文字
        this.isCollapse = false
        setTimeout(() => {
          this.hideMenuText = false
        }, 200)
      }
    },
    selectMenu(item) {
      if (item.component) {
        this.addActiveMenuItems(item)
        this.selectComponent = item.component
        this.$router.push({
          path: `${item.component}`
        })
        this.$store.commit('REFRESH', true)
      } else {
        this.$message.info(`${item.name} 正在开发中....`)
      }
    },
    addActiveMenuItems(item) {
      if (this.activeMenues.find(i => i.component === item.component)) {
        return
      }
      this.activeMenues.push({
        ...item,
        fullPath: item.component,
        path: item.component
      })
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

.el-menu--collapse {
  display: none !important;
}

.el-menu {
  border: none;
}
.grid-box {
  width: 100%;
  display: grid;
  grid-gap: 0 20px;
  grid-template-columns: auto;
  grid-template-rows: auto auto;

  .header {
    grid-column-start: 1;
    grid-column-end: 3;
    color: #000;
  }
}
::v-deep .el-menu-item-group__title {
  display: none;
}
.right--bottom {
  height: calc(100% - 55px);
}
</style>
