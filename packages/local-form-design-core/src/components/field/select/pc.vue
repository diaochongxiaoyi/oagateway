<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 11:13:05
-->
<template>
  <el-select v-model="modelValue" v-bind="componentProps" style="width: 100%" :disabled="fieldDisabled">
    <el-option v-for="(item, index) in options" :key="index" :label="item.label" :value="item.value" />
  </el-select>
</template>

<script>
import dataSourceMixins from '../data-source-mixins'
import globalMixins from '../field-global-mixins'
import fieldRelationMixins from '../field-relation-mixins'
export default {
  name: 'pc',
  mixins: [dataSourceMixins, globalMixins, fieldRelationMixins],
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
