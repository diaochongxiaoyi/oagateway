<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 10:48:49
-->
<template>
  <el-radio-group v-model="modelValue" :disabled="fieldDisabled">
    <el-radio v-for="(item, index) in options" :key="index" :label="item.value">
      {{ item.label }}
    </el-radio>
  </el-radio-group>
</template>

<script>
import globalMixins from '../field-global-mixins'
import dataSourceMixins from '../data-source-mixins'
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
      set(val) {
        this.$emit('input', val)
      }
    }
  }
}
</script>

<style></style>
