<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-23 14:45:15
-->
<template>
  <el-input v-model="modelValue" v-bind="componentProps" :disabled="fieldDisabled"></el-input>
</template>

<script>
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins],
  props: {
    value: {
      type: [String],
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
