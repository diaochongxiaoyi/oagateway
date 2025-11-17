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
      <div class="left" :style="[{ width: !isCollapse ? '200px' : '64px' }]">
        <h3 class="title-wrapper">
          <span v-show="!isCollapse" class="title-wrapper--title">个人设置</span>
          <span class="title-wrapper--icon" @click="isCollapse = !isCollapse">
            <i :class="!isCollapse ? 'el-icon-arrow-left' : 'el-icon-arrow-right'" />
            <img src="../../../icons/closeIcon.png" alt="" />
          </span>
        </h3>
        <el-menu :default-openeds="['0']" :default-active="$route.path" class="el-menu-vertical-demo" :collapse="isCollapse">
          <el-menu-item
            v-for="(item, index) in componentList"
            :key="index"
            :index="item.component"
            default-active="2"
            class="menu-item-title"
            @click="selectMenu(item)"
          >
            <span slot="title">{{ item.nameNum || item.name }}</span>
          </el-menu-item>
        </el-menu>
      </div>
      <div class="right">
        <router-view class="userSetting"></router-view>
      </div>
    </div>
  </div>
</template>
<config>
    {
        "title": "个人设置",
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
      selectComponent: '/userSetting/emailModManage',
      selectClass: '',
      ifChangeMatters: false,
      menuCode: this.$route.query.menuCode,
      isCollapse: false,
      classification: 'all',
      componentList: [
        { name: '个人资料', component: '/userSetting/userInform' },
        { name: '修改密码', component: '/userSetting/changePassword' },
        { name: '邮件模板管理', component: '/userSetting/emailModManage' }
      ],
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
  activated() {
    this.selectComponent = this.$route.path
  },
  methods: {
    selectMenu(item) {
      console.log(item, 121)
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

<style lang="scss" scoped>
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
  .bottom {
    grid-column-start: 1;
    grid-column-end: 3;
    // float: left;
    display: flex;
    gap: 20px;
    // overflow: hidden;
    // display: grid;
    // grid-gap: 10px 20px;
    // grid-template-columns: var(--width) calc(100% - var(--width) - 20px);
    // grid-template-rows: auto;
    width: 100%;
    .left {
      width: var(--width);
      display: flex;
      flex-direction: column;
      position: relative;
      padding: 0 6px;
      // li {
      //   height: 44px;
      //   line-height: 44px;
      //   cursor: pointer;
      // }
      // .activeCss {
      //   color: #409eff;
      // }
      .classItem {
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
      .divider {
        margin-top: 30px;
        margin-bottom: 20px;
        background-color: #bcbcbc;
        height: 1px;
        border: none;
      }
      .el-menu-vertical-demo {
        &::v-deep .el-submenu__title {
          font-size: 21px;
          font-weight: 600;
          padding-left: 40px !important;
        }
      }
      .padLand {
        position: absolute;
        right: -16px; /* 这里负数是为了将其移动到父元素外侧 */
        top: 50%;
        transform: translateY(-50%); /* 用于垂直居中对齐 */
        width: 16px;
        height: 72px;
        padding: 2px 2px 2px 2px;
        background-color: rgba(129, 211, 248, 0.18);
        box-sizing: border-box;
        &:hover {
          cursor: pointer;
        }
        .triangle-left {
          position: relative;
          width: 0;
          height: 0;
          border-top: 20px solid transparent;
          border-bottom: 20px solid transparent;
          border-right: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
          display: inline-block;
          left: 2px;
          top: 14px;
        }
        .triangle-right {
          position: relative;
          width: 0;
          height: 0;
          border-top: 20px solid transparent;
          border-bottom: 20px solid transparent;
          border-left: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
          display: inline-block;
          left: 2px;
          top: 14px;
        }
      }
    }
    .right {
      // flex: 1;
      width: calc(100vw - var(--width) - 20px);
      padding: 0 20px;
    }
    .el-menu {
      border-right: none !important;
    }
  }
}
</style>
