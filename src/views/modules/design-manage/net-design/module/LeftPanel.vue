<template>
  <transition name="slide-fade">
    <div>
      <div v-if="!fold" class="topLine">
        <el-button-group style="width: 100%; margin: 5px">
          <el-button type="primary" style="width: 50%">组件</el-button>
          <el-button style="width: 50%" @click="showNetDesign">门户模板</el-button>
        </el-button-group>
      </div>
      <div v-if="!fold" class="searchInput">
        <el-input v-model="searchData" placeholder="请输入你想要查询的组件" clearable></el-input>
      </div>
      <div class="db-left-panel" @click.stop>
        <div :class="fold ? 'page-left page-left-fold' : 'page-left'" :style="{ height }">
          <el-tabs v-model="activeName" tab-position="left" style="height: 200px" class="left-tabs-box" @tab-click="tabClick">
            <el-tab-pane
              name="default"
              :disabled="activeName === 'source' || activeName === 'component'"
              @click.native="changeActiveCode('')"
            >
              <!-- 展开收起 -->
              <span slot="label" class="menu-slot" name="default" @click="toggleSidebar">
                <!--              <i class="iconfont-dashboard menu-icon" :class="fold ? 'icon-zhankaicaidan' : 'icon-shouqicaidan'" />-->
                <span class="menu-title-span">{{ foldText }}</span>
              </span>
            </el-tab-pane>
            <!-- 循环左侧的菜单tab -->
            <el-tab-pane
              v-for="menu in menuList"
              :key="menu.id"
              :name="menu.name"
              @click.stop.native="
                fold = false
                changeActiveCode('')
              "
            >
              <!-- 左侧tab的标题 -->
              <div slot="label" class="menu-slot" @dbclick="toggleSidebar">
                <i :class="['iconfont-dashboard', menu.icon]" class="menu-icon" />
                <span class="menu-title-span">{{ menu.title }}</span>
              </div>
              <!-- 右侧的组件列 -->
              <div class="page-left-content">
                <!-- 当前组件列对应tab的标题，位于组件列最上方 -->
                <div class="page-left-content-title">
                  <div class="page-left-content-title-text">
                    {{ menu.title }}
                  </div>
                </div>
                <!-- 组件列表 -->
                <el-scrollbar>
                  <div class="page-left-content-components">
                    <div class="draggable chat-list">
                      <div
                        v-for="element in menuShow"
                        :key="element.type + element.name + element.navId ? element.navId : ''"
                        :class="element.component ? 'item menu-component drag-node' : 'item drag-node'"
                        draggable="true"
                        :data-type="element.type"
                        :data-name="element.name"
                        :data-navId="element.navId"
                        :data-componentId="element.componentId"
                        @click.stop="addComponent(element)"
                      >
                        <div class="component-name">
                          {{
                            element.componentId || element.navId
                              ? element.name || element.title
                              : element.name + '(默认)' || element.title + '(默认)'
                          }}
                        </div>

                        <div class="img_dispaly chooseDragNode">
                          <el-image v-if="element.logoUrl" :src="element.logoUrl" />
                          <icon-svg v-else-if="element.icon" :name="element.icon" class="page-opt-list-icon" />
                          <img v-else-if="element.img" :src="element.img" class="page-opt-list-img" alt="" />
                          <component :is="element.component" :key="new Date().getTime() + 1" class="page-opt-list-component" />
                        </div>
                      </div>
                    </div>
                  </div>
                </el-scrollbar>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </transition>
</template>
<script>
import basicComponents, { getUtilBasicConfigList } from '@/designModule/js/config/basicComponentsConfig'
import { getNavBasicConfigList } from '@/designModule/js/config/baseNavComponentsConfig'
import g2PlotComponents, { getChartBasicConfigList, getCustomPlots } from '@/designModule/G2Plots/plotList'
import LayerList from './LayerList/index.vue'
import { mapMutations } from 'vuex'
import IconSvg from '@/designModule/SvgIcon'
import { getDictionaryListFromType } from '@/utils'

