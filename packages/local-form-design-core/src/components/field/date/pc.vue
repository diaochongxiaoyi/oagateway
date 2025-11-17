<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 10:43:32
-->
<template>
  <el-date-picker
    ref="el-date-picker"
    v-model="modelValue"
    v-bind="componentProps"
    :disabled="fieldDisabled"
    style="width: 100%"
  ></el-date-picker>
</template>

<script>
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins],
  props: {
    value: {
      type: [String, Number],
      default: '',
      require: true
    },
    schema: {
      type: Object,
      require: true,
      default: () => {}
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
