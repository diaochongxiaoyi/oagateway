<template>
  <div class="tr-main-content-tabs" style="background-color: #fff">
    <el-tabs
      v-model="currentPath"
      type="card"
      :editable="true"
      @tab-remove="removeTab"
      @tab-click="clickTab"
      @contextmenu.prevent.native="openContextMenu"
    >
      <el-tab-pane
        v-for="item in myEditTabs"
        :key="item.fullPath"
        :label="`${item.name}`"
        :closable="item.name !== permentItem.name"
        :name="item.fullPath"
        :path="item.path"
        :full-path="item.fullPath"
      />
    </el-tabs>
    <!-- 菜单 -->
    <div v-show="contextMenuVisible">
      <ul :style="{ left: left + 'px', top: top + 'px' }" class="contextmenu">
        <li>
          <el-button type="text" @click="curTabReload()">重新加载</el-button>
        </li>
        <li>
          <el-button type="text" :disabled="isDisabledCloseAllBtnFlag" @click="closeTabs('all')">关闭所有</el-button>
        </li>
        <li>
          <el-button type="text" :disabled="isDisabledCloseLeftBtnFlag" @click="closeTabs('left')">关闭左边</el-button>
        </li>
        <li>
          <el-button type="text" :disabled="isDisabledCloseRightBtnFlag" @click="closeTabs('right')">关闭右边</el-button>
        </li>
        <li>
          <el-button type="text" :disabled="isDisabledCloseOtherBtnFlag" @click="closeTabs('other')">关闭其他</el-button>
        </li>
      </ul>
      <div class="bg" @click="contextMenuVisible = false" />
    </div>
  </div>
