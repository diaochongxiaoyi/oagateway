<!--
 * @Descripttion: 标签栏
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-31 16:23:55
-->
<template>
  <div class="tr-main-content-tabs" style="background-color: #fff">
    <el-tabs :value="currentPath" type="card" @tab-remove="removeTab" @tab-click="clickTab" @contextmenu.prevent.native="openContextMenu">
      <el-tab-pane
        v-for="item in editableTabs"
        ref="tag"
        :key="item.fullPath"
        :label="`${item.name}`"
        :closable="item.name !== '首页'"
        :name="item.fullPath"
        :path="item.path"
        :full-path="item.fullPath"
      />
    </el-tabs>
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
import { mapGetters } from 'vuex'
export default {
  name: 'index',
  inject: ['reload'],
  data() {
    return {
      currentPath: '/index',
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
  computed: {
    ...mapGetters(['editableTabs'])
  },
  watch: {
    $route() {
      this.addTab()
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
    // 添加tab到store
    addTab() {
      const { path, fullPath, meta } = this.$route
      if (path) {
        this.currentPath = fullPath
        const json = {
          fullPath: fullPath,
          path: path,
          meta: meta
        }
        // console.log('addTab', json)
        this.$store.dispatch('tabs/addTab', json)
      }
    },
    // tab点击切换路由
    clickTab(tab) {
      // 找到点击的页面在 tag 列表里是哪个
      const page = this.editableTabs.find(page => page.fullPath === tab.name)
      this.$router.push(page.fullPath)
    },
    // 删除标签页
    removeTab(name) {
      this.$store.dispatch('tabs/delTab', { fullPath: name }).then(editableTabs => {
        // 检查激活的的页签是否存在操作后的页签栏中
        if (!editableTabs.some(item => item.fullPath == this.currentPath)) {
          this.toLastView(editableTabs)
        }
      })
    },
    // 激活标签被删除 切换到最后一个标签
    toLastView(editableTabs) {
      const latestView = editableTabs.slice(-1)[0]
      if (latestView) {
        const { fullPath, path } = latestView
        this.$router.push(fullPath || path)
      } else {
        this.$router.push('/')
      }
    },

    // 打开右键菜单栏
    openContextMenu(e) {
      e.preventDefault()
      this.contextMenuVisible = false
      const obj = e.srcElement ? e.srcElement : e.target
      if (obj.id) {
        const path = obj.id.replace('tab-', '')
        const contextmenuIndex = this.editableTabs.findIndex(item => item.fullPath == path)
        this.contextmenuIndex = contextmenuIndex

        if (this.contextmenuIndex <= 0) {
          this.isDisabledCloseLeftBtnFlag = true
          this.isDisabledCloseRightBtnFlag = false
        } else if (this.contextmenuIndex >= this.editableTabs.length - 1) {
          this.isDisabledCloseLeftBtnFlag = false
          this.isDisabledCloseRightBtnFlag = true
        } else {
          this.isDisabledCloseLeftBtnFlag = false
          this.isDisabledCloseRightBtnFlag = false
        }

        if (this.editableTabs.length - 1 === this.contextmenuIndex * 1) {
          this.isDisabledCloseRightBtnFlag = true
        } else {
          this.isDisabledCloseRightBtnFlag = false
        }

        if (this.editableTabs.length === 1) {
          this.isDisabledCloseOtherBtnFlag = true
        } else {
          this.isDisabledCloseOtherBtnFlag = false
        }

        if (this.editableTabs[this.contextmenuIndex].name === '首页') {
          this.isDisabledCloseAllBtnFlag = true
        } else {
          this.isDisabledCloseAllBtnFlag = false
        }
        this.contextMenuVisible = true
        this.left = e.clientX - document.getElementsByClassName('sidebar-container')[0].offsetWidth
        this.top = e.clientY - 100
      }
    },
    // 刷新当前页
    curTabReload() {
      this.$router.go(0)
    },
    // 右键操作标签栏
    closeTabs(type) {
      const tabIndex = this.contextmenuIndex
      this.$store.dispatch('tabs/delTabWithType', { type, tabIndex }).then(editableTabs => {
        // 检查激活的的页签是否存在操作后的页签栏中
        if (!editableTabs.some(item => item.fullPath == this.currentPath)) {
          this.toLastView(editableTabs)
        }
      })
      this.contextMenuVisible = false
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
