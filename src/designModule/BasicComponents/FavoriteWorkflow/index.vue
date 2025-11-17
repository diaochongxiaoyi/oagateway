<!--
 * @description: 跳转
 * @Date: 2022-09-02 09:32:00
 * @Author: xingheng
-->

<template>
  <div class="design-wrap">
    <div class="icons-box-wrap" :class="[{ singleShow: config.customize.showModel === 'single' }]" :style="gapCss">
      <div
        v-for="(link, index) in content"
        :key="index"
        class="link-chart-item"
        :class="{ 'card-bottom-line': config.customize.ifBottomLine }"
        @click="handleProcessClick(link)"
      >
        <div v-show="config.customize.ifCircle" class="circle" />
        <el-tooltip placement="bottom" style="margin-left: 10px">
          <div slot="content">{{ link.processName }}</div>
          <div class="link-name">
            {{ link.processName }}
          </div>
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script>
import IconSvg from '@/designModule/SvgIcon'
export default {
  // eslint-disable-next-line vue/multi-word-component-names
  name: 'link',
  components: { IconSvg },
  props: {
    config: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      content: []
    }
  },
  computed: {
    pageInfo() {
      return this.$store.state.page.pageInfo
    },
    gapCss() {
      return {
        '--column-gap': this.config.customize.columnGap ? this.config.customize.columnGap + 'px' : '20px',
        '--row-gap': this.config.customize.rowGap ? this.config.customize.rowGap + 'px' : '20px',
        '--font-size': this.config.customize.fontSize ? this.config.customize.fontSize + 'px' : '14px',
        '--circle-size': this.config.customize.circleSize ? this.config.customize.circleSize + 'px' : '12px',
        '--font-color': this.config.customize.fontColor ? this.config.customize.fontColor : '#999898',
        '--circle-color': this.config.customize.circleColor ? this.config.customize.circleColor : '#808080'
      }
    }
  },
  watch: {},
  mounted() {
    this.fetchAllProcess()
  },
  methods: {
    // 获取常用流程
    getFavoriteWorkflow() {
      this.$commonGet('workflow', 'flowProcessRecord', { processName: '' }).then(res => {
        if (res.code === 200 && res.result) {
          const linkList = []
          this.linkList = res.result[0].categoryList.map(cata => {
            cata.processList.map(item => {
              linkList.push(item)
            })
          })
          this.content = linkList
        }
      })
    },
    async fetchAllProcess() {
      const resp = await this.$commonGet('workflow-instance', 'getFavorites', { processName: this.processName }).catch(console.log)
      if (resp && resp.result) {
        const treeData = resp.result || []
        const OA = treeData.find(i => i.sysCode === 'oaGateway')
        if (!OA) {
          this.treeData.forEach(i => {
            i.children = []
          })
          return
        }
        const oaTreeData = OA.categoryList
        oaTreeData.children = OA.categoryList || []
        // 记录收藏的流程
        const favoriteData = []
        oaTreeData.children.forEach(tc => {
          tc.level = 0
          tc.children = tc.processList || []
          tc.label = tc.value

          tc.processList.forEach(h => {
            h.label = h.processName
            h.level = 1
            if (h.isStar) {
              favoriteData.push(h)
            }
          })
        })
        oaTreeData.forEach(i => (i.extended = true))
        oaTreeData.forEach(i => {
          if (i.children && i.children.length > 15) {
            i.showMore = true
          } else {
            i.showMore = false
          }
        })
        this.content = favoriteData
      }
    },
    // 由于静态组件没有混入公共函数，所以需要定义一个changeStyle方法，以免报错
    changeStyle() {},
    handleProcessClick(item) {
      const curData = item
      const id = curData.id
      if (id) {
        const path = `/collaborative-approval/start-workflow?id=${id}`
        this.$router.push({ path })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.design-wrap {
  background: #fff;
  width: 100%;
  height: 100%;
  padding: 10px 0;

  .title {
    font-size: 14px;
    color: #333;
    font-weight: bold;
    border-left: 3px solid #007aff;
    padding-left: 10px;
    &:hover {
      cursor: move;
    }
  }
  .singleShow {
    grid-template-columns: none !important;
  }
  .card-bottom-line {
    border-bottom: 1px dashed #999898;
  }
  .icons-box-wrap {
    overflow-y: auto;
    height: calc(100% - 20px);
    padding: 16px 16px 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    align-items: center;
    justify-items: stretch;
    // grid-gap: 20px;
    grid-column-gap: var(--column-gap);
    grid-row-gap: var(--row-gap);

    .link-chart-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;

      .link-name {
        display: inline-block;
        padding: 10px 0;
        font-size: var(--font-size);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
        color: var(--font-color);
      }
      .circle {
        min-width: var(--circle-size);
        height: var(--circle-size);
        border-radius: 50%;
        background-color: var(--circle-color);
      }
    }
  }
}
</style>
