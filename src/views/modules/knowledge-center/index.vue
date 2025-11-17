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
            <span v-show="!hideMenuText" class="title-wrapper--title">知识中心</span>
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
        <router-view class="knowLedgeCenter"></router-view>
      </div>
    </div>
  </div>
</template>
<config>
      {
          "title": "知识中心",
      }
</config>
<script>
import errorPage from '../../error-page/404.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
export default {
  name: 'user-setting',
  components: {
    errorPage,
    NavigationBase
  },
  data() {
    return {
      toDoNum: 0,
      selectComponent: '/knowledgeCenter/mainPage',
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
  },
  activated() {
    this.selectComponent = this.$route.path
  },
  methods: {
    getCompoent() {
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { name: '知识首页', icon: 'el-icon-s-home', component: '/knowledgeCenter/mainPage' },
        { name: '知识列表', icon: 'el-icon-menu', component: '/knowledgeCenter/knowledgeList' },
        { name: '我的知识', icon: 'el-icon-user', component: '/knowledgeCenter/myKnowledge' },
        {
          name: '知识管理',
          // component: '/knowledgeCenter/knowledgeManage',
          subId: '0',
          children: [
            { name: '标签管理', icon: 'el-icon-location', component: '/knowledgeCenter/labelManage' },
            { name: '目录管理', icon: 'el-icon-location', component: '/knowledgeCenter/directoryManage' },
            { name: '知识审批', icon: 'el-icon-location', component: '/knowledgeCenter/knowledgeApproval' },
            { name: '知识管理', icon: 'el-icon-location', component: '/knowledgeCenter/knewledgeManageList' }
          ]
        }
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

<style lang="scss" scoped>
.left {
  transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.el-menu--collapse .el-menu-item span,
.el-menu--collapse .el-submenu__title span {
  height: 0;
  width: 0;
  overflow: hidden;
  visibility: hidden;
  display: inline-block;
}
.el-menu--collapse .el-menu-item .el-tooltip,
.el-menu--collapse .el-submenu__title .el-tooltip {
  display: none !important;
}
.right {
  padding-bottom: 0 !important;
}
/* 菜单文字淡入淡出动画 */
.fade-menu-text-enter-active,
.fade-menu-text-leave-active {
  transition: opacity 0.18s;
}
.fade-menu-text-enter,
.fade-menu-text-leave-to {
  opacity: 0;
}
</style>
