<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-08-08 17:28:42
-->
<template>
  <div class="summary-component">
    <div class="summary-title" @click="getMore">{{ summary.title }}</div>
    <div class="summary-contentAbstract" style="position: relative">
      <span v-if="renderedContent != ''" class="summary-excerpt"
        >摘要: <span ref="clampedText" style="color: rgb(121 117 117)" v-html="renderedContent"></span>
        <span class="summary-more" @click="getMore">{{ getEllipsisAndMore }}</span>
      </span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'summary-component',
  props: {
    summary: {
      type: Object,
      required: true,
      default: () => ({})
    }
  },
  data() {
    return {
      isClamped: false // 初始状态设为未被截断
    }
  },
  computed: {
    renderedContent() {
      let summary = ''
      if (this.summary.contentAbstract) {
        summary += `${this.summary.contentAbstract.slice(0, 800)}`
      }

      return summary
    },
    getEllipsisAndMore() {
      // 如果内容超过一定长度，则添加省略号和详情链接
      if (this.summary.contentAbstract && this.summary.contentAbstract.length > 800) return '...详情'
      else return ''
    }
  },
  mounted() {
    // this.updateClampedState()
    // window.addEventListener('resize', this.updateClampedState)
  },
  beforeDestroy() {
    // window.removeEventListener('resize', this.updateClampedState)
  },
  methods: {
    getMore() {
      this.$emit('getMore')
    },
    updateClampedState() {
      //   this.$nextTick(() => {
      const element = this.$refs.clampedText

      // 获取原始文本高度
      const originalHeight = element.clientHeight

      // 设置最大高度
      const maxHeight = 280

      // 比较原始高度和最大高度
      console.log('this.$refs.clampedText', originalHeight)
      this.isClamped = originalHeight > maxHeight
      //   })
    }
  }
}
</script>

<style lang="scss" scoped>
.summary-component {
  width: 100%;
  height: 100%;
  padding: 20px;
}

.summary-title {
  font-weight: bold;
  position: relative;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
  line-height: 26px;
  text-align: center;
  height: 26px;
  cursor: pointer;
  font-size: 20px;
  margin-bottom: 10px;
}

::v-deep .summary-contentAbstract {
  position: relative;
  display: -webkit-box;
  -webkit-line-clamp: 7; /* 控制显示的行数 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
  line-height: 1.5;
  text-align: justify;
  height: 284px;
  //   z-index: -1;
}
.summary-contentAbstract::after {
  contentabstract: '';
  position: absolute;
  left: 0;
  top: 140px;
  right: 0;
  height: 100%;
  background-color: white; /* 或者使用透明背景色 */
  z-index: 0;
}

::v-deep .summary-excerpt {
  color: #78a2fc;
  margin-right: 5px;
  line-height: 1.5;
}

::v-deep .summary-more {
  color: blue;
  cursor: pointer;
  width: 48px;
  background: white;
  cursor: pointer;
  z-index: 2;
}
</style>
