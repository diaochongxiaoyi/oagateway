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
      <!-- <ul class="left">
        <li
          v-for="(item, index) in componentList"
          :key="index"
          :class="{ activeCss: selectComponent == item.component }"
          @click="selectComponent = item.component"
        >

        </li>
      </ul> -->
      <div class="left" :style="{ width: leftMenuWidth }">
        <!-- <div v-show="leftMenuShow"> -->
        <h3 class="title-wrapper">
          <transition name="fade-menu-text">
            <span v-show="!hideMenuText" key="menu-title" class="title-wrapper--title">内部邮件</span>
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
                <span v-show="!hideMenuText" key="menu-main">内部邮件</span>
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
          :default-openeds="['0']"
          :default-active="String(selectClass)"
          :collapse="isCollapse"
          :active="selectClass"
          :collapse-tooltip="false"
          class="el-menu-vertical-demo"
        >
          <el-submenu :index="'0'">
            <template slot="title">
              <span v-show="!hideMenuText">事项分类</span>
            </template>
            <el-menu-item v-for="(item, index) in itemList" :key="index" class="menu-item" :index="item.id" @click="selectClassific(item)">
              <span v-show="!hideMenuText" slot="title">{{ item.name }}</span>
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
import toDos from './to-dos.vue'
import doneList from './done-list.vue'
import favoritesList from './favorites-list.vue'
import recyclingList from './recycling-list.vue'
import errorPage from '../../error-page/404.vue'
import itemClassification from './item-classific/item-classification.vue'
import itemClassificationAll from './item-classific/item-classification-all.vue'
import itemView from './item-view.vue'
import draftBox from './draft-box/index.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
import { EventBus } from '@/designModule/js/utils/eventBus'
export default {
  name: 'inner-email',
  components: {
    NewMatters,
    toDos,
    doneList,
    errorPage,
    recyclingList,
    favoritesList,
    itemClassification,
    itemClassificationAll,
    itemView,
    draftBox,
    NavigationBase
  },
  data() {
    return {
      toDoNum: 0,
      selectComponent: '/innerEmail/toDos',
      selectClass: '',
      ifChangeMatters: false,
      menuCode: this.$route.query.menuCode,
      leftMenuShow: true,
      isCollapse: false,
      hideMenuText: false,
      classification: 'all',
      componentList: [
        // { name: '事项一览', component: '/innerEmail/itemView' },
        // { name: '新建事项', component: '/innerEmail/newMatters' },
        // { name: '待办事项', component: '/innerEmail/toDos' },
        // { name: '已办事项', component: '/innerEmail/doneList' },
        // { name: '我的收藏', component: '/innerEmail/favoritesList' },
        // { name: '草稿箱', component: '/innerEmail/draftBox' },
        // { name: '回收箱', component: '/innerEmail/recyclingList' },
        // { name: '事项分类', component: '/innerEmail/itemClassificationAll' }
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
  //   this.selectComponent = this.$route.path
  // },
  // activated() {
  //   this.selectComponent = this.$route.path
  //   if (this.$route.path == '/innerEmail/itemClassification') {
  //     this.getClassList(this.$route.query.id)
  //   }
  //   this.gettoDoNum()
  // },
  mounted() {
    this.gettoDoNum()
    EventBus.$on('setEmailClassList', () => {
      this.getClassList()
    })
  },
  beforeDestroy() {
    EventBus.$off('setEmailClassList')
  },
  methods: {
    gettoDoNum() {
      this.$commonGet('docexFile', 'myTodoUnread').then(res => {
        if (res.code === 200) {
          this.getClassList()
          // 根据基础平台新增按钮的唯一标识（唯一标识的值和本地路由的component要一致）再和本地路由匹配
          const permissionButton = this.$store.getters.permissionButton
          const componentList = [
            { name: '事项一览', component: '/innerEmail/itemView' },
            { name: '新建事项', component: '/innerEmail/newMatters' },
            { name: `待办事项(${res.result || 0})`, component: '/innerEmail/toDos' },
            { name: '已办事项', component: '/innerEmail/doneList' },
            { name: '我的收藏', component: '/innerEmail/favoritesList' },
            { name: '草稿箱', component: '/innerEmail/draftBox' },
            { name: '回收箱', component: '/innerEmail/recyclingList' },
            { name: '事项分类', component: '/innerEmail/itemClassificationAll' }
          ]
          this.componentList = componentList.filter(item => {
            return permissionButton.includes(item.component)
          })
        }
      })
    },
    ifLeftMenuShow() {
      this.leftMenuShow = !this.leftMenuShow
    },
    selectMenu(item) {
      console.log(item, 121)
      this.selectComponent = item.component
      this.selectClass = ''
      // if (item.component == 'NewMatters') this.ifChangeMatters = false
      this.$router.push({
        path: `${item.component}`
      })
    },
    selectClassific(item) {
      // selectComponent = item.component
      // classification = item.classification
      this.selectClass = item.id
      this.$router.push({
        path: `/innerEmail/itemClassification`,
        query: {
          id: item.id,
          name: item.name
        }
      })
    },
    changeItem() {
      this.selectComponent = 'NewMatters'
      this.ifChangeMatters = true
    },
    selectItems(key) {
      this.selectClass = key
    },
    getClassList(key) {
      const params = {
        pageNum: 1,
        pageSize: 100
      }
      this.$commonGet('email', 'itemClassificationAll', params).then(res => {
        if (res.code == 200) {
          if (res.result) {
            this.itemList = res.result.rows
            this.selectClass = key ? key : 0
            if (res.result.total && res.result.total > 100) {
              this.$commonGet('email', 'itemClassificationAll', params).then(res => {
                if (res.code == 200) {
                  if (res.result) {
                    this.itemList = res.result.rows
                  }
                }
              })
            }
          }
        }
      })
    },
    handleCollapse() {
      if (!this.isCollapse) {
        // 收缩：先隐藏文字，再收缩宽度
        this.hideMenuText = true
        setTimeout(() => {
          this.isCollapse = true
        }, 200) // 200ms后收缩
      } else {
        // 展开：先展开宽度，再显示文字
        this.isCollapse = false
        setTimeout(() => {
          this.hideMenuText = false
        }, 200) // 200ms后显示文字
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

.el-menu--collapse {
  display: none !important;
}
</style>
