<!--
 * @Descripttion: 左侧菜单栏
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-31 15:56:38
-->
<template>
  <div class="my-sidebar-container" :style="menuColorCss">
    <!-- <el-menu :default-active="activeMenu" :unique-opened="true" :collapse="isCollapse" :collapse-transition="false" mode="vertical">
        <menu-group v-for="route in menuList" :key="route.id" :item="route" />
      </el-menu> -->
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :unique-opened="true"
        default-active="1"
        :collapse="isCollapse"
        :collapse-transition="false"
        mode="vertical"
        :text-color="textColor"
        :active-text-color="activeTextColor"
        :background-color="backgroundColor"
      >
        <menu-group
          v-for="item in newMenuList"
          :key="item.sortNum"
          :item="item"
          :background-color="backgroundColor"
          :second-menu-color="secondMenuColor"
          :second-menu-color-select="secondMenuColorSelect"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import menuGroup from './menu-group'

export default {
  name: 'index',
  components: { menuGroup },
  props: {
    isCollapse: {
      type: Boolean,
      default: true
    },
    mode: {
      type: String,
      default: 'vertical'
    },
    menuList: {
      type: Array,
      default: () => []
    },
    backgroundColor: {
      type: String,
      default: '#1a4350'
    },
    textColor: {
      type: String,
      default: '#fff'
    },
    activeTextColor: {
      type: String,
      default: '#1a4350'
    },
    firstMenuColor: {
      type: String,
      default: 'rgba(255,255,255,0)'
    },
    firstMenuColorSelect: {
      type: String,
      default: '#2E91F9'
    },
    secondMenuColor: {
      type: String,
      default: 'rgba(255,255,255,0)'
    },
    secondMenuColorSelect: {
      type: String,
      default: '#2E91F9'
    }
  },
  data() {
    return {
      newMenuList: [],
      //保存mounted获取的code
      mountedCode: null
    }
  },
  computed: {
    // ...mapGetters(['permissionRoute']),
    // activeMenu() {
    //   // console.log('permissionRoute', this.permissionRoute)
    //   const route = this.$route
    //   const { meta, path } = route
    //   // 如果设置路径，侧栏将突出显示您设置的路径
    //   if (meta.activeMenu) {
    //     return meta.activeMenu
    //   }
    //   return path
    // }
    menuColorCss() {
      return {
        '--firstMenuColor': this.firstMenuColor,
        '--firstMenuColorSelect': this.firstMenuColorSelect,
        '--secondMenuColor': this.secondMenuColor,
        '--secondMenuColorSelect': this.secondMenuColorSelect
      }
    }
  },
  watch: {
    menuList: {
      handler(val) {
        if (this.mountedCode) {
          this.newMenuList = [{ name: `首   页`, isCheck: '1', moduleType: 3, referenceBiz: this.mountedCode }].concat(...val)
        } else {
          const orgParentIds = this.$store.state.user.sysuser.allDeptId[0].orgPathIds
          this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
            if ((res.code = 200 && res.result && res.result.rows)) {
              const code = res.result.rows[0].code
              this.mountedCode = code
              this.newMenuList = [{ name: `首   页`, isCheck: '1', moduleType: 3, referenceBiz: code }].concat(...val)
            }
          })
        }
      },
      deep: true
    }
  },
  mounted() {
    const orgParentIds = this.$store.state.user.sysuser.allDeptId[0].orgPathIds
    this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
      if ((res.code = 200 && res.result && res.result.rows)) {
        const code = res.result.rows[0].code
        this.mountedCode = code
        this.newMenuList = [{ name: `首   页`, isCheck: '1', moduleType: 3, referenceBiz: code }].concat(...this.menuList)
      }
    })
  },
  methods: {
    //
    resolvePath(item) {
      return item.linkUrl
    },
    handleOpen(key, keyPath) {
      console.log(key, keyPath)
    }
  }
}
</script>

<style lang="scss">
.my-sidebar-container {
  transition: width 0.28s;
  width: 200px;
  height: 100%;
  position: fixed;
  font-size: 0px;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  overflow: hidden;
  //reset element-ui css
  .horizontal-collapse-transition {
    transition: 0s width ease-in-out, 0s padding-left ease-in-out, 0s padding-right ease-in-out;
  }
  .el-scrollbar {
    height: 100%;
  }
  .scrollbar-wrapper {
    overflow-x: hidden !important;
    .el-scrollbar__view {
      height: 100%;
    }
  }
  .el-scrollbar__bar.is-vertical {
    right: 0px;
  }
  .is-horizontal {
    display: none;
  }
  a {
    display: inline-block;
    width: 100%;
    overflow: hidden;
  }
  .icon {
    margin-right: 8px;
    font-size: 22px;
  }
  .el-menu {
    border: none;
    height: 100%;
    width: 100% !important;
    .el-menu-item,
    .el-submenu,
    .el-submenu__title {
      background-color: var(--firstMenuColor) !important;
    }
    .el-menu-item:hover,
    .el-submenu__title:hover {
      background-color: var(--firstMenuColorSelect) !important;
    }
    .el-menu-item.is-active,
    .el-submenu.is-opened {
      // background-color: var(--firstMenuColorSelect) !important;
      // .el-submenu__title {
      //   background-color: var(--firstMenuColorSelect) !important;
      // }
      .el-menu-item {
        background-color: var(--secondMenuColor) !important;
      }
      .el-menu-item:hover {
        background-color: var(--secondMenuColorSelect) !important;
      }
      // .el-menu-item.is-active {
      //   background-color: var(--secondMenuColorSelect) !important;
      // }
    }
  }
}
</style>
