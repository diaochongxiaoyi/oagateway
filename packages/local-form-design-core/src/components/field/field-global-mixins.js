/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-08 11:52:33
 */
export default {
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    },
    disabled: {
      type: Boolean,
      default: null
    },
    // 兼容流程传入的规则配置
    compatFieldRules: {
      type: Array,
      default: () => []
    }
  },
  inject: ['designer', 'pageSchema'],
  data() {
    return {
      // 默认取 表单配置中的只读配置
      fieldDisabled: false
    }
  },
  watch: {
    // 兼容组件插入子表的
    disabled: {
      handler(nVal, oVal) {
        if (nVal != null) {
          this.fieldDisabled = nVal
        }
      },
      immediate: true
    }
  },
  computed: {
    componentProps() {
      return { ...this.schema.componentProps, readonly: false }
    },
    builderMode() {
      return this.designer.state?.builderMode ?? null
    },
    // add:新建 edit:编辑 view:查看
    isBuilderAdd() {
      if (this.designer.state?.builderMode == 'add') {
        return true
      } else {
        return false
      }
    },
    isBuilderEdit() {
      if (this.designer.state?.builderMode == 'edit') {
        return true
      } else {
        return false
      }
    },
    isBuilderView() {
      if (this.designer.state?.builderMode == 'view') {
        return true
      } else {
        return false
      }
    }
  },
  methods: {
    // 强制禁用/启用 忽略其他逻辑配置 启用/禁用 disabled属性控制 true/false
    setDisabled() {
      this.fieldDisabled = true
    },
    setEnabled() {
      this.fieldDisabled = false
    },
    // 兼容禁用/启用 外部和内部 禁用设置优先级控制
    setCompatDisabled() {
      this.fieldDisabled = true
    },
    setCompatEnabled() {
      this.fieldDisabled = false
    }
  }
}
