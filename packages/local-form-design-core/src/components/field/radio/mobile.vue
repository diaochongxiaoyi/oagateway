<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-25 16:51:36
-->
<template>
  <van-field :label-width="_labelWidth" v-bind="schema.componentProps" :rules="mobileFinalRules" :required="mobileRequired">
    <template #input>
      <van-radio-group v-model="modelValue" :disabled="fieldDisabled">
        <van-radio v-for="(item, index) in options" :key="index" :name="item.value">{{ item.label }}</van-radio>
      </van-radio-group>
    </template>
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import dataSourceMixins from '../data-source-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [globalMixins, labelMixins, dataSourceMixins, mobileRulesRquiredMixins],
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
