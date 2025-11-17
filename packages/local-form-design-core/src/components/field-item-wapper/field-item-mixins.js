/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-18 10:59:54
 */
import { pluginManager } from '../../utils/plugin-manager'
import { pageManager } from '../../utils/page-manager'
export default {
  inject: ['designer'],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    }
  },
  computed: {
    formData() {
      return this.designer.state?.formData ?? {}
    },
    platform() {
      return this.designer.state.platform
    },
    isDesignerMode() {
      return this.designer.state.mode == 'designer'
    },
    // 是否控制编辑/不可编辑
    isDisabledFiled() {
      if (this.designer.state.mode == 'builder') {
        // 内部为第一优先级
        if (this.designer.state.internalFieldDisabledIds.includes(this.schema.id)) {
          return true
        }
        if (this.designer.state.internalFieldUnDisabledIds.includes(this.schema.id)) {
          return false
        }
        // 外部为第二优先级
        if (this.designer.state.externalFieldDisabledIds.includes(this.schema.id)) {
          return true
        }
        if (!this.designer.state.ignoreFieldDefault) {
          // 检查是否有默认配置
          if (Object.hasOwnProperty.call(this.schema.componentProps, 'readonly')) {
            return this.schema.componentProps.readonly
          }
        }
        return false
      } else {
        return false
      }
    },
    // 是否控制隐藏
    isHideField() {
      if (this.designer.state.mode == 'builder') {
        // 内部为第一优先级
        if (this.designer.state.internalFieldHideIds.includes(this.schema.id)) {
          return true
        }
        // 外部为第二优先级
        if (this.designer.state.externalFieldHideIds.includes(this.schema.id)) {
          return true
        }
        return false
      } else {
        return false
      }
    },
    //兼容必填规则设置
    compatFieldRules() {
      if (this.designer.state.mode == 'builder') {
        // 表单内部字段联动第一优先级
        if (this.designer.state.internalFieldRequireIds.includes(this.schema.id)) {
          return [
            {
              required: true,
              message: '必填项',
              trigger: ['change']
            }
          ]
        }
        // 外部设置为第二优先级
        if (
          this.designer.state.externalFieldRequireIds.includes(this.schema.id) ||
          this.designer.state.externalFieldRequireIds.includes(this.schema.fieldCode)
        ) {
          return [
            {
              required: true,
              message: '必填项',
              trigger: ['change']
            }
          ]
        }
        // 表单默认设置为第二优先级
        if (!this.designer.state.ignoreFieldDefault) {
          if (Object.hasOwnProperty.call(this.schema.componentProps, 'required') && this.schema.componentProps.required) {
            return this.schema.rules
          }
        }

        // 默认没有
        return null
      } else {
        return this.schema?.rules ?? null
      }
    }
  },
  methods: {
    _isLayout({ type }) {
      return type.includes('layout')
    },
    // 根据类型
    _findComponent({ type }, platform) {
      return pluginManager.getComponent(type, platform)
    },
    // 保存组件实例对象
    _handleAddComponentInstance() {
      // 渲染状态 收集组件实例
      if (this.designer.state.mode == 'builder') {
        const instance = this.$refs['componentInstance']
        // TODO 使用this.schema.id 收集组件实例在有数据源的情况下会有问题
        pageManager.addComponentInstance(this.schema.fieldCode, instance)
      }
    }
  }
}
