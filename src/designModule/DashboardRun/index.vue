<template>
  <div v-if="hasPermission">
    <div v-loading="pageLoading" class="db-preview-wrap" :style="previewWrapStyle">
      <div class="db-render-wrap render-theme-wrap db-scrollbar" :style="renderStyle">
        <div v-if="navId !== null">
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
          ></navigation-base>
        </div>
        <el-container>
          <left-menu
            v-if="navId !== null && navConfig.type === 3"
            :style="{
              position: 'static',
              backgroundColor: navConfig.config.customize.menuColor,
              height: 'calc(100vh - 100px)',
              width: '200px'
            }"
            :is-collapse="!navConfig.config.customize.showAside"
            :menu-list="navConfig.menuList"
            :background-color="navConfig.config.customize.menuColor"
            :text-color="navConfig.config.customize.textColor"
            :active-text-color="navConfig.config.customize.activeTextColor"
          />
          <div
            :style="{
              width: navConfig.type === 3 ? 'calc(100% - 200px)' : '100%',
              height: navConfig.type === 3 ? 'calc(100vh - 110px)' : '100%',
              overflowY: navConfig.type === 3 ? 'auto' : 'no',
              overflowX: 'hidden'
            }"
          >
            <grid-layout
              ref="gridlayout"
              :layout.sync="chartList"
              :col-num="24"
              :row-height="10"
              :responsive="true"
              :is-resizable="false"
              :vertical-compact="true"
              :use-css-transforms="true"
              :is-draggable="false"
              :margin="[10, 10]"
              :cols="{ lg: 24, md: 24, sm: 24, xs: 12, xxs: 12 }"
            >
              <grid-item
                v-for="card in chartList"
                :id="`${card.code}`"
                :ref="`layoutItem_${card.code}`"
                :key="card.code"
                :style="{
                  marginTop: card.type === 'baseMenu' ? '-11.5px' : '0px'
                }"
                class="grid-item-box"
                :min-w="1"
                :min-h="2"
                :x="card.x"
                :y="card.y"
                :w="card.w"
                :h="card.h"
                :i="card.i"
              >
                <render-card :ref="'RenderCard' + card.code" :config="card" />
              </grid-item>
            </grid-layout>
          </div>
        </el-container>
      </div>
    </div>
  </div>
  <not-permission v-else />
