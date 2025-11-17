<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-24 09:28:17
-->
<template>
  <div ref="splitPane" class="split-span" :class="direction" :style="cssVars">
    <div class="pane pane-one" :style="lengthType + ':' + paneLengthValue">
      <slot name="one"></slot>
    </div>
    <div v-if="triggerShow" class="pane-trigger" :style="lengthType + ':' + triggerLengthValue" @mousedown="handleMouseDown">
      <div class="split-middle"></div>
    </div>
    <div class="pane pane-two">
      <slot name="two"></slot>
    </div>
  </div>
</template>
<script>
export default {
  name: 'TestSplit',
  props: {
    triggerShow: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'palegoldenrod'
    },
    opacity: {
      type: Number,
      default: 1
    },
    direction: {
      type: String,
      default: 'row'
    },

    min: {
      type: Number,
      default: 10
    },

    max: {
      type: Number,
      default: 90
    },
    // 区域1宽度 (%)
    paneLengthPercent: {
      type: Number,
      default: 50
    },
    // 滑动器宽度 （px）
    triggerLength: {
      type: Number,
      default: 10
    }
  },
  data() {
    return {
      triggerLeftOffset: 0 // 鼠标距滑动器左(顶)侧偏移量
    }
  },
  computed: {
    lengthType() {
      return this.direction === 'row' ? 'width' : 'height'
    },
    paneLengthValue() {
      return `calc(${this.paneLengthPercent}% - ${this.triggerLength / 2 + 'px'})`
    },

    triggerLengthValue() {
      return this.triggerLength + 'px'
    },
    cssVars() {
      return {
        '--bgColor': this.color,
        '--triggerLength': this.triggerLength + 'px',
        '--direction': this.direction,
        '--midColor': this.colorReverse(this.color),
        '--opacity': this.opacity
      }
    }
  },
  mounted() {},
  methods: {
    colorReverse(oldColor) {
      oldColor = '0x' + oldColor.replace(/#/g, '')
      const str = '000000' + (0xffffff - oldColor).toString(16)
      return '#' + str.substring(str.length - 6, str.length)
    },
    handleMouseDown(e) {
      document.addEventListener('mousemove', this.handleMouseMove)
      document.addEventListener('mouseup', this.handleMouseUp)
      //计算按下鼠标时，鼠标在滑动器中的偏移
      if (this.direction === 'row') {
        this.triggerLeftOffset = e.pageX - e.srcElement.getBoundingClientRect().left
      } else {
        this.triggerLeftOffset = e.pageY - e.srcElement.getBoundingClientRect().top
      }
    },

    // 按下滑动器后移动鼠标
    handleMouseMove(e) {
      const clientRect = this.$refs.splitPane.getBoundingClientRect()
      let paneLengthPercent = 0

      if (this.direction === 'row') {
        const offset = e.pageX - clientRect.left - this.triggerLeftOffset + this.triggerLength / 2
        paneLengthPercent = (offset / clientRect.width) * 100
      } else {
        const offset = e.pageY - clientRect.top - this.triggerLeftOffset + this.triggerLength / 2
        paneLengthPercent = (offset / clientRect.height) * 100
      }
      if (paneLengthPercent < this.min) {
        paneLengthPercent = this.min
      }
      if (paneLengthPercent > this.max) {
        paneLengthPercent = this.max
      }

      //   this.paneLengthPercent = paneLengthPercent
      this.$emit('update:paneLengthPercent', paneLengthPercent)
    },

    // 松开滑动器
    handleMouseUp() {
      document.removeEventListener('mousemove', this.handleMouseMove)
    }
  }
}
</script>
<style lang="scss" scoped>
.split-span {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: var(--direction);
  &.row {
    .pane {
      height: 100%;
    }
    .pane-trigger {
      height: 100%;
      .split-middle {
      }
    }
  }
  &.column {
    .pane {
      width: 100%;
    }
    .pane-trigger {
      width: 100%;
    }
  }
  .pane-one {
    flex-shrink: 0;
  }
  .pane-trigger {
    background: var(--bgColor);
    cursor: col-resize;
    user-select: none;
    opacity: var(--opacity);
    .split-middle {
      background-color: var(--midColor);
      position: relative;
      width: var(--triggerLength);
      height: var(--triggerLength);
      min-height: 10px;
      min-width: 10px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      z-index: 2;
    }
  }
  .pane-two {
    flex: 1;
    min-width: 0;
    min-height: 0;
  }
}
</style>
