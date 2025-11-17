<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 10:32:48
-->
<template>
  <van-field :label-width="_labelWidth" v-bind="schema.componentProps" :rules="mobileFinalRules" :required="mobileRequired">
    <template #input>
      <van-checkbox-group v-model="modelValue" :disabled="fieldDisabled">
        <van-checkbox v-for="(item, index) in options" :key="index" :name="item.value">{{ item.label }}</van-checkbox>
      </van-checkbox-group>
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
  mixins: [labelMixins, dataSourceMixins, globalMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String, Array],
      default: '',
      require: true
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value ? this.value.split(',') : []
      },
      set(val) {
        this.$emit('input', Array.from(val).join(','))
      }
    }
  }
}
</script>

<style></style>