</template>
<script>
// import { get } from '@/designModule/js/utils/http'
import NavigationBase from '@/views/modules/navigationManage/modules/navigation-base'
import leftMenu from '@/views/modules/navigationManage/modules/leftMenu'
import RenderCard from '@/designModule/Render/RenderCard.vue'
import { mapActions, mapMutations, mapState } from 'vuex'
// import { getThemeConfig } from '@/designModule'
import { compile } from 'tiny-sass-compiler/dist/tiny-sass-compiler.esm-browser.prod.js'
import { G2 } from '@antv/g2plot'
import VueGridLayout from 'vue-grid-layout'
import NotPermission from '@/designModule/NotPermission'
export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'dashboard-run',
  components: {
    RenderCard,
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    NavigationBase,
    leftMenu,
    NotPermission
  },
  beforeRouteLeave(to, from, next) {
    // 离开的时候 重置仪表盘的vuex store
    this.$store.commit('dashboard/resetStoreData')
    next()
  },
  props: {
    config: {
      type: Object,
      default: () => ({
        code: '',
        fitSelector: '.inner-preview-wrap',
        fitMode: 'auto'
      })
    }
  },
  data() {
    return {
      innerHeight: window.innerHeight,
      innerWidth: window.innerWidth,
      // 定时器
      timer: null,
      hasPermission: true,
      navId: null,
      navConfig: {}
    }
  },
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo,
      pageConfig: state => state.dashboard.pageInfo.pageConfig,
      stateFitMode: state => state.dashboard.pageInfo.pageConfig.fitMode,
      isInit: state => !state.dashboard.pageLoading
    }),
    chartList: {
      get() {
        return this.pageInfo.chartList
      },
      set() {}
    },
    pageCode() {
      // 内部系统取到外部iframe上src链接的code参数
      const iframeCode = this.getIframeCode()
      // 兼容外部网页上的code,iframe上的code以及传入的code
      return this.$route.query.code || iframeCode || this.config.code
    },
    fitMode() {
      return this.config.fitMode || this.stateFitMode
    },
    fitSelector() {
      return this.config.fitSelector
    },
    pageLoading() {
      return this.$store.state.dashboard.pageLoading
    },
    fitPageConfig() {
      return this.resolvePageConfig(this.pageConfig)
    },
    previewWrapStyle() {
      const bg =
        this.fitMode !== 'none'
          ? {
              backgroundColor: this.fitPageConfig.bgColor,
              backgroundImage: `url(${this.fitPageConfig.bg})`,
              backgroundSize: 'cover'
            }
          : {}

      return {
        overflowX: `${this.fitPageConfig.overflowX}`,
        overflowY: `${this.fitPageConfig.overflowY}`,
        ...bg
      }
    },

    renderStyle() {
      const style = {
        width: this.pageInfo.resolutionRatioType === 1 ? this.pageInfo.resolutionRatioValue + 'px' : '100%',
        height: '100%'
      }

      const bg =
        this.fitMode === 'none'
          ? {
              backgroundColor: this.fitPageConfig.bgColor,
              backgroundImage: `url(${this.fitPageConfig.bg})`,
              backgroundSize: 'cover'
            }
          : {}

      return {
        ...style,
        ...bg
      }
    }
  },
  watch: {
    pageCode(val) {
      if (val) {
        this.init()
      }
    }
  },
  created() {
    this.permission()
    this.getParentWH()
    this.windowSize()
  },
  mounted() {
    this.$nextTick(() => {
      this.startTimer()
    })
  },
  beforeDestroy() {
    this.clearTimer()
  },
  methods: {
    ...mapActions('dashboard', [
      'initLayout' // -> this.initLayout()
    ]),
    ...mapMutations('dashboard', ['changeLayout', 'changePageLoading', 'changePageConfig']),
    permission() {
      this.init()
    },
    async init() {
      this.changePageLoading(true)
      this.changePageLoading(false)

      let param = {}
      if (this.$route.query.code) {
        param = {
          code: this.$route.query.code
        }
      }

      if (this.$route.query.id) {
        param = {
          id: this.$route.query.id
        }
      }

      this.initLayout(param).then(async () => {
        const themeName = this.pageConfig.customTheme
        this.getParentWH()
        console.log('preview')

        if (this.pageConfig.navConfig) {
          if (this.pageConfig.navConfig.config) {
            this.navConfig = JSON.parse(this.pageConfig.navConfig.config)
            this.navId = JSON.parse(this.pageConfig.navConfig.config).id
          } else if (this.pageConfig.navConfig.id) {
            const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
            this.$commonGet('navigation', 'getInfoById', { id: this.pageConfig.navConfig.id, orgParentIds: orgParentIds }).then(res => {
              this.navConfig.menuList = []
              this.navConfig.type = res.result.type
              this.navConfig.config = JSON.parse(res.result.config)
              this.navId = this.pageConfig.navConfig.id
              this.$commonGet('navigation', 'navDrapList', { navId: this.pageConfig.navConfig.id }).then(res => {
                if (res.code === 200 && res.result) {
                  let list = []
                  res.result.forEach(val => {
                    list = [...list, ...val.list]
                  })
                  list.forEach((val, index) => {
                    val.sortNum = String(index)
                    val.children.forEach(val2 => {
                      val2.sortNum = String(val2.weight)
                      val2.linkUrl = val2.referenceUrl
                    })
                  })
                  this.navConfig.menuList = list
                  this.$forceUpdate()
                }
              })
            })
          }
          if (!window.localStorage.getItem('systemInfo') || window.localStorage.getItem('systemInfo') === '[]') {
            await this.getSystemByUserName()
            window.localStorage.setItem('systemInfo', JSON.stringify(this.systemInfo))
          }

          if (!window.localStorage.getItem('selectablePortalList') || window.localStorage.getItem('selectablePortalList') === '[]') {
            await this.selectablePortal()
            window.localStorage.setItem('selectablePortalList', JSON.stringify(this.selectablePortalList))
          }

          if (!window.localStorage.getItem('allMenu') || window.localStorage.getItem('allMenu') === '[]') {
            await this.queryUserAllMenu()
            window.localStorage.setItem('allMenu', JSON.stringify(this.allMenu))
          }
          const systemCodes = (JSON.parse(window.localStorage.getItem('systemInfo')) || []).map(item => String(item.id))
          const portalCodes = (JSON.parse(window.localStorage.getItem('selectablePortalList')) || []).map(item => String(item.code))
          const allMenuCodes = (JSON.parse(window.localStorage.getItem('allMenu')) || []).map(item => String(item))

          console.log('🔎 systemCodes:', systemCodes)
          console.log('🔎 portalCodes:', portalCodes)
          console.log('🔎 allMenuCodes:', allMenuCodes)
          console.log('🔎 menuList:', this.navConfig.menuList)
          console.log(
            '🔎 menuList referenceBiz:',
            (this.navConfig.menuList || []).map(m => m.referenceBiz)
          )
          console.log('🔎', this.$store.state.user, this.$store.state.user.sysuser.deptId, this.$store.state.user.sysuser.id)
          // 递归过滤函数

          this.navConfig.menuList = (function deepFilter(list, userId, deptPath) {
            const uid = String(userId)
            // 部门路径："1_1_4640_4645" → ["1","1","4640","4645"]
            const deptIds = typeof deptPath === 'string' ? deptPath.split('_').filter(Boolean) : []

            return (list || [])
              .map(menu => {
                const children = menu.children ? deepFilter(menu.children, userId, deptPath) : []
                const ref = menu.referenceBiz ? String(menu.referenceBiz) : null
                const selfMatch = ref && (systemCodes.includes(ref) || portalCodes.includes(ref) || allMenuCodes.includes(ref))

                let keep = false

                if (menu.moduleType === 2) {
                  // 只校验用户 / 部门

                  const refUsers = menu.referenceUserIds
                    ? Array.isArray(menu.referenceUserIds)
                      ? menu.referenceUserIds
                      : String(menu.referenceUserIds).split(',').filter(Boolean)
                    : []
                  const refOrgs = menu.referenceOrgIds
                    ? Array.isArray(menu.referenceOrgIds)
                      ? menu.referenceOrgIds
                      : String(menu.referenceOrgIds).split(',').filter(Boolean)
                    : []

                  console.log('🔎', '第三方用户', refUsers)
                  console.log('🔎', '第三方组织', refOrgs)
                  console.log('🔎', '我的组织', deptIds)
                  // 如果两个都为空，直接放行
                  if (refUsers.length === 0 && refOrgs.length === 0) {
                    keep = true
                  } else {
                    const userMatch = refUsers.includes(uid)
                    // 部门匹配：如果 deptIds 中任何一个在 refOrgs 里，就算匹配
                    const orgMatch = deptIds.some(id => refOrgs.includes(id))

                    keep = userMatch || orgMatch
                  }
                } else {
                  // 按旧逻辑
                  keep = selfMatch || children.length > 0
                }

                if (keep) {
                  console.log('✅ 保留:', ref, menu.name || menu.title)
                  return { ...menu, children }
                } else {
                  console.log('❌ 过滤:', ref, menu.name || menu.title)
                }
                return null
              })
              .filter(Boolean)
          })(this.navConfig.menuList, this.$store.state.user.sysuser.id, this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds)
          // 更新缓存
          localStorage.setItem('navConfig', JSON.stringify(this.navConfig))
          console.log('🎯 过滤后的 menuList:', this.navConfig, this.navConfig.menuList)
        }
      })

      // 加载导航
    },
    async queryUserAllMenu() {
      const res = await this.$commonGet('designManage', 'queryUserAllMenu', { groupTypes: 'oaMenu' })
      if (res.code === 200) {
        console.log(res.result, 1911)
        this.allMenu = res.result
      }
    },
    async getSystemByUserName() {
      const res = await this.$commonGet('designManage', 'getSystemByUserName', { username: this.username })
      if (res.code === 200) {
        console.log(res.result, 1933)
        this.systemInfo = res.result
      }
    },
    // 设置定时器
    startTimer() {
      let time = 1
      const that = this
      // 使用setTimeout代替setInterval，并在每次循环结束后重新设置定时器。这样可以避免定时器的堆积和性能问题
      // 同时，为了方便清除定时器，可以将定时器的引用保存在变量中，以便后续清除
      this.timer = setTimeout(function refresh() {
        that.pageInfo.pageConfig.refreshConfig.forEach(item => {
          if (item.code) {
            if (time === 1) {
              item.originTime = item.time
            }
            that.chartList.forEach((chart, index) => {
              if (item.code === chart.code && item.time === time) {
                item.time = item.time + item.originTime
                that.$refs['RenderCard' + chart.code][0].$refs[chart.code].changeData(chart)
              }
            })
          }
        })
        time += 1
        that.timer = setTimeout(refresh, 1000)
      }, 1000)
    },
    // 清除定时器
    clearTimer() {
      clearTimeout(this.timer)
    },
    getIframeCode() {
      // 获取当前页面的URL
      const url = window.location.href

      // 解析URL的参数
      let code = null
      // 检查URL中是否包含哈希值
      if (url.indexOf('#') !== -1) {
        // 获取哈希部分的URL
        const hashUrl = url.split('#')[1]
        // 解析哈希部分URL的参数
        const hashParams = new URLSearchParams(hashUrl)
        code = hashParams.get('code')
      } else {
        // 获取URL的查询字符串部分
        const searchParams = new URLSearchParams(url.split('?')[1])
        code = searchParams.get('code')
      }
      return code
    },
    windowSize() {
      window.onresize = () => {
        this.getParentWH()
      }
    },
    getParentWH() {
      this.$nextTick(() => {
        const parent = document.querySelector(this.fitSelector)
        // 如果设置了自适应的选择器
        if (parent) {
          this.innerHeight = parent.offsetHeight
          this.innerWidth = parent.offsetWidth
        } else {
          this.innerHeight = window.innerHeight
          this.innerWidth = window.innerWidth
        }
        // 设置db-preview-wrap的高度为父元素的高度
        if (this.pageInfo.resolutionRatioType === 0) {
          const previewWrap = document.querySelector('.db-preview-wrap')
          if (previewWrap) {
            previewWrap.style.height = this.innerHeight + 'px'
            previewWrap.style.width = this.innerWidth + 'px'
          }
        }
      })
    },
    // 获取到后端传来的主题样式并进行修改
    styleSet() {
      const style = document.createElement('style')
      if (this.pageConfig.themeJson && this.pageConfig.themeJson.themeCss) {
        const styleStr = this.pageConfig.themeJson.themeCss
        const themeCss = compile(styleStr).code
        style.type = 'text/css'
        style.innerText = themeCss
        document.getElementsByTagName('head')[0].appendChild(style)
      } else {
        style.remove()
      }
    },
    // 处理自适应下的页面配置
    resolvePageConfig(pageConfig) {
      const { w, h } = pageConfig
      let scaleX = 1
      let scaleY = 1
      let translate = '0px, 0px'
      let overflowX = 'auto'
      let overflowY = 'auto'
      // 自适应模式, 画布等比例自适应后保持一屏展示，会存在某一个方向两边留白，留白部分颜色背景和画布中的背景色一致
      if (this.fitMode === 'auto') {
        const scaleW = this.innerWidth / w
        const scaleH = this.innerHeight / h
        scaleX = Math.min(scaleW, scaleH)
        scaleY = Math.min(scaleW, scaleH)
        translate = `${(this.innerWidth - w) / 2 / scaleX}px, ${(this.innerHeight - h) / 2 / scaleY}px`
        overflowX = 'hidden'
        overflowY = 'hidden'
      }

      // 宽度铺满 预览时画布横向铺满，纵向超出时出现滚动条
      if (this.fitMode === 'fitWidth') {
        scaleX = this.innerWidth / w
        // 如果实际高度小于屏幕，纵向居中
        if (this.innerHeight > h) {
          translate = `${(this.innerWidth - w) / 2 / scaleX}px, ${(this.innerHeight - h) / 2 / scaleY}px`
        } else {
          translate = `${(this.innerWidth - w) / 2 / scaleX}px, 0px`
        }
        overflowX = 'hidden'
      }

      // 高度铺满 预览时画布纵向铺满，横向超出时出现滚动条
      if (this.fitMode === 'fitHeight') {
        scaleY = this.innerHeight / h
        // 如果实际宽度小于屏幕，横向居中
        if (this.innerWidth > w) {
          translate = `${(this.innerWidth - w) / 2 / scaleX}px, ${(this.innerHeight - h) / 2 / scaleY}px`
        } else {
          translate = `0px, ${(this.innerHeight - h) / 2 / scaleY}px`
        }
        overflowY = 'hidden'
      }

      // 双向铺满 预览时画布横向纵向铺满，无滚动条，但是元素可能会出现拉伸情况
      if (this.fitMode === 'cover') {
        scaleX = this.innerWidth / w
        scaleY = this.innerHeight / h
        translate = `${(this.innerWidth - w) / 2 / scaleX}px, ${(this.innerHeight - h) / 2 / scaleY}px`
        overflowX = 'hidden'
        overflowY = 'hidden'
      }
      // 无
      const newPageConfig = {
        ...pageConfig,
        w: w + 'px',
        h: h + 'px',
        scaleX,
        scaleY,
        translate,
        overflowX,
        overflowY
      }
      return newPageConfig
    }
  }
}
</script>

<style lang="scss" scoped>
.db-preview-wrap {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: auto;
  margin: 0 auto;

  .db-render-wrap {
    position: relative;
    background-size: cover;
    overflow: auto;
  }
  .grid-item-box {
    border: 1px solid #e8e8e8;
  }
}
::v-deep .vue-grid-placeholder {
  background: #c6c8ca !important;
}
@media screen and (max-width: 400px) {
  .grid-item-box {
    width: calc(100% - 44px) !important;
  }
}
</style>
