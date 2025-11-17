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
    <div class="bottom bottom-height" :style="leftLandCss" style="margin-top: -10px">
      <div class="left" :style="{ width: leftMenuWidth }">
        <h3 class="title-wrapper">
          <transition name="fade-menu-text">
            <span v-show="!hideMenuText" key="menu-title" class="title-wrapper--title">通知公告</span>
          </transition>
          <span class="title-wrapper--icon" @click="handleCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu
          :collapse-tooltip="false"
          :default-openeds="['0']"
          :default-active="$route.path"
          :collapse="isCollapse"
          class="el-menu-vertical-demo"
        >
          <el-submenu :index="'0'">
            <template slot="title">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText" key="menu-main">通知公告</span>
              </transition>
            </template>
            <el-menu-item
              v-for="(item, index) in componentList"
              :key="index"
              :index="item.component"
              default-active="2"
              class="menu-item"
              @click="selectMenu(item)"
            >
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText" :key="item.component">{{ item.nameNum || item.name }}</span>
              </transition>
            </el-menu-item>
          </el-submenu>
        </el-menu>
        <el-menu
          v-if="itemList.length > 0"
          :default-openeds="['0']"
          :default-active="$route.fullPath"
          :collapse="isCollapse"
          :collapse-tooltip="false"
          class="el-menu-vertical-demo"
        >
          <el-submenu :index="'0'">
            <template slot="title">
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">公告分类</span>
              </transition>
            </template>
            <el-menu-item
              v-for="(item, index) in itemList"
              :key="index"
              class="menu-item"
              :index="'/innerNotice/categoryNotice?id=' + item.id + '&name=' + encodeURIComponent(item.categoryName)"
              @click="selectClassific(item)"
            >
              <transition name="fade-menu-text">
                <span v-show="!hideMenuText">{{ item.categoryName }}</span>
              </transition>
            </el-menu-item>
          </el-submenu>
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
"title": "内部邮件",
}
</config>
<script>
import NewMatters from '../innerEmail/new-matters.vue'
// import toDos from './to-dos.vue'
// import doneList from './done-list.vue'
// import favoritesList from './favorites-list.vue'
// import recyclingList from './recycling-list.vue'
// import errorPage from '../../error-page/404.vue'
// import itemClassification from './item-classific/item-classification.vue'
// import itemClassificationAll from './item-classific/item-classification-all.vue'
// import itemView from './item-view.vue'
// import draftBox from './draft-box/index.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
import { EventBus } from '@/designModule/js/utils/eventBus'
export default {
  name: 'inner-email',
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
    this.init()
    this.getClassList()
    console.log(this.$route)
  },
  methods: {
    init() {
      const permissionButton = this.$store.getters.permissionButton
      const componentList = [
        { name: '公告主页', component: '/innerNotice/noticeIndex' },
        { name: '全部公告', component: '/innerNotice/allNotice' },
        { name: '我的公告', component: '/innerNotice/myNotice' },
        { name: '新建公告', component: '/innerNotice/noticePublish' },
        { name: '公告审核', component: '/innerNotice/approveNotice' },
        { name: '模板管理', component: '/innerNotice/noticeTemplate' }
      ]
      this.componentList = componentList.filter(item => {
        return permissionButton.includes(item.component)
      })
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
    getClassList(key) {
      const permissionButton = this.$store.getters.permissionButton
      if (permissionButton.includes('/innerNotice/noticeIndex')) {
        this.$commonGet('innerNotice', 'getNoticeCategoryAllList').then(res => {
          if (res.code == 200) {
            if (res.result) {
              this.itemList = res.result
            }
          }
        })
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

.el-menu--collapse {
  display: none !important;
}

.grid-box {
  display: grid;
  width: 100%;
  display: grid;
  grid-gap: 10px 20px;
  grid-template-columns: auto;
  grid-template-rows: auto auto;

  .header {
    grid-column-start: 1;
    grid-column-end: 3;
    color: #000;
  }
}
.el-menu--collapse {
  display: none !important;
}
</style>
