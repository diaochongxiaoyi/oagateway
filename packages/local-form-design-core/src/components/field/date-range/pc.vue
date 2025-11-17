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
    :start-placeholder="placeholder"
    :end-placeholder="placeholder"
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
      type: [String],
      default: '',
      require: true
    }
  },
  computed: {
    placeholder() {
      return this.schema.componentProps.placeholder
    },
    modelValue: {
      get() {
        return this.value ? this.value.split(',').map(it => new Date(Number(it))) : []
      },
      set(val) {
        const value = Array.from(val)
          .map(it => it.getTime())
          .join(',')
        this.$emit('input', value)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.tbd-date-range {
  display: flex;
  &__diff-day {
    padding-left: 10px;
    padding-right: 10px;
  }
}
</style>
