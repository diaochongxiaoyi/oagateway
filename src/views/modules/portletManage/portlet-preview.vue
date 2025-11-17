<template>
  <el-dialog
    :close-on-click-modal="false"
    :visible.sync="formVisible"
    :append-to-body="true"
    :title="config.title"
    class="db-dialog-wrap db-el-dialog"
    width="50%"
    destroy-on-close
    @close="close"
  >
    <div class="dialog-box" style="height: 500px; overflow-y: auto">
      <component
        :is="resolveComponentType(config.type)"
        v-if="formVisible"
        :id="`${config.code}${config.key}`"
        :ref="config.code"
        :key="config.key + 'dialog'"
        :config="config"
      />
    </div>
  </el-dialog>
</template>
<config>
  {
      "title": "组件预览"
  }
</config>
<script>
import basicComponents from '@/designModule/js/config/basicComponentsConfig'
import RenderCard from '@/designModule/Render/RenderCard.vue'
import pcComponent from '@/designModule/js/utils/componentImport'
import RightSetting from '@/views/modules/design-manage/net-design/module/RightSetting/index.vue'
import { transType } from './transType.js'
import { resolveComponentType } from '@/designModule/js/utils'
import CustomComponent from '@/designModule/PlotRender/index.vue'
const components = {}
for (const key in pcComponent) {
  if (Object.hasOwnProperty.call(pcComponent, key)) {
    components[key] = pcComponent[key]
  }
}
export default {
  name: 'portlet-designer',
  components: {
    ...components,
    RenderCard,
    RightSetting,
    CustomComponent
  },
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    code: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      name: '',
      id: null,
      config: {},
      formVisible: false
    }
  },
  watch: {
    showDialog: {
      handler(newVal) {
        this.formVisible = newVal
      },
      immediate: true
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      const res = await this.$commonGet('portlet', 'getInfoByCode', { code: this.code })
      // 若有config返回则读取配置，若无则进行默认配置
      if (res.result.config) {
        this.config = JSON.parse(res.result.config)
        this.id = res.result.id
        this.name = res.result.name
        this.logoUrl = res.result.logoUrl
        this.loadingLogo = false
      } else if (res.code === 200) {
        this.id = res.result.id
        basicComponents.map(item => {
          // 对组件类型做匹配拉取默认配置
          if (item.type === transType(res.result.type)) {
            this.config = item
          }
          // 基础的code等放入config
          this.config.code = this.$route.query.code
        })
      }
    },
    close() {
      this.formVisible = false
      this.$emit('closeDialog')
    },
    resolveComponentType,
    transType
  }
}
</script>
<style lang="scss" scoped>
.container {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
::v-deep .el-tabs__content {
  height: 550px;
  overflow-y: auto;
}
</style>
