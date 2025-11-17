<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 08:57:30
-->
<template :style="menuColorCss">
  <!-- <el-tabs type="card">
    <el-tab-pane v-for="item in menuList" :key="item.sortNum">
      <span
        v-if="item.children === undefined || item.children === null || item.children.length === 0"
        slot="label"
        @click="changePage(item)"
      >
        {{ item.name }}
      </span>
      <template v-else>
        <span slot="label">{{ item.name }}</span>
        <el-tabs type="card" class="top-menu-item">
          <el-tab-pane v-for="child in item.children" :key="child.sortNum">
            <span slot="label" @click="changePage(child)">
              {{ child.name }}
            </span>
          </el-tab-pane>
        </el-tabs>
      </template>
    </el-tab-pane>
  </el-tabs> -->
  <!-- <el-menu :default-active="activeIndex" class="el-menu-demo" mode="horizontal" @select="handleSelect">
    <el-menu-item index="1">处理中心</el-menu-item>
    <el-submenu index="2">
      <template slot="title">我的工作台</template>
      <el-menu-item index="2-1">选项1</el-menu-item>
      <el-menu-item index="2-2">选项2</el-menu-item>
      <el-menu-item index="2-3">选项3</el-menu-item>
      <el-submenu index="2-4">
        <template slot="title">选项4</template>
        <el-menu-item index="2-4-1">选项1</el-menu-item>
        <el-menu-item index="2-4-2">选项2</el-menu-item>
        <el-menu-item index="2-4-3">选项3</el-menu-item>
      </el-submenu>
    </el-submenu>
    <el-menu-item index="3" disabled>消息中心</el-menu-item>
    <el-menu-item index="4"><a href="https://www.ele.me" target="_blank">订单管理</a></el-menu-item>
  </el-menu>
  <div class="line"></div> -->
  <el-menu
    :default-active="activeIndex"
    unique-opened
    class="el-menu-demo"
    mode="horizontal"
    background-color="rgba(255,255,255,0)"
    menu-trigger="hover"
    :text-color="textColor"
    :active-text-color="activeTextColor"
    :style="[{ display: 'flex' }, menuColorCss]"
  >
    <menu-group
      v-for="item in newMenuList"
      :key="item.sortNum"
      :item="item"
      :background-color="backgroundColor"
      :second-menu-color="secondMenuColor"
      :second-menu-color-select="secondMenuColorSelect"
    >
    </menu-group>
  </el-menu>
</template>
<script>
import menuGroup from './menu-group'
export default {
  name: 'index',
  components: { menuGroup },
  props: {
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
      activeIndex: '4',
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

    // 获取具有el-menu--horizontal类的元素
    const menuElement = document.querySelector('.el-menu--horizontal')

    // 添加自定义样式类
    menuElement.classList.add('menuColorCss')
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
.top-menu-item {
  .el-tabs__header {
    border-bottom: 0px solid #e4e7ed;
    .el-tabs__nav {
      border-bottom: 1px solid #e4e7ed;
    }
  }
}
.el-menu {
  // .el-menu-item,
  // .el-submenu,
  // .el-submenu__title {
  //   background-color: var(--firstMenuColor) !important;
  // }
  .el-menu-item:hover,
  .el-submenu__title:hover {
    background-color: var(--firstMenuColorSelect) !important;
  }
  // .el-row {
  //   .el-menu-item {
  //     background-color: var(--secondMenuColor) !important;
  //   }
  //   .el-menu-item:hover {
  //     background-color: var(--secondMenuColorSelect) !important;
  //   }
  // }
}
.el-menu.el-menu--horizontal {
  border-bottom: solid 0px #e6e6e6;
}
.el-menu--horizontal .el-submenu .el-submenu__icon-arrow {
  position: static;
  vertical-align: middle;
  margin-left: 8px;
  margin-top: -3px;
}
</style>
