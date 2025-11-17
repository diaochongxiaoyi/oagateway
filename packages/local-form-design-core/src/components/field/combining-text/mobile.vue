<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 13:09:58
-->
<template>
  <van-field :label-width="_labelWidth" readonly :value="result" :rules="mobileFinalRules" :required="mobileRequired">
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import combiningMixins from './combining-mixins'
import labelMixins from '../label-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [combiningMixins, labelMixins, mobileRulesRquiredMixins],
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
