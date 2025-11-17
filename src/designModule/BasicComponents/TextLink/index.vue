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
        @click="goToLink(link)"
      >
        <div v-show="config.customize.ifCircle" class="circle" />
        <el-tooltip placement="bottom" style="margin-left: 10px">
          <div slot="content">{{ link.name }}</div>
          <div class="link-name">
            {{ link.name }}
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
  watch: {
    'config.customize.linkList': {
      handler(newVal) {
        this.content = newVal
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    // 由于静态组件没有混入公共函数，所以需要定义一个changeStyle方法，以免报错
    changeStyle() {},
    goToLink(link) {
      if (link.url.indexOf('http://') > -1 || link.url.indexOf('https://') > -1) {
        window.open(link.url, link.target)
      } else {
        const { href } = this.$router.resolve({ path: link.url })
        window.open(href, link.target)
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
    height: calc(100% - 20px);
    padding: 16px 16px 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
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
