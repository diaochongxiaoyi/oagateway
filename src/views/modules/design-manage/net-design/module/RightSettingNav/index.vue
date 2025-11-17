<template>
  <div class="db-setting-wrap db-scrollbar" @click.stop>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane v-if="navConfig.config.customize" label="内容" name="data">
        <data-setting ref="dataSetting" :key="navConfig.config.code">
          <template #dataSetSelect="{ value }">
            <slot name="dataSetSelect" :value="value" />
          </template>
        </data-setting>
      </el-tab-pane>
      <el-tab-pane label="样式" name="second">
        <style-setting></style-setting>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import DataSetting from './DataSetting.vue'
import StyleSetting from './StyleSetting.vue'
import { resolveComponentType } from '@/designModule/js/utils'
import rightSetting from '@/designModule/js/utils/rightSettingImport'
import Svgs from '@/designModule/Svgs/setting.vue'
import { mapState, mapMutations } from 'vuex'
import _ from 'lodash'
// 整体动态导入右侧设置组件，不用手动注册
const components = {}
for (const key in rightSetting) {
  if (Object.hasOwnProperty.call(rightSetting, key)) {
    const component = rightSetting[key]
    components[key] = component
  }
}
export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'right-setting-nav',
  components: {
    ...components,
    DataSetting,
    StyleSetting,
    Svgs
  },
  props: {
    isPortolDesign: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      activeName: 'second',
      timeout: null
    }
  },
  computed: {
    ...mapState({
      activeCode: state => state.dashboard.activeCode,
      hoverCode: state => state.dashboard.hoverCode,
      navConfig: state => state.dashboard.activeItemConfig
    }),
    pageCode() {
      return this.$route.query.code
    }
  },
  watch: {
    // 只更新样式部分，不调用接口
    configStyle: {
      handler(val, oldValue) {
        this.handleConfigChange(val, oldValue, 'configStyle')
      },
      deep: true
    },
    // 更新数据源部分，需要调用接口
    configDataSource: {
      handler(val, oldValue) {
        this.handleConfigChange(val, oldValue, 'configDataSource')
      },
      deep: true
    }
  },
  methods: {
    ...mapMutations('dashboard', ['saveTimeLine']),
    debounce(delay, obj) {
      if (this.timeout) {
        clearTimeout(this.timeout)
      }
      this.timeout = setTimeout(() => {
        this.$emit('updateSetting', { ...obj })
      }, delay)
    },
    handleConfigChange(val, oldValue, type) {
      if (!_.isEqual(val, oldValue)) {
        if (type === 'configStyle') {
          // if (this.config.type === 'iframeChart') {
          //   this.debounce(500, { ...val, type: this.config.type, code: this.config.code })
          // } else {
          this.$emit('updateSetting', { ...val, type: this.config.type, code: this.config.code })
          // }
        } else {
          this.$emit('updateDataSetting', this.config)
        }
        this.saveTimeLine(`更新${val?.title ?? this.config.title}组件属性`)
      }
    },
    close() {
      this.$emit('closeRightPanel')
    },
    handleClick(val) {
      this.$set(this, 'activeName', val.name)
    },
    resolveComponentType,
    // 多个表单校验
    getFormPromise(form) {
      return new Promise(resolve => {
        form.validate(res => {
          resolve(res)
        })
      })
    },
    // 更新
    update() {
      // 有数据配置也有自定义配置的组件
      if (this.config.option.displayOption.dataAllocation.enable) {
        // 获取子组件的表单元素
        const commonForm = this.$refs.dataSetting.$refs.form
        const customForm = this.$refs.customSetting.$refs.form
        Promise.all([commonForm, customForm].map(this.getFormPromise)).then(async res => {
          const vaildateResult = res.every(item => !!item)
          if (vaildateResult) {
            if (this.$refs.dataSetting.params) {
              const params = this.$refs.dataSetting.params
              const paramsMap = params.reduce((obj, param) => {
                obj[param.name] = param.value
                return obj
              }, {})
              this.config.dataSource.params = paramsMap
            }
            this.$emit('updateDataSetting', this.config)
          } else {
            this.$message.warning('请完成数据配置')
            return false
          }
        })
      } else {
        // 只有自定义配置的组件
        if (this.$refs.customSetting?.$refs?.form?.validate) {
          this.$refs.customSetting.$refs.form.validate(valid => {
            if (valid) {
              this.$emit('updateSetting', this.config)
              this.$message.success('更新成功')
            } else {
              this.$message.warning('请完成配置')
              return false
            }
          })
        } else {
          // 边框装饰组件的右侧配置
          this.$refs.customSetting.$refs.form.$refs.form.validate(valid => {
            if (valid) {
              this.$emit('updateSetting', this.config)
              this.$message.success('更新成功')
            } else {
              this.$message.warning('请完成配置')
              return false
            }
          })
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../../../../../designModule/assets/style/settingWrap.scss';
@import '../../../../../../designModule/assets/style/bsTheme.scss';
.add-filter-box {
  position: relative;
  .add-filter {
    margin-left: 100px;
  }
  .add-filter-btn {
    position: absolute;
    top: 0;
  }
}
.contentTip {
  color: #36474f;
  padding: 10px 0px 10px 12px;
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
</style>
