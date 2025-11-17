<!--
 * @Descripttion: 复选框组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 10:29:09
-->
<template>
  <el-checkbox-group v-model="modelValue" :disabled="fieldDisabled">
    <el-checkbox v-for="(item, index) in options" :key="index" :label="item.value"> {{ item.label }}</el-checkbox>
  </el-checkbox-group>
</template>

<script>
import dataSourceMixins from '../data-source-mixins'
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [dataSourceMixins, globalMixins],
  props: {
    value: {
      type: [String, Array],
      default: '',
      require: true
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value ? this.value.split(',') : []
      },
      set(val) {
        this.$emit('input', Array.from(val).join(','))
      }
    }
  }
}
</script>

<style></style>
