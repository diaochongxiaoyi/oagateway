<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 13:09:51
-->
<template>
  <el-input :placeholder="schema.componentProps.placeholder" readonly :disabled="fieldDisabled" :value="result"></el-input>
</template>

<script>
import combiningMixins from './combining-mixins'
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [combiningMixins, globalMixins],
  props: {
    value: {
      type: [String, Array, Number, Object],
      default: '',
      require: true
    },
    schema: {
      type: Object,
      require: true,
      default: () => {}
    }
  },
  data() {
    return { result: '' }
  }
}
</script>

<style></style>
