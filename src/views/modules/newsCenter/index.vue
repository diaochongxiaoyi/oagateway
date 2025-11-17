<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:38:35
-->
<template>
  <div class="grid-box">
    <div class="header non-printable">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <div class="bottom" :style="leftLandCss">
      <div class="left non-printable" :style="{ width: leftMenuWidth }">
        <h3 class="title-wrapper">
          <transition name="fade-menu-text">
            <span v-show="!hideMenuText" class="title-wrapper--title">新闻中心</span>
          </transition>
          <span class="title-wrapper--icon" @click="handleCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu :default-openeds="['0']" :default-active="$route.path" :collapse="isCollapse" class="el-menu-vertical-demo">
          <el-submenu index="0">
            <template slot="title">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">新闻中心</span>
              </transition>
            </template>
            <el-menu-item
              v-for="(item, index) in componentList"
              :key="index"
              :index="item.component"
              class="menu-item"
              default-active="2"
              @click="selectMenu(item)"
            >
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">{{ item.nameNum || item.name }}</span>
              </transition>
            </el-menu-item>
          </el-submenu>
        </el-menu>
        <el-menu :default-active="String(selectedColumn)" :collapse="isCollapse" :active="selectedColumn" class="el-menu-vertical-demo">
          <el-submenu index="0">
            <template slot="title">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">新闻栏目</span>
              </transition>
            </template>
            <el-menu-item v-for="(item, index) in itemList" :key="index" class="menu-item" :index="item.value" @click="selectColumn(item)">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">{{ item.label }}</span>
              </transition>
            </el-menu-item>
          </el-submenu>
        </el-menu>
      </div>
      <div class="right printable">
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
      "title": "新闻中心",
  }
</config>
<script>
import errorPage from '../../error-page/404.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
import { EventBus } from '@/designModule/js/utils/eventBus'
export default {
  name: 'inner-email',
  components: {
    errorPage,
    NavigationBase
  },
  data() {
    return {
      toDoNum: 0,
      selectComponent: '/newsCenter/mainPage',
      selectedColumn: '',
      ifChangeMatters: false,
      menuCode: this.$route.query.menuCode,
      leftMenuShow: true,
      classification: 'all',
      isCollapse: false,
      hideMenuText: false,
      componentList: [],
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
  mounted() {
    this.gettoDoNum()
    this.getColumnsList()
  },
  beforeDestroy() {
    EventBus.$off('setColumnList')
  },
  methods: {
    gettoDoNum() {
      // 根据基础平台新增按钮的唯一标识（唯一标识的值和本地路由的component要一致）再和本地路由匹配
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { name: '新闻主页', component: '/newsCenter/mainPage' },
        { name: '全部新闻', component: '/newsCenter/allNews' },
        { name: '我的新闻', component: '/newsCenter/myNews' },
        { name: '新建新闻', component: '/newsCenter/newsRelease' },
        { name: '新闻管理', component: '/newsCenter/newsManage' },
        { name: '新闻审核', component: '/newsCenter/newsAudit' },
        { name: '栏目管理', component: '/newsCenter/columnManage' },
        { name: '专题管理', component: '/newsCenter/thematicManage' },
        { name: '轮播图管理', component: '/newsCenter/carouselManage' },
        { name: '横幅图管理', component: '/newsCenter/bannerManage' },
        { name: '稿费统计', component: '/newsCenter/staticAnalysis' }
      ]
      this.componentList = componentList.filter(item => {
        return permissionButton.includes(item.component)
      })
    },
    ifLeftMenuShow() {
      this.leftMenuShow = !this.leftMenuShow
    },
    selectMenu(item) {
      this.selectComponent = item.component
      this.selectedColumn = ''
      // if (item.component == 'NewMatters') this.ifChangeMatters = false
      this.$router.push({
        path: `${item.component}`
      })
    },
    selectColumn(item) {
      this.selectedColumn = item.value

      if (item.value === 'zt') {
        this.$router.push({
          path: `/newsCenter/thema/list`,
          query: {
            id: item.value
          }
        })
      } else {
        this.$router.push({
          path: `/newsCenter/cloumns/list`,
          query: {
            id: item.value,
            name: item.label
          }
        })
      }
    },
    changeItem() {
      this.selectComponent = 'NewMatters'
      this.ifChangeMatters = true
    },
    selectItems(key) {
      this.selectedColumn = key
    },
    getColumnsList(key) {
      this.$commonGet('newsCenter', 'newhomeColumns').then(res => {
        if (res.code == 200) {
          if (res.result) {
            this.itemList = [{ label: '专题', value: 'zt' }].concat(res.result)
          } else {
            this.itemList = [{ label: '专题', value: 'zt' }]
          }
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
@media print {
  body {
    width: 100%; /* 设置为100% */
    margin: 0; /* 清除默认边距 */
    padding: 0; /* 清除默认内边距 */
  }

  .non-printable {
    display: none !important;
  }
  .printable {
    width: auto; /* 或者设置为具体值，例如 width: 100%; */
    overflow: visible; /* 确保内容不会被裁剪 */
  }
}
.right {
  padding-bottom: 0 !important;
}
</style>
