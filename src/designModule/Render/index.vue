<template>
  <div
    v-if="isInit"
    ref="db-render-wrap"
    :key="`${pageInfo.pageConfig.w}${pageInfo.pageConfig.h}`"
    class="db-render-wrap design-drag-wrap render-theme-wrap"
    :style="{
      width: pageInfo.resolutionRatioType === 1 ? pageInfo.resolutionRatioValue + 'px' : '100%',
      height: '100%',
      backgroundColor: pageInfo.pageConfig.bgColor,
      backgroundImage: `url(${pageInfo.pageConfig.bg})`
    }"
    @drop="drop($event)"
    @dragover.prevent
  >
    <div v-if="navId !== null || (pageInfo.pageConfig.navConfig && pageInfo.pageConfig.navConfig.config)">
      <nav-configuration v-if="isInit" :config="navConfig" @openRightPanel="openRightPanel">
        <navigation-base
          id="navRender"
          :style="{
            height:
              (navConfig.type || Number(navConfig.type) === 0) && navConfig.config.customize.height
                ? navConfig.config.customize.height[navConfig.type] + 'px'
                : navConfig.type === 3
                ? '150px'
                : '100px'
          }"
          :config="navConfig.config"
          :type="String(navConfig.type)"
          :menu-list="navConfig.menuList"
        >
        </navigation-base>
      </nav-configuration>
    </div>
    <el-container
      :style="leftContainerCss"
      :class="{ leftContainer: (navConfig.type === 3 || navConfig.type === '3') && navConfig.config.customize.height }"
    >
      <!-- :style="{
          position: 'static',
          backgroundColor: navConfig.config.customize.menuColor,
          height: 'calc(100vh - 140px)',
          width: '200px'
        }" -->
      <left-menu
        v-if="navId !== null && (navConfig.type === 3 || navConfig.type === '3')"
        :style="{
          position: 'static',
          backgroundColor: navConfig.config.customize.menuColor
        }"
        :is-collapse="!navConfig.config.customize.showAside"
        :menu-list="navConfig.menuList"
        :background-color="navConfig.config.customize.menuColor"
        :text-color="navConfig.config.customize.textColor"
        :active-text-color="navConfig.config.customize.activeTextColor"
      />
      <!-- :style="{
          width: navConfig.type === 3 ? 'calc(100% - 200px)' : '100%',
          height: navConfig.type === 3 ? 'calc(100vh - 140px)' : '100%',
          overflowY: navConfig.type === 3 ? 'auto' : 'no',
          overflowX: 'hidden'
        }" -->
      <div class="gridContainer">
        <!-- style="position: relative; min-height: 1085px" -->
        <grid-layout
          ref="gridlayout"
          style="position: relative; min-height: 1085px"
          :layout="chartList"
          :col-num="colNum"
          :row-height="10"
          :prevent-collision="layoutType === '1'"
          :responsive="layoutType === '0'"
          :is-resizable="true"
          :vertical-compact="layoutType === '0'"
          :use-css-transforms="true"
          :is-draggable="true"
          :margin="[5, 5]"
          :cols="{ lg: 24, md: 24, sm: 24, xs: 24, xxs: 12 }"
        >
          <grid-item
            v-for="(item, index) in regularLayout"
            v-if="layoutType === '1'"
            :key="item.i"
            :index-id="index"
            :x="item.x"
            :y="item.y"
            :w="item.w"
            :h="item.h"
            :i="item.i"
            :is-draggable="false"
            :is-resizable="false"
            class="gridItemBox"
          />
          <grid-item
            v-for="card in chartList"
            :id="`${card.code}`"
            :ref="`layoutItem_${card.code}`"
            :key="card.code"
            :style="{
              marginTop: card.type === 'baseMenu' ? '-6px' : '0px'
            }"
            :min-w="1"
            :min-h="2"
            :x="card.x"
            :y="card.y"
            :w="card.w"
            :h="card.h"
            :i="card.i"
            :is-resizable="layoutType === '0'"
            :is-draggable="layoutType === '0'"
            @resized="resizestop"
            @moved="dragstop"
          >
            <configuration v-if="isInit" :config="card" @openRightPanel="openRightPanel">
              <render-card :ref="'RenderCard' + card.code" :config="card" />
            </configuration>
          </grid-item>
        </grid-layout>
      </div>
    </el-container>
  </div>
