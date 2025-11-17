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
    <div class="bottom" :style="leftLandCss">
      <div class="left" :style="{ width: leftMenuWidth }">
        <h3 class="title-wrapper">
          <transition name="fade-menu-text">
            <span v-show="!hideMenuText" class="title-wrapper--title">问卷管理</span>
          </transition>
          <span class="title-wrapper--icon" @click="handleCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu :default-openeds="['0']" :default-active="$route.path" :collapse="isCollapse" class="el-menu-vertical-demo">
          <el-menu-item
            v-for="(item, index) in componentList"
            :key="index"
            class="menu-item-title"
            :index="item.component"
            default-active="2"
            @click="selectMenu(item)"
          >
            <transition name="fade-menu-text">
              <span v-show="!hideMenuText">{{ item.nameNum || item.name }}</span>
            </transition>
          </el-menu-item>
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
        "title": "问卷管理",
    }
</config>
<script>
import errorPage from '../../error-page/404.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
import { EventBus } from '@/designModule/js/utils/eventBus'
export default {
  name: 'questionnaire',
  components: {
    errorPage,
    NavigationBase
  },
  data() {
    return {
      toDoNum: 0,
      selectComponent: '/questionnaireManage/questionnaireManageMain',
      selectClass: 0,
      ifChangeMatters: false,
      menuCode: this.$route.query.menuCode,
      leftMenuShow: true,
      isCollapse: false,
      hideMenuText: false,
      classification: 'all',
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
    this.gettoDoNum()
    this.updateBottomElementHeight()
    window.addEventListener('resize', this.updateBottomElementHeight)
  },
  methods: {
    gettoDoNum() {
      // 根据基础平台新增按钮的唯一标识（唯一标识的值和本地路由的component要一致）再和本地路由匹配
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { id: '0', name: '问卷管理', component: '/questionnaireManage/questionnaireManageMain' },
        { id: '1', name: '创建问卷', component: '/questionnaireManage/newQuestionnaire' },
        { id: '2', name: '问卷填报', component: '/questionnaireManage/questionnaireFilling' },
        { id: '3', name: '测评反馈', component: '/questionnaireManage/feedbackList' },
        { id: '4', name: '回收站', component: '/questionnaireManage/recycle' }
      ]
      this.componentList = componentList.filter(item => {
        return permissionButton.includes(item.component)
      })
    },
    ifLeftMenuShow() {
      this.leftMenuShow = !this.leftMenuShow
    },
    updateBottomElementHeight() {
      const topElementHeight = document.querySelector('.header').offsetHeight
      const vh = Math.max(document.documentElement.clientHeight, window.innerHeight || 0)
      const bottomElement = document.querySelector('.bottom')
      bottomElement.style.setProperty('--bottom-element-height', `${vh - topElementHeight - 30}px`)
    },
    selectMenu(item) {
      this.selectComponent = item.component
      // if (item.component == 'NewMatters') this.ifChangeMatters = false
      const route = {
        path: `${item.component}`
      }
      if (item.query) route.query = item.query
      this.$router.push(route)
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
