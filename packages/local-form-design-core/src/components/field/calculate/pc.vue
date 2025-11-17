<!--
 * @Descripttion: 公式运算组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 16:17:03
-->
<template>
  <el-input :placeholder="schema.componentProps.placeholder" readonly :disabled="fieldDisabled" :value="result"></el-input>
</template>

<script>
import calculateMixins from './calculate-mixins'
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [calculateMixins, globalMixins],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    },
    value: {
      type: [String, Number],
      default: '',
      require: true
    }
  },
  data() {
    return {
      result: ''
    }
  }
}
</script>

<style></style>
