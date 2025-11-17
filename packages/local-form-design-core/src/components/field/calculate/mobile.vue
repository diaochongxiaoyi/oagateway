<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-08 14:18:37
-->
<template>
  <van-field :label-width="_labelWidth" readonly :value="result" :rules="mobileFinalRules" :required="mobileRequired">
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import calculateMixins from './calculate-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [calculateMixins, labelMixins, mobileRulesRquiredMixins],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    },
    value: {
      type: [String, Number],
      default: null
    }
  },
  data() {
    return {
      result: null
    }
  }
}
</script>

<style></style>
