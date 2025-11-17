<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-16 13:16:31
-->
<template>
  <el-cascader
    v-model="modelValue"
    :options="options"
    v-bind="componentProps"
    :props="props"
    style="width: 100%"
    :disabled="fieldDisabled"
  ></el-cascader>
</template>

<script>
import globalMixins from '../field-global-mixins'
import { trRequestPost } from '@jxcc/tr-plugin-request'
import { treeMap } from '../../../../../tr-utils'
export default {
  name: 'Pc',
  mixins: [globalMixins],
  props: {
    value: {
      type: [String, Number],
      default: null,
      require: true
    }
  },
  data() {
    return {
      options: [],
      props: { label: 'label', value: 'value', children: 'children' }
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value ? this.value.split(',') : []
      },
      set(newVal) {
        this.$emit('input', Array.from(newVal).join(','))
      }
    }
  },
  mounted() {
    if (this.schema.componentProps.dataSource == 'CUSTOME') {
      // 自定义
      console.log('this.schema.componentProps.options', this.schema.componentProps.options)
      this.options = treeMap(this.schema.componentProps.options, (node, index, arr, parent) => {
        const n = { label: node.label, value: node.value }
        if (node?.children?.length) {
          n.children = node.children
        }
        return n
      })
      this.props = { label: 'label', value: 'value', children: 'children' }
    } else {
      this.props = {
        label: this.schema.componentProps.apiLabelKey,
        value: this.schema.componentProps.apiValueKey,
        children: this.schema.componentProps.apiChildrenKey
      }
      this.getInterfaceData()
    }
  },
  methods: {
    getInterfaceData() {
      const id = this.schema.componentProps.apiId
      const apiLabelKey = this.schema.componentProps.apiLabelKey
      const apiValueKey = this.schema.componentProps.apiValueKey
      if (id && apiLabelKey && apiValueKey) {
        trRequestPost('/gateway/interface/internal/post', { id, sysCode: 'workFlowSystem' }).then(res => {
          this.options = res.result?.content ?? []
        })
      }
    }
  }
}
</script>

<style></style>
