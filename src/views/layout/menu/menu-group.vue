<template>
  <div class="menu-wrapper">
    <!-- menu -->
    <template v-if="checkMenuLeaf(item)">
      <menu-link v-if="onlyOneChild.menuShow" :to="resolvePath(onlyOneChild)">
        <el-menu-item :index="resolvePath(onlyOneChild)" :class="{ 'submenu-title-noDropdown': !isNest }">
          <menu-item :icon="onlyOneChild.icon" :title="onlyOneChild.name" />
        </el-menu-item>
      </menu-link>
    </template>

    <!-- subMenu -->
    <el-submenu v-else ref="subMenu" :index="String(item.id)" popper-append-to-body>
      <template slot="title">
        <menu-item v-if="item.name" :icon="item.icon" :title="item.name" />
      </template>
      <menu-group v-for="child in item.children" :key="child.path" :is-nest="true" :item="child" class="nest-menu" />
    </el-submenu>
  </div>
</template>

<script>
import menuItem from './menu-item'
import menuLink from './menu-link'

export default {
  name: 'menu-group',
  components: { menuItem, menuLink },
  props: {
    // route object
    item: {
      type: Object,
      required: true
    },
    isNest: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      onlyOneChild: null
    }
  },
  methods: {
    checkMenuLeaf(item) {
      // menuleaf是否是叶子节点 || 叶子节点不存在children
      const children = item.children || []
      if (item.menuleaf || children.length == 0) {
        this.onlyOneChild = item
        return true
      }
      return false
    },
    resolvePath(item) {
      return item.menuurl
    }
  }
}
</script>
<style lang="scss">
.menu-wrapper {
  .i-icon {
    margin-right: 5px;
    width: 24px;
    text-align: center;
    font-size: 18px;
    color: #333;
    vertical-align: middle;
  }
  .el-menu {
    border-right: solid 1px #e6e6e6;
    list-style: none;
    position: relative;
    margin: 0;
    padding-left: 0;
    background-color: #ffffff;
    overflow-y: auto;
    overflow-x: hidden;
  }
  // 解决火狐侧边栏显示滚动条
  .el-submenu {
    .el-menu {
      overflow-y: hidden;
      overflow-x: hidden;
    }
  }
  .el-submenu .el-menu-item {
    min-width: 0 !important;
  }
  .el-submenu__title {
    text-align: left;
    color: #303133;
  }
  .el-menu-item {
    text-align: left;
    color: #303133;
  }
}
</style>