export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'page-left-panel',
  components: {
    LayerList,
    IconSvg
  },
  props: {
    headerShow: {
      type: Boolean,
      default: true
    },
    height: {
      type: String,
      default: '100vh'
    }
  },
  data() {
    return {
      tabIndex: 0,
      searchData: '',
      g2PlotComponents,
      activeName: 'chart', // 设置左侧tab栏的默认值
      fold: false, // 控制左侧菜单栏伸缩，false为展开，true为收起
      currentTab: 'basic',
      menuList: [
        {
          id: 1,
          name: 'chart',
          title: '基础',
          components: basicComponents
        },
        {
          id: 2,
          name: 'navComponents',
          title: '导航',
          components: []
        },
        {
          id: 3,
          name: 'LUZJ',
          title: '轮播',
          components: []
        },
        {
          id: 4,
          name: 'LBZJ',
          title: '列表',
          components: []
        },
        {
          id: 5,
          name: 'TBZJ',
          title: '图表',
          components: []
        },
        {
          id: 6,
          name: 'KJFS',
          title: '快捷方式',
          components: []
        }
      ],
      currentActive: 'chart'
    }
  },
  computed: {
    // 获取当前类型的组件
    currentComponentList() {
      return this.componentList.filter(item => item.type === this.currentTab)
    },
    foldText() {
      return this.fold ? '展开' : '收起'
    },
    menuShow(val) {
      if (val.searchData === '') {
        return this.menuList[this.tabIndex].components
      } else {
        return this.menuList[this.tabIndex].components.filter(item => item.name.indexOf(this.searchData) > -1)
      }
    }
  },
  watch: {
    fold(isExpand) {
      if (isExpand && this.activeName === 'default') {
        this.activeName = 'chart'
      }
    }
  },
  created() {
    this.initList()
    console.log(basicComponents, 101010)
    this.g2PlotComponents = [...this.g2PlotComponents, ...getCustomPlots()]
    this.menuList[3].components = this.g2PlotComponents
  },
  mounted() {
    this.nodeDrag()
  },
  methods: {
    ...mapMutations('dashboard', ['changeActiveCode']),
    changeActiveIndex(index) {
      this.tabIndex = index
    },
    nodeDrag() {
      this.$nextTick(() => {
        const nodes = document.querySelectorAll('.drag-node')
        nodes.forEach(node => {
          node.addEventListener('dragstart', event => {
            const type = node.getAttribute('data-type')
            const name = node.getAttribute('data-name')
            const navId = node.getAttribute('data-navId')
            const componentId = node.getAttribute('data-componentId')
            // 从menuList中获取当前拖拽的组件
            let element = ''
            //如果当前选择的tab是导航，则element内会多一个navId属性
            if (this.activeName === 'navComponents') {
              if (!navId) {
                element = this.menuList
                  .find(item => item.name === this.activeName)
                  ?.components.find(item => item.type === type && item.name === name && !item.navId)
              } else {
                element = this.menuList
                  .find(item => item.name === this.activeName)
                  ?.components.find(item => item.type === type && item.name === name && Number(navId) === item.navId)
              }
            } else if (
              this.activeName === 'LUZJ' ||
              this.activeName === 'LBZJ' ||
              this.activeName === 'TBZJ' ||
              this.activeName === 'KJFS'
            ) {
              if (componentId) {
                element = this.menuList
                  .find(item => item.name === this.activeName)
                  ?.components.find(item => item.type === type && item.name === name && Number(componentId) === item.componentId)
              } else {
                element = this.menuList
                  .find(item => item.name === this.activeName)
                  ?.components.find(item => item.type === type && item.name === name && !item.componentId)
              }
            } else {
              element = this.menuList
                .find(item => item.name === this.activeName)
                ?.components.find(item => item.type === type && item.name === name)
            }
            console.log('leftpanelEvent', element)
            /* 设置拖拽传输数据 */
            event.dataTransfer.setData(
              'dragComponent',
              JSON.stringify({
                ...element,
                offsetX: event.offsetX,
                offsetY: event.offsetY
              })
            )
          })
        })
        // 阻止默认动作
        document.addEventListener(
          'drop',
          e => {
            e.preventDefault()
          },
          false
        )
      })
    },
    // 拖拽组件时触发
    onEnd(e) {},
    // 点击左侧组件时触发
    addComponent(element) {
      this.$emit('addComponent', element)
    },
    // 初始化
    initList() {},
    // 点击tab标签
    tabClick(tab) {
      if (tab.index !== '0') {
        this.fold = false
        this.currentActive = this.activeName
        if (tab.name === 'navComponents') {
          this.setNavComponents(tab.index)
        }
        if (tab.name === 'LUZJ' || tab.name === 'LBZJ' || tab.name === 'KJFS') {
          this.setUtilComponents(tab.name, tab.index)
        }
        if (tab.name === 'TBZJ') {
          this.setChartComponents(tab.name, tab.index)
        }
        this.changeActiveIndex(tab.index - 1)
        this.searchData = ''
      }
      this.nodeDrag()
    },
    getDictionaryListFromType(type) {
      const list = getDictionaryListFromType('portlet_type')
      const filterList = {}
      list.forEach(item => {
        filterList[item.value] = item.child.map(items => items.value)
      })
      return filterList[type]
    },
    toggleSidebar() {
      if (this.activeName === 'source' || this.activeName === 'component') return
      this.fold = !this.fold
      this.$emit('toggleLeftSidebar')
      setTimeout(() => {
        this.activeName = this.currentActive
      })
    },
    openRightPanel(config) {
      this.$emit('openRightPanel', config)
    },
    //获取nav标签下的components属性
    setNavComponents(index) {
      getNavBasicConfigList(this.$route.query.orgId).then(res => {
        this.$set(this.menuList[index - 1], 'components', res)
        setTimeout(() => {
          this.nodeDrag()
        }, 0)
      })
    },
    setUtilComponents(typeList, index) {
      getUtilBasicConfigList({
        typeList,
        organizationId: this.$route.query.orgId
      }).then(res => {
        this.$set(this.menuList[index - 1], 'components', res)
        setTimeout(() => {
          this.nodeDrag()
        }, 0)
      })
    },
    setChartComponents(typeList, index) {
      getChartBasicConfigList({
        typeList,
        organizationId: this.$store.state.dashboard.pageInfo.organizationId
      }).then(res => {
        this.$set(this.menuList[index - 1], 'components', res)
        setTimeout(() => {
          this.nodeDrag()
        }, 0)
      })
    },
    showNetDesign() {
      this.$emit('showNetDesign')
    }
  }
}
</script>