</template>
<script>
export default {
  name: 'MyFlowTabs',
  props: {
    permentItem: {
      type: Object,
      default: null
    },
    allowedRoutes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      myEditTabs: [],
      currentPath: '',
      selectedTag: {},
      top: 0,
      left: 0,
      isDisabledCloseLeftBtnFlag: false,
      contextMenuVisible: false,
      isDisabledCloseRightBtnFlag: false,
      isDisabledCloseOtherBtnFlag: false,
      isDisabledCloseAllBtnFlag: false
    }
  },
  watch: {
    // 监听路由变化来增加路由标签
    $route: {
      handler(nVal) {
        if (nVal.path && this.allowedRoutes.includes(nVal.path)) {
          this.currentPath = nVal.path
          this.addTab()
        }
      },
      deep: true,
      immediate: true
    }
  },

  mounted() {
    // 获取dom
    const tab_top_dom = document.body.getElementsByClassName('el-tabs__header is-top')
    // 使用原生js 为单个dom绑定鼠标右击事件
    if (tab_top_dom && tab_top_dom[0]) {
      tab_top_dom[0].oncontextmenu = this.openContextMenu
    }
    this.addTab()
  },

  methods: {
    // 添加tab到editableTabs
    addTab() {
      const { path, fullPath, meta, name } = this.$route
      if (path) {
        this.currentPath = fullPath
        const json = {
          fullPath: fullPath,
          path: path,
          meta: meta,
          component: fullPath,
          name
        }
        // 去重
        if (this.myEditTabs.find(page => page.fullPath === fullPath)) {
          return
        }
        this.myEditTabs.push(json)
        console.log('after addTab = ', this.myEditTabs)
      }
    },
    // tab点击切换路由
    clickTab(tab) {
      const page = this.myEditTabs.find(page => page.fullPath === tab.name)
      this.$router.push(page.fullPath)
    },
    // 删除标签页
    removeTab(fullPath) {
      this.myEditTabs = this.myEditTabs.filter(page => page.fullPath !== fullPath)
      if (this.myEditTabs.length === 0) {
        this.$router.push(this.permentItem.fullPath)
      }
      //   当前的路径被删除，展示最后一个页面
      if (fullPath === this.currentPath) {
        this.toLastView(this.myEditTabs)
      }
    },
    // 激活标签被删除 切换到最后一个标签
    toLastView(myEditTabs) {
      const latestView = myEditTabs.slice(-1)[0]
      if (latestView) {
        const { fullPath, path } = latestView
        this.$router.push(fullPath || path)
      } else {
        this.$router.push(this.permentItem.fullPath)
      }
    },

    // 打开右键菜单栏
    openContextMenu(e) {
      e.preventDefault()
      this.contextMenuVisible = false
      const obj = e.srcElement ? e.srcElement : e.target
      if (obj.id) {
        const path = obj.id.replace('tab-', '')
        const contextmenuIndex = this.myEditTabs.findIndex(item => item.fullPath == path)
        this.contextmenuIndex = contextmenuIndex

        if (this.contextmenuIndex <= 0) {
          this.isDisabledCloseLeftBtnFlag = true
          this.isDisabledCloseRightBtnFlag = false
        } else if (this.contextmenuIndex >= this.myEditTabs.length - 1) {
          this.isDisabledCloseLeftBtnFlag = false
          this.isDisabledCloseRightBtnFlag = true
        } else {
          this.isDisabledCloseLeftBtnFlag = false
          this.isDisabledCloseRightBtnFlag = false
        }

        if (this.myEditTabs.length - 1 === this.contextmenuIndex * 1) {
          this.isDisabledCloseRightBtnFlag = true
        } else {
          this.isDisabledCloseRightBtnFlag = false
        }

        if (this.myEditTabs.length === 1) {
          this.isDisabledCloseOtherBtnFlag = true
        } else {
          this.isDisabledCloseOtherBtnFlag = false
        }

        if (this.myEditTabs[this.contextmenuIndex].name === this.permentItem.name) {
          this.isDisabledCloseAllBtnFlag = true
        } else {
          this.isDisabledCloseAllBtnFlag = false
        }
        this.contextMenuVisible = true
        this.left = e.clientX - document.getElementsByClassName('left--menu')[0].offsetWidth
        this.top = e.clientY - 230
      }
    },
    // 刷新当前页
    curTabReload() {
      this.$emit('reload')
    },
    // 右键操作标签栏
    closeTabs(type) {
      const tabIndex = this.contextmenuIndex
      let deletedTabs = []
      switch (type) {
        case 'all':
          deletedTabs = this.delAll()
          break
        case 'left':
          deletedTabs = this.delLeft(tabIndex)
          break
        case 'right':
          deletedTabs = this.delRight(tabIndex)
          break
        case 'other':
          deletedTabs = this.delOther(tabIndex)
          break
        default:
          break
      }

      if (deletedTabs.some(page => page.fullPath === this.currentPath)) {
        this.toLastView(this.myEditTabs)
      }
      this.contextMenuVisible = false
    },
    delAll() {
      const deletedTabs = this.myEditTabs.slice(0)
      this.myEditTabs = [this.permentItem]
      return deletedTabs
    },
    /**
     * @description 删除tabIndex右边的元素,并返回删除后的元素
     * @params {number} tabIndex
     * @returns {array} deletedTabs
     */
    delRight(tabIndex) {
      const deletedTabs = this.myEditTabs.slice(tabIndex)
      this.myEditTabs = this.myEditTabs.slice(0, tabIndex + 1)
      return deletedTabs
    },
    /**
     * @description 删除tabIndex左边的元素,并返回删除后的元素
     * @params {number} tabIndex
     * @returns {array} deletedTabs
     */
    delLeft(tabIndex) {
      // 删除后的元素
      const deletedTabs = this.myEditTabs.slice(0, tabIndex + 1)
      this.myEditTabs = this.myEditTabs.slice(tabIndex)
      this.myEditTabs = [this.permentItem, ...this.myEditTabs]
      return deletedTabs
    },
    delOther(tabIndex) {
      const deletedTabs = this.myEditTabs.filter((t, i) => i !== tabIndex)
      const item = this.myEditTabs[tabIndex]
      this.myEditTabs = [this.permentItem, item]
      return deletedTabs
    }
  }
}
</script>

<style lang="scss">
.contextmenu {
  width: 100px;
  margin: 0;
  border: 1px solid #ccc;
  background: #fff;
  z-index: 3000;
  position: relative;
  list-style-type: none;
  padding: 5px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, 0.2);
}
.contextmenu li {
  margin: 0;
  padding: 0px 22px;
}
.contextmenu li:hover {
  background: #f2f2f2;
  cursor: pointer;
}
.contextmenu li button {
  color: #2c3e50;
}

.bg {
  width: 100vw;
  height: 100vh;
  left: 0;
  top: 0;
  position: fixed;
  z-index: 1;
  background: rgba(0, 0, 0, 0);
}

.tr-main-content-tabs {
  position: relative;
  z-index: 2000;
  height: 32px;

  .el-tabs {
    width: 100%;
  }
  .el-tabs__header {
    margin: 0px;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__item.is-active.is-closable {
    border-bottom: 1px solid #e4e7ed;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__item.is-active {
    border-bottom: 1px solid #e4e7ed;
  }

  .el-tabs__content {
    background-color: #f0f2f5;
  }
  .el-tabs__item.is-active {
    font-weight: 700;
  }

  .el-tabs__item {
    height: 32px;
    line-height: 32px;
    font-size: 12px;
  }
  .el-tabs__nav-next,
  .el-tabs__nav-prev {
    line-height: 32px;
  }
}
</style>
