<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 09:15:08
-->
<template>
  <van-field :label-width="_labelWidth" :rules="mobileFinalRules" :required="mobileRequired">
    <template #input>
      <van-switch v-model="modelValue" :disabled="fieldDisabled" />
    </template>
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import globalMixins from '../field-global-mixins'
import labelMixins from '../label-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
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