</template>
<script>
import NavigationBase from '@/views/modules/navigationManage/modules/navigation-base'
import leftMenu from '@/views/modules/navigationManage/modules/leftMenu'
import { mapState, mapMutations } from 'vuex'
import RenderCard from './RenderCard.vue'
import Configuration from './Configuration.vue'
import navConfiguration from './navConfiguration.vue'
import { randomString } from '../js/utils'
import { compile } from 'tiny-sass-compiler/dist/tiny-sass-compiler.esm-browser.prod.js'
import plotList, { getCustomPlots } from '../G2Plots/plotList'
import VueGridLayout from 'vue-grid-layout'
import _ from 'lodash'
export default {
  name: 'dashboard-render',
  components: {
    RenderCard,
    Configuration,
    navConfiguration,
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    NavigationBase,
    leftMenu
  },
  props: {
    ruleKey: {
      type: Number,
      default: 0
    },
    layoutType: {
      type: String,
      default: '0'
    },
    layoutIndex: {
      type: Number,
      default: -1
    }
  },
  data() {
    return {
      vLine: [],
      hLine: [],
      themeCss: '',
      // 临时冻结拖拽
      freeze: false,
      plotList,
      colNum: 24,
      regularLayoutList: [
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 24, h: 18, i: '2' },
          { x: 0, y: 36, w: 24, h: 12, i: '3' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 24, h: 18, i: '2' },
          { x: 0, y: 36, w: 12, h: 18, i: '3' },
          { x: 12, y: 36, w: 12, h: 18, i: '4' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 12, h: 18, i: '2' },
          { x: 12, y: 18, w: 12, h: 18, i: '3' },
          { x: 0, y: 36, w: 24, h: 18, i: '4' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 8, h: 18, i: '2' },
          { x: 8, y: 18, w: 16, h: 18, i: '3' },
          { x: 0, y: 36, w: 24, h: 18, i: '4' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 16, h: 18, i: '2' },
          { x: 16, y: 18, w: 8, h: 18, i: '3' },
          { x: 0, y: 36, w: 24, h: 18, i: '4' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 12, h: 18, i: '2' },
          { x: 12, y: 18, w: 12, h: 18, i: '3' },
          { x: 0, y: 36, w: 12, h: 18, i: '4' },
          { x: 12, y: 36, w: 24, h: 18, i: '5' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 16, h: 18, i: '2' },
          { x: 16, y: 18, w: 8, h: 18, i: '3' },
          { x: 0, y: 36, w: 8, h: 18, i: '4' },
          { x: 8, y: 36, w: 8, h: 18, i: '5' },
          { x: 16, y: 36, w: 8, h: 18, i: '6' },
          { x: 0, y: 54, w: 24, h: 18, i: '7' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 8, h: 18, i: '2' },
          { x: 8, y: 18, w: 16, h: 18, i: '3' },
          { x: 0, y: 36, w: 8, h: 18, i: '4' },
          { x: 8, y: 36, w: 8, h: 18, i: '5' },
          { x: 16, y: 36, w: 8, h: 18, i: '6' },
          { x: 0, y: 54, w: 24, h: 18, i: '7' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 8, h: 18, i: '2' },
          { x: 8, y: 18, w: 16, h: 18, i: '3' },
          { x: 0, y: 36, w: 12, h: 18, i: '4' },
          { x: 12, y: 36, w: 12, h: 18, i: '5' },
          { x: 0, y: 54, w: 24, h: 18, i: '6' }
        ],
        [
          { x: 0, y: 0, w: 24, h: 18, i: '1' },
          { x: 0, y: 18, w: 8, h: 18, i: '2' },
          { x: 8, y: 18, w: 16, h: 18, i: '3' },
          { x: 0, y: 36, w: 8, h: 18, i: '4' },
          { x: 8, y: 36, w: 16, h: 18, i: '5' },
          { x: 0, y: 54, w: 24, h: 18, i: '6' }
        ],
        [
          { x: 0, y: 0, w: 12, h: 18, i: '1' },
          { x: 12, y: 0, w: 12, h: 18, i: '2' },
          { x: 0, y: 18, w: 12, h: 18, i: '3' },
          { x: 12, y: 18, w: 12, h: 18, i: '4' },
          { x: 0, y: 36, w: 12, h: 18, i: '5' },
          { x: 12, y: 36, w: 12, h: 18, i: '6' }
        ],
        [
          { x: 0, y: 0, w: 8, h: 18, i: '1' },
          { x: 8, y: 0, w: 8, h: 18, i: '2' },
          { x: 16, y: 0, w: 8, h: 18, i: '3' },
          { x: 0, y: 18, w: 8, h: 18, i: '4' },
          { x: 8, y: 18, w: 8, h: 18, i: '5' },
          { x: 16, y: 18, w: 8, h: 18, i: '6' },
          { x: 0, y: 36, w: 8, h: 18, i: '7' },
          { x: 8, y: 36, w: 8, h: 18, i: '8' },
          { x: 16, y: 36, w: 8, h: 18, i: '9' }
        ]
      ],
      navId: null,
      navConfig: {},
      minHeightList: [],
      orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
    }
  },
  computed: {
    ...mapState({
      pageConfig: state => state.dashboard.pageInfo.pageConfig,
      pageInfo: state => state.dashboard.pageInfo,
      chartList: state => state.dashboard.pageInfo.chartList,
      activeCode: state => state.dashboard.activeCode,
      hoverCode: state => state.dashboard.hoverCode,
      themeJson: state => state.dashboard.pageInfo.pageConfig.themeJson,
      isInit: state => !state.dashboard.pageLoading,
      scale: state => state.dashboard.zoom / 100
    }),
    regularLayout() {
      return this.regularLayoutList[this.layoutIndex - 1]
    },
    leftContainerCss() {
      return {
        '--height':
          (this.navConfig.type || String(this.navConfig.type) == 0) && this.navConfig.config.customize.height
            ? this.navConfig.config.customize.height[this.navConfig.type] + 'px'
            : this.navConfig.type == 3
            ? '150px'
            : '100px',
        // '-bgc': this.navConfig.config.customize.menuColor
        '--gridWidth': this.navConfig.type === 3 ? 'calc(100% - 200px)' : '100%',
        '--gridHeight':
          this.navConfig.type === 3
            ? this.navConfig.config.customize.height
              ? `calc(100vh - ${this.navConfig.config.customize.height[this.navConfig.type]}px - 40px)`
              : 'calc(100vh - 190px)'
            : '100%',
        '--overflowY': this.navConfig.type === 3 ? 'auto' : 'no'
      }
    }
  },
  watch: {
    pageConfig: {
      handler(pageConfig) {
        this.$nextTick(() => {
          const style = document.createElement('style')
          if (pageConfig && pageConfig.themeJson && pageConfig.themeJson.themeCss) {
            const themeCss = pageConfig.themeJson.themeCss
            if (themeCss) {
              const themeStr = compile(themeCss).code
              style.type = 'text/css'
              style.innerText = themeStr
              document.getElementsByTagName('head')[0].appendChild(style)
            }
          }
        })
      },
      deep: true,
      immediate: true
    },
    'pageConfig.navConfig': {
      handler(val) {
        if (val) {
          if (val.id) {
            if (val.config && val.config !== 'null') {
              this.navConfig = JSON.parse(val.config)
              this.navId = val.id
            } else {
              this.$commonGet('navigation', 'getInfoById', { id: val.id, orgParentIds: this.orgParentIds }).then(res => {
                this.$set(this.navConfig, 'type', res.result.type)
                this.$set(this.navConfig, 'config', JSON.parse(res.result.config))
                // this.navConfig.menuList = res.result.menuList ? res.result.menuList : []
                // this.navConfig.type = res.result.type
                // this.navConfig.config = JSON.parse(res.result.config)
                this.$commonGet('navigation', 'navDrapList', { navId: val.id }).then(res => {
                  if (res.code === 200) {
                    if (res.result) {
                      let list = []
                      res.result.forEach(val => {
                        list = [...list, ...val.list]
                      })
                      list.forEach((val, index) => {
                        val.sortNum = String(index)
                        // val.state = String(val.isCheck) || '1'
                        val.children.forEach(val2 => {
                          val2.sortNum = String(val2.weight)
                          // val2.state = String(val2.isCheck) || '1'
                          val2.linkUrl = val2.referenceUrl
                        })
                      })
                      if (JSON.stringify(list) != JSON.stringify(this.navConfig.menuList)) this.$set(this.navConfig, 'menuList', list)
                    }
                  }
                })
                if (!this.navConfig.menuList) this.$set(this.navConfig, 'menuList', [])
                this.navId = val.id
              })
            }
          } else {
            if (val.config && val.config !== 'null') {
              this.navConfig = JSON.parse(val.config)
              this.navId = null
            } else {
              this.navConfig = {}
              this.navId = null
            }
          }
        }
      },
      deep: true,
      immediate: true
    },
    'pageConfig.layoutIndex': {
      handler(val) {
        if (val && val >= 1 && this.pageConfig.layoutType === '1') {
          const _chartList = this.chartList
          const _regularLayout = this.regularLayout
          if (_chartList.length <= _regularLayout.length) {
            _chartList.forEach((item, index) => {
              item.w = _regularLayout[index].w
              item.h = _regularLayout[index].h
              item.x = _regularLayout[index].x
              item.y = _regularLayout[index].y
            })
            console.log(_chartList)
            this.chartList = _.cloneDeep(_chartList)
          } else {
            _chartList.forEach((item, index) => {
              const _index = index % this.regularLayout.length
              const _level = Math.floor(index / this.regularLayout.length)
              item.w = _regularLayout[_index].w
              item.h = _regularLayout[_index].h
              item.x = _regularLayout[_index].x
              item.y =
                _level > 0
                  ? _regularLayout[_index].y +
                    (this.regularLayout[this.regularLayout.length - 1].y + this.regularLayout[this.regularLayout.length - 1].h) * _level
                  : _regularLayout[_index].y
            })
            console.log(_chartList)
            this.chartList = _.cloneDeep(_chartList)
          }
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.styleSet()
    this.plotList = [...this.plotList, ...getCustomPlots()]
  },
  methods: {
    ...mapMutations('dashboard', [
      'changeLayout',
      'changeActiveCode',
      'changeChartConfig',
      'changeActiveItemWH',
      'changeActiveItemConfig',
      'addItem',
      'delItem',
      'resetPresetLine',
      'changeGridShow',
      'setPresetLine',
      'saveTimeLine'
    ]),
    // 获取到后端传来的主题样式并进行修改
    styleSet() {
      const style = document.createElement('style')
      if (this.themeJson && this.themeJson.themeCss) {
        const styleStr = this.themeJson.themeCss
        const themeCss = compile(styleStr).code
        style.type = 'text/css'
        style.innerText = themeCss
        document.getElementsByTagName('head')[0].appendChild(style)
      } else {
        style.remove()
      }
    },
    // 点击当前组件时打开右侧面板
    openRightPanel(config) {
      this.$emit('openRightPanel', config)
    },
    // 判断元素在那个div中
    isInLayoutIndex(posi) {
      const mouseX = posi.clientX
      const mouseY = posi.clientY
      const divs = document.querySelectorAll('.gridItemBox')
      for (let i = 0; i < divs.length; i++) {
        const div = divs[i]
        const rect = div.getBoundingClientRect()

        // 判断鼠标是否在当前div内部
        if (mouseX >= rect.left && mouseX <= rect.right && mouseY >= rect.top && mouseY <= rect.bottom) {
          return div.getAttribute('index-id')
        }
      }
    },
    // 判断元素是否在layout中
    isInLayout(i, x, y) {
      const mouseX = x
      const mouseY = y
      const divs = this.regularLayoutList[this.layoutIndex - 1]
      for (let i = 0; i < divs.length; i++) {
        const div = divs[i]
        const rect = { x: div['x'] - 1, y: div['y'] - 1, w: div['w'], h: div['h'] }
        // 判断鼠标是否在当前div内部
        if (mouseX >= rect.x && mouseX <= rect.x + rect.w && mouseY >= rect.y && mouseY <= rect.y + rect.h) {
          return divs[i].i
        }
      }
    },
    drop(e) {
      console.log('drop')
      e.preventDefault()
      // 解决：火狐拖放后，总会默认打开百度搜索，如果是图片，则会打开图片的问题。
      e.stopPropagation()
      const transferData = e.dataTransfer.getData('dragComponent')
      const _transferData = JSON.parse(transferData)
      if (this.layoutType === '1' && _transferData.type !== 'baseNav') {
        if (transferData) {
          const posi = {}
          posi.clientX = e.clientX
          posi.clientY = e.clientY
          const _index = this.isInLayoutIndex(posi)
          if (_index && this.layoutIndex >= 0) {
            let _transferData = JSON.parse(transferData)
            const _layoutItem = {
              w: this.regularLayoutList[this.layoutIndex - 1][_index].w,
              y: this.regularLayoutList[this.layoutIndex - 1][_index].y,
              x: this.regularLayoutList[this.layoutIndex - 1][_index].x,
              h: this.regularLayoutList[this.layoutIndex - 1][_index].h
            }
            const finditem = this.chartList.find(item => item.x === _layoutItem.x && item.y === _layoutItem.y)
            if (finditem) {
              const _index = this.chartList.findIndex((ele, index) => {
                return ele.childIndex === finditem.childIndex
              })
              this.addChatInLayout({ ..._transferData, ..._layoutItem, childIndex: _index }, _index, this.chartList)
            } else {
              _transferData = { ..._transferData, ..._layoutItem, childIndex: _index }
              console.log(_transferData)
              this.addChart(_transferData, { x: e?.x, y: e?.y })
            }
          }
        }
      } else {
        if (transferData) {
          const _transferData = JSON.parse(transferData)
          _transferData.clientX = e.clientX
          _transferData.clientY = e.clientY
          this.addChart(_transferData, { x: e?.x, y: e?.y })
        }
      }
    },
    resizestop(i, height, width) {
      const chart = this.chartList?.find(item => item.code === i)
      const newChart = {
        ...chart,
        w: width,
        h: height
      }
      this.changeChartConfig({ code: chart.code, w: width, h: height })
      if (i === this.activeCode) {
        this.changeActiveItemWH({ code: chart.code, w: width, h: height })
      }
      this.saveTimeLine(`改变${chart?.title}大小`)
    },
    changePosition(item1, item2) {
      console.log(item1, item2)
      // 取数据映射数据
      const item1Map = this.regularLayoutList[this.layoutIndex].find(item => item.i === item1.childIndex)
      const item2Map = this.regularLayoutList[this.layoutIndex].find(item => item.i === item2.childIndex)
      // 定义中间变量交换
      const temp1 = _.cloneDeep({ ...item1, ...item1Map })
      console.log('temp1', temp1)
      const temp2 = _.cloneDeep({ ...item2, ...item2Map })
      console.log('temp2', temp2)
      //   注意：修改的是影响显示的实际数组 layout
      this.chartList.forEach(item => {
        // 找到 item1,将 item1 的信息换成item2
        if (item.childIndex === item1Map.i) {
          item.x = temp2.x
          item.w = temp2.w
          item.y = temp2.y
          item.h = temp2.h
        }
        if (item.childIndex === item2Map.i) {
          item.x = temp1.x
          item.w = temp1.w
          item.y = temp1.y
          item.h = temp1.h
        }
      })
      console.log(this.chartList)
      this.chartList = _.cloneDeep(this.chartList)
    },
    dragstop(i, left, top, e) {
      const chart = this.chartList?.find(item => item.code === i)
      console.log('dragstop', i, left, top)
      if (!this.freeze) {
        if (this.layoutType === '0') {
          this.changeChartConfig({ code: chart.code, x: left, y: top })
          if (i === this.activeCode) {
            this.changeActiveItemWH({ code: chart.code, x: left, y: top })
          }
        } else if (this.layoutType === '1') {
          setTimeout(() => {
            const _index = this.isInLayout(i, left, top)
            if (_index) {
              const _layoutItem = {
                w: this.regularLayoutList[this.layoutIndex - 1][_index - 1].w,
                y: this.regularLayoutList[this.layoutIndex - 1][_index - 1].y,
                x: this.regularLayoutList[this.layoutIndex - 1][_index - 1].x,
                h: this.regularLayoutList[this.layoutIndex - 1][_index - 1].h,
                childIndex: _index
              }
              this.changeChartConfig({ code: chart.code, ..._layoutItem })
              if (i === this.activeCode) {
                this.changeActiveItemWH({ code: chart.code, ..._layoutItem })
              }
            }
          }, 200)
        }
      } else {
        const index = this.chartList.findIndex(_chart => _chart.code === chart.code)
        this.$set(this.chartList, index, chart)
        this.changeChartConfig({
          ...chart,
          updateKey: new Date().getTime()
        })
      }
      this.changeGridShow(false)
      this.freeze = false
      this.saveTimeLine(`拖拽${chart?.title}`)
      console.log(this.chartList)
    },
    // 新增元素
    addChart(chart, position) {
      console.log('addChart')
      console.log('chart', chart)
      const _chart = typeof chart === 'string' ? JSON.parse(chart) : chart
      const option = _chart.option
      let new_pos = null
      const index = this.chartList.length
      if (this.layoutType === '0') {
        const parentRect = this.$refs['db-render-wrap'].getBoundingClientRect()
        const el = this.$refs.gridlayout.$children[index]
        el.dragging = { top: _chart.clientY - parentRect.top, left: _chart.clientX - parentRect.left }
        new_pos = el.calcXY(_chart.clientY - parentRect.top, _chart.clientX - parentRect.left)
      } else {
        new_pos = { x: _chart.x, y: _chart.y }
      }

      const code = !_chart.code ? randomString(8) : _chart.code
      const config = {
        ..._chart,
        x: new_pos.x,
        y: new_pos.y,
        code,
        i: code,
        option
      }
      // 如果拉拽的是导航则直接展示导航
      if (chart.type === 'baseNav') {
        console.log(config)
        if (config.navId) {
          this.$commonGet('navigation', 'getInfoById', { id: config.navId, orgParentIds: this.orgParentIds }).then(res => {
            if (this.navConfig && (this.navConfig.type || String(this.navConfig.type) == 0)) {
              if ((this.navConfig.type === 3 && res.result.type !== 3) || (this.navConfig.type !== 3 && res.result.type === 3)) {
                this.$confirm('切换此导航可能会影响已有布局！', '提示', {
                  confirmButtonText: '确定',
                  cancelButtonText: '取消',
                  type: 'warning'
                })
                  .then(() => {
                    this.$message({
                      type: 'success',
                      message: '修改成功!'
                    })
                    this.addChartConfirm(config, res)
                  })
                  .catch(() => {
                    this.$message({
                      type: 'info',
                      message: '修改失败'
                    })
                  })
              } else {
                this.addChartConfirm(config, res)
              }
            } else {
              this.addChartConfirm(config, res)
            }
            localStorage.setItem('organizationIdDH', res.result.organizationId)
            // console.log('this.navConfig', this.navConfig)
          })
        } else {
          this.$set(this.navConfig, 'menuList', [])
          this.$set(this.navConfig, 'type', config.navType)
          this.$set(this.navConfig, 'config', config.config)
          this.$store.state.dashboard.pageInfo.pageConfig.navConfig = {
            id: null,
            code: null,
            config: JSON.stringify(this.navConfig)
          }
          this.$forceUpdate()
        }
      } else {
        config.key = config.code
        this.addChatInLayout(config, index, this.chartList)
      }
    },
    addChartConfirm(config, res) {
      this.$set(this.navConfig, 'menuList', [])
      this.$set(this.navConfig, 'type', res.result.type)
      this.$set(this.navConfig, 'config', JSON.parse(res.result.config))
      this.$commonGet('navigation', 'navDrapList', { navId: config.navId })
        .then(res => {
          if (res.code === 200) {
            if (res.result) {
              let list = []
              res.result.forEach(val => {
                list = [...list, ...val.list]
              })
              list.forEach((val, index) => {
                val.sortNum = String(index)
                // val.state = String(val.isCheck) || '1'
                val.children.forEach(val2 => {
                  val2.sortNum = String(val2.weight)
                  // val2.state = String(val2.isCheck) || '1'
                  val2.linkUrl = val2.referenceUrl
                })
              })
              this.$set(this.navConfig, 'menuList', list)
            }
          }
        })
        .finally(() => {
          this.navId = config.navId
          console.log('this.navConfig', this.navConfig)
          this.$store.state.dashboard.pageInfo.pageConfig.navConfig = {
            id: config.navId,
            code: config.navCode,
            config: JSON.stringify(this.navConfig)
          }
        })
    },
    addSourceChart(chart, position) {
      const _chart = JSON.parse(chart)
      const code = !chart.code ? randomString(8) : chart.code
      const config = {
        ..._chart,
        w: 12,
        h: 10,
        code,
        i: code
      }
      config.key = config.code
      const index = this.chartList.length
      this.addChatInLayout(config, index, this.chartList)
    },

    addChatInLayout(item, index, layout) {
      // 初始化元素
      const newItem = _.cloneDeep(item)
      // 确定边界
      const Ys = []
      let maxY = 0
      let edgeX = 0
      let edgeY = 0
      // eslint-disable-next-line array-callback-return
      layout.map(l => {
        Ys.push(l.y || 0 + l.h || 10)
      })
      // eslint-disable-next-line no-mixed-operators
      maxY = (Ys.length && Math.max.apply(null, Ys)) || 1
      edgeX = 24
      edgeY = maxY
      // 使用二维数组生成地图
      // const gridMap = []
      //
      // for (let x = 0; x < edgeX; x++) {
      //   gridMap[x] = []
      //   for (let y = 0; y < edgeY; y++) {
      //     gridMap[x][y] = 0
      //   }
      // }
      // 标记占位
      // eslint-disable-next-line array-callback-return
      // layout.map(l => {
      //   // 将layout中卡片所占区域标记为1
      //   for (let { x } = l; x < l.x + l.w; x++) {
      //     for (let { y } = l; y < l.y + l.h; y++) {
      //       gridMap[x][y] = 1
      //     }
      //   }
      // })
      // newItem.x = 0
      // newItem.y = edgeY++
      this.$set(layout, index, newItem)
      return layout
    }
  }
}
</script>
<style lang="scss" scoped>
.db-render-wrap {
  position: relative;
  background-size: cover;
  overflow-y: auto;
  overflow-x: hidden;
  .drag-item {
    cursor: move;
  }

  ::v-deep .vdr {
    border: none;
  }
  .gridItemBox {
    border: dashed #aaa 1px;
  }
  .h-line {
    border-bottom: 1px dashed #0089d0;
  }
  .v-line {
    border-left: 1px dashed #0089d0;
  }
  .ref-line {
    background-color: transparent;
  }
}
.design-drag-wrap {
  // box-shadow: 0 0 30px 0 rgba(0, 0, 0, 0.5);
  height: 100% !important;
}

::v-deep .vue-grid-placeholder {
  background: #c6c8ca !important;
}

::v-deep .vue-resizable-handle {
  z-index: 999;
}
.leftContainer {
  // position: static;
  // background-color: var(--bgc);
  height: calc(100vh - var(--height) - 40px);
  // width: 200px;
}
.gridContainer {
  width: var(--gridWidth);
  height: var(--gridHeight);
  overflow-y: var(--overflowY);
  overflow-x: 'hidden';
}
</style>
