<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-23 14:24:52
-->
<template>
  <div :class="['el-input', 'el-input--mini', fieldDisabled ? 'is-disabled' : '']">
    <number-format v-model="modelValue" custom-class="el-input__inner" v-bind="componentProps" :disabled="fieldDisabled"></number-format>
  </div>
</template>

<script>
import NumberFormat from '../../extensions/number-format/NumberFormat.vue'
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  components: { NumberFormat },
  mixins: [globalMixins],
  props: {
    value: {
      type: [String, Number],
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
