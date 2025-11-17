<!--
 * @Descripttion: PC 对应的多行文本输入组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 09:48:32
-->
<template>
  <el-input v-model="modelValue" type="textarea" v-bind="componentProps" :disabled="fieldDisabled"></el-input>
</template>

<script>
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins],
  props: {
    value: {
      type: [String, Array, Number, Object, Boolean],
      default: '',
      require: true
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(newVal) {
        this.$emit('input', newVal)
      }
    }
  }
}
</script>

<style></style>