<style lang="scss" scoped>
@import './fonts/iconfont.css';
.searchInput {
  padding-left: 5px;
  padding-right: 5px;
  margin-bottom: 5px;
}
.db-left-panel {
  display: flex;
  background-color: var(--db-background-leftPanel);

  .db-folder-wrap {
    width: 20px;
    position: relative;

    i {
      position: absolute;
      top: 50%;
      left: 0;
      transform: translateY(-50%);
      font-size: 20px;
      color: #fff;
      cursor: pointer;
      z-index: 1;
    }

    &:hover {
      background: rgba(143, 225, 255, 0.1);
    }
  }

  .page-left {
    box-sizing: border-box;

    > * {
      color: #fff;
    }

    .iconfont-dashboard {
      color: var(--db-el-title);
    }

    .flexible {
      width: 45px;
      /* border-right: 1px solid #ccc; */
      text-align: center;
    }

    .el-tabs {
      width: 250;
      position: relative;
      height: 100% !important;
      overflow: visible;

      .is-active {
        .iconfont-dashboard {
          color: var(--db-el-color-primary);
        }
        .menu-title-span {
          color: var(--db-el-color-primary) !important;
        }
      }

      .el-tab-pane {
        height: 100%;
      }

      .page-left-content {
        height: 100%;
      }

      ::v-deep .el-tabs__content {
        height: 100%;
        width: 160px;

        .page-left-content-title {
          background-color: var(--db-background-2);
          color: var(--db-el-title);
          font-size: 14px;
          margin: 8px;
          margin-top: 0;
          margin-bottom: 0;
          padding: 8px 0;
          border-bottom: 1px solid var(--db-el-background-3);

          .page-left-content-title-text {
            /*border-left: 4px solid #007aff;*/
            position: relative;
            padding-left: 12px;
            &:after {
              position: absolute;
              left: 0;
              top: 50%;
              transform: translateY(-50%);
              content: '';
              width: 4px;
              height: 14px;
              background-color: var(--db-el-color-primary);
            }
          }
        }
        .el-scrollbar__view {
          height: calc(94vh - 55px);
        }
        .page-left-content-components {
          width: 160px;
          text-align: center;
          padding-bottom: 20px;
          margin-bottom: 20px;

          .draggable {
            display: flex;
            flex-wrap: wrap;
            cursor: pointer;
            box-sizing: border-box;
            justify-content: center;
            padding: 8px;
            cursor: move;

            .item {
              width: 100%;
              background: var(--db-background-2);
              margin-bottom: 8px;
              // margin-right: 8px;
              border: 1px solid #e8e8e8;

              .component-name {
                background: var(--db-background-2);
                color: var(--db-el-title);
                font-size: 12px;
                padding: 4px 8px;
                text-align: left;
                border-bottom: 1px solid #e8e8e8;
              }
              .sampleImg {
                margin: 0 auto;
                width: 102px;
                height: 73px;
                display: block;
              }

              .img_dispaly {
                padding: 8px 0;
                margin: 0 auto;
                text-align: center;
                width: 120px;

                .icon-svg {
                  width: 60px !important;
                  height: 60px !important;
                }

                img {
                  height: 60px;
                  max-width: 100%;
                }
              }
            }

            .menu-component {
              .page-opt-list-component {
                width: 102px;
                height: 75px;
                margin: 0 auto;
              }
              .img_dispaly {
                height: 80px;
              }
            }
          }
        }
      }
    }

    ::v-deep .el-tabs__header {
      width: 50px;
      height: 100%;
      margin-right: 0 !important;
    }

    ::v-deep .el-tabs--left .el-tabs__nav-wrap.is-left::after {
      width: 0 !important;
    }

    .el-tabs__active-bar {
      transform: none !important;
      height: 0 !important;
    }

    .el-tabs__nav-wrap.is-left::after {
      left: 0;
    }

    .el-tabs__nav-wrap {
      height: 100%;
      /* border-right: 1px solid #ccc; */
    }

    ::v-deep .el-tabs__nav-scroll {
      background-color: var(--db-background-2);
    }
  }

  .page-left-fold {
    width: 45px;
    overflow: hidden;
    /* border-right: 1px solid #ccc; */

    .el-tabs__content {
      border: none;
    }
  }
  .left-tabs-box {
    ::v-deep .el-tabs__item {
      height: 35px !important;
      .menu-slot {
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        color: var(--db-el-title);
        .menu-icon {
          height: 20px;
        }
        .menu-title-span {
          display: block;
          width: 100%;
          font-size: 12px;
          color: var(--db-el-title);
          text-align: center;
        }
      }
    }
  }
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.8s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter,
.slide-fade-leave-to

/* .slide-fade-leave-active for below version 2.1.8 */ {
  transform: translateX(10px);
  opacity: 0;
}

::v-deep .el-tabs__item.is-left {
  text-align: center;
  padding: 0;
}

::v-deep .el-scrollbar__wrap {
  // margin-right: 0 !important;
}

.topLine {
  display: flex;
}
</style>
