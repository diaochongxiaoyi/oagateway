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
            <span v-show="!hideMenuText" class="title-wrapper--title">督办管理</span>
          </transition>
          <span class="title-wrapper--icon" @click="handleCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu
          ref="menus"
          :default-openeds="['0']"
          :collapse="isCollapse"
          :default-active="$route.path"
          class="el-menu-vertical-demo"
          unique-opened
        >
          <el-menu-item
            v-for="(item, index) in componentList"
            :key="index"
            :index="item.component"
            default-active="2"
            class="menu-item-title"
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
"title": "督办",
}
</config>
<script>
import NewMatters from '../innerEmail/new-matters.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
export default {
  name: 'party-supervise',
  components: {
    NewMatters,
    NavigationBase
  },
  data() {
    return {
      toDoNum: 0,
      selectComponent: '',
      selectClass: '',
      ifChangeMatters: false,
      isCollapse: false,
      hideMenuText: false,
      menuCode: this.$route.query.menuCode,
      leftMenuShow: true,
      classification: 'all',
      componentList: [
        { name: '督察督办', component: '/partySupervise/index' },
        { name: '督查督办统计', component: '/partySupervise/front' }
      ],
      itemList: [],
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
  // created() {
  //   console.log(this.$route.path)
  // },
  mounted() {},
  methods: {
    ifLeftMenuShow() {
      this.leftMenuShow = !this.leftMenuShow
    },
    selectMenu(item) {
      this.selectComponent = item.component
      this.$router.push({
        path: `${item.component}`
      })
    },
    selectClassific(item) {
      this.selectClass = item.id
      this.$router.push({
        path: '/innerNotice/categoryNotice',
        query: {
          id: item.id,
          name: item.categoryName
        }
      })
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
