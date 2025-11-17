<template>
  <div class="render-item-wrap">
    <header v-if="config.navTitle" class="top-title">
      <span>
        <i
          :class="config.titleConfig && config.titleConfig.icon"
          class="titleIcon"
          style="margin-right: 5px"
          :style="{ color: pageConfig.iconColor }"
        ></i>
        {{ (config.titleConfig && config.titleConfig.title) || title }}</span
      >
      <!-- 弹窗放大预览 -->
      <div
        v-if="config.titleConfig && config.titleConfig.showMoreLogo"
        :style="{ color: pageConfig.iconColor }"
        class="more"
        @click="showMore"
      >
        更多 >
      </div>
    </header>
    <div class="render-item-wrap-inner">
      <component :is="resolveComponentType(config.type)" :id="`${config.code}`" :ref="config.code" :key="config.key" :config="config" />
    </div>
    <el-dialog
      :visible.sync="formVisible"
      :append-to-body="true"
      :title="config.title"
      :close-on-click-modal="false"
      class="db-dialog-wrap db-el-dialog"
      width="50%"
      destroy-on-close
    >
      <div class="dialog-box" style="height: 500px">
        <component
          :is="resolveComponentType(config.type)"
          v-if="formVisible"
          :id="`${config.code}${config.key}`"
          :ref="config.code"
          :key="config.key + 'dialog'"
          :config="config"
          :is-dialog="isDialog"
        />
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { mapMutations, mapState } from 'vuex'
import { resolveComponentType } from '@/designModule/js/utils'
import pcComponent from '@/designModule/js/utils/componentImport'
import { dataInit, destroyedEvent } from '@/designModule/js/utils/eventBus'
import CustomComponent from '../PlotRender/index.vue'
import Svgs from '../Svgs/index.vue'
import RemoteComponent from '@/designModule/RemoteComponents/index.vue'
import IconSvg from '@/designModule/SvgIcon'
import Icon from '@/designModule/assets/images/pageIcon/export'
const components = {}
for (const key in pcComponent) {
  if (Object.hasOwnProperty.call(pcComponent, key)) {
    components[key] = pcComponent[key]
  }
}
export default {
  name: 'render-card',
  components: {
    IconSvg,
    ...components,
    CustomComponent,
    Svgs,
    RemoteComponent
  },
  props: {
    // 卡片的属性
    config: {
      type: Object,
      default: () => ({})
    },
    ruleKey: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      isDialog: true,
      formVisible: false,
      icons: Icon.getNameList(),
      overflowStyle: {
        'overflow-y': 'auto',
        'overflow-x': 'hidden'
      }
    }
  },
  computed: {
    title() {
      return this.config.title
    },
    ...mapState({
      pageConfig: state => state.dashboard.pageInfo.pageConfig
    })
  },
  mounted() {
    // 调用初始化方法
    dataInit(this)
  },
  beforeDestroy() {
    destroyedEvent()
  },
  methods: {
    ...mapMutations('dashboard', ['changeChartConfig']),
    showMore() {
      if (this.config.titleConfig.moreUrl) {
        // const link = document.getElementById('myLink')
        // link.href = this.config.titleConfig.moreUrl
        // link.click()
        window.open(this.config.titleConfig.moreUrl, '_self')
      }
    },
    openDialog() {
      this.formVisible = true
    },
    //转化首字母大写
    resolveComponentType
  }
}
</script>

<style lang="scss" scoped>
.db-el-dialog {
  ::v-deep .el-dialog__body {
    overflow-y: hidden !important;
  }
}
.render-item-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
  background-color: var(--db-background-1);

  .top-title {
    color: var(--db-el-title);
    padding: 8px 8px 8px 0;
    line-height: 20px;
    border-bottom: 1px solid #f5f5f5;
    font-size: 14px;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    .titleIcon {
      color: var(--db-el-color-primary);
    }
    span {
      display: inline-block;
      //border-left: 3px solid var(--db-el-color-primary);
      padding-left: 16px;
    }
  }
  .render-item-wrap-inner {
    flex: 1;
    height: calc(100% - 40px);
    position: relative;
  }
  .more {
    color: var(--db-background-header);
    cursor: pointer;
  }
  .img-btn-svg {
    &:hover {
      cursor: pointer;
    }
  }
}
</style>
