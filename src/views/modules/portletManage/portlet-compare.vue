<template>
  <el-dialog
    :visible.sync="formVisible"
    :append-to-body="true"
    :title="config.title"
    width="50%"
    destroy-on-close
    :close-on-click-modal="false"
    @close="close"
  >
    <div class="dialog-box" style="height: 500px">
      <setting-title>当前使用版本</setting-title>
      <component
        :is="resolveComponentType(config.type)"
        v-if="formVisible"
        :id="`${config.id}${config.key}`"
        :ref="config.id"
        :key="config.key + 'dialog'"
        :config="config"
      />
    </div>
    <br />
    <br />
    <br />
    <div class="dialog-box" style="height: 500px">
      <setting-title>历史版本</setting-title>
      <component
        :is="resolveComponentType(historyConfig.type)"
        v-if="formVisible"
        :id="`${historyConfig.id}${historyConfig.key}`"
        :ref="historyConfig.id"
        :key="historyConfig.key + 'dialog'"
        :config="historyConfig"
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
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import basicComponents from '@/designModule/js/config/basicComponentsConfig'
import RenderCard from '@/designModule/Render/RenderCard.vue'
import pcComponent from '@/designModule/js/utils/componentImport'
import RightSetting from '@/views/modules/design-manage/net-design/module/RightSetting/index.vue'
import CustomComponent from '@/designModule/PlotRender/index.vue'
import { transType } from './transType.js'
import { resolveComponentType } from '@/designModule/js/utils'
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
    SettingTitle,
    CustomComponent
  },
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    id: {
      type: Number,
      default: null
    },
    historyId: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      name: '',
      config: {},
      formVisible: false,
      historyConfig: {}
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
      this.$commonGet('portlet', 'getInfoById', { id: this.id }).then(res => {
        // 若有config返回则读取配置，若无则进行默认配置
        if (res.result.config) {
          this.config = JSON.parse(res.result.config)
        } else if (res.code === 200) {
          this.id = res.result.id
          basicComponents.map(item => {
            // 对组件类型做匹配拉取默认配置
            if (item.type === transType(res.result.type)) {
              this.config = item
            }
          })
        }
      })
      this.$commonGet('portlet', 'getInfoById', { id: this.historyId }).then(res => {
        // 若有config返回则读取配置，若无则进行默认配置
        if (res.result.config) {
          this.historyConfig = JSON.parse(res.result.config)
        } else if (res.code === 200) {
          this.id = res.result.id
          basicComponents.map(item => {
            // 对组件类型做匹配拉取默认配置
            if (item.type === transType(res.result.type)) {
              this.historyConfig = item
            }
          })
        }
      })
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
::v-deep .el-dialog__body {
  padding: 5px 20px;
  padding-bottom: 60px;
}
</style>
